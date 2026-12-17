import { createClient, type RealtimeChannel, type Session, type SupabaseClient } from '@supabase/supabase-js'
import { ID_PATTERN, idToMail, mailToId, SUPABASE_KEY, SUPABASE_URL } from './config'
import { emptySystem, type SystemV3 } from './data/model'
import { sanitize } from './storage'
import { notifyOthers } from './push'

export const remoteEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY)
export const supabase: SupabaseClient | null = remoteEnabled ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

export type SaveState = 'local' | 'loading' | 'saving' | 'saved' | 'offline' | 'error'
type Rows = Map<string, string>
const CLIENT = Math.random().toString(36).slice(2)
const MARK = 'ei-studio:sync'

/** Sérialisation à clés triées : la même donnée donne toujours la même chaîne, quel que soit l'ordre reçu. */
export const canon = (v: unknown): string =>
  JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x))

/** Le système est stocké ligne à ligne : en-tête, éléments, réponses, étapes du processus, projets. */
export function toRows(sys: SystemV3): Rows {
  const rows: Rows = new Map()
  rows.set('meta', canon({ name: sys.name, organisation: sys.organisation, principles: sys.principles }))
  for (const e of sys.elements) rows.set('el:' + e.id, canon(e))
  for (const [k, v] of Object.entries(sys.answers)) if (v.trim()) rows.set('ans:' + k, canon({ text: v }))
  for (const [k, v] of Object.entries(sys.process)) if (Object.keys(v.f).length || v.methods.length) rows.set('st:' + k, canon(v))
  for (const p of sys.projects) rows.set('pj:' + p.id, canon(p))
  return rows
}

export function fromRows(rows: Rows): SystemV3 {
  const base = emptySystem()
  const elements: unknown[] = []
  const projects: unknown[] = []
  const answers: Record<string, string> = {}
  const process: Record<string, unknown> = {}
  let meta: { name?: string; organisation?: string; principles?: string[] } = {}
  for (const [id, raw] of rows) {
    let data: any
    try { data = JSON.parse(raw) } catch { continue }
    if (id === 'meta') meta = data ?? {}
    else if (id.startsWith('el:')) elements.push(data)
    else if (id.startsWith('pj:')) projects.push(data)
    else if (id.startsWith('st:')) process[id.slice(3)] = data
    else if (id.startsWith('ans:')) answers[id.slice(4)] = String(data?.text ?? '')
  }
  return sanitize({ ...base, ...meta, version: 3, elements, answers, process, projects }) ?? base
}

/** Applique une ligne reçue d'un autre poste à l'état local, en conservant l'ordre local. */
export function applyRow(sys: SystemV3, id: string, raw: string | null): SystemV3 {
  const rows = toRows(sys)
  if (raw === null) {
    if (id === 'meta') return sys
    rows.delete(id)
  } else rows.set(id, raw)
  const next = fromRows(rows)
  const order = new Map<string, number>([...sys.elements, ...sys.projects].map((e, i) => [e.id, i]))
  const byOrder = (a: { id: string }, b: { id: string }) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9)
  next.elements.sort(byOrder)
  next.projects.sort(byOrder)
  return next
}

export interface SyncHandlers {
  onRemoteRow: (id: string, raw: string | null) => void
  onState: (s: SaveState, at?: Date) => void
  onPresence: (emails: string[]) => void
}

export class Sync {
  /** Dernier état connu du serveur. */
  private server: Rows = new Map()
  /** Dernier état local vu : sert à ne transmettre que ce que ce poste a réellement modifié. */
  private last: Rows = new Map()
  private up = new Set<string>()
  private del = new Set<string>()
  private channel: RealtimeChannel | null = null
  private timer: ReturnType<typeof setTimeout> | null = null
  private busy = false
  private ready = false
  private stopped = false
  private joined = false
  private retry = 5000
  private onOnline = () => void this.resync()
  constructor(private sb: SupabaseClient, private session: Session, private h: SyncHandlers) {}

  private async load(): Promise<Rows | null> {
    const { data, error } = await this.sb.from('items').select('id,data')
    if (error || !data) return null
    return new Map(data.map((r) => [r.id as string, canon(r.data)]))
  }

  /**
   * Charge l'état partagé. Les modifications locales non encore transmises (ou le contenu d'un
   * poste jamais synchronisé) sont fusionnées par-dessus, puis transmises.
   */
  async start(local: SystemV3): Promise<SystemV3 | null> {
    this.h.onState('loading')
    let fresh = await this.load()
    while (!fresh && !this.stopped) {
      this.h.onState(navigator.onLine ? 'error' : 'offline')
      await new Promise((r) => setTimeout(r, this.retry))
      fresh = await this.load()
    }
    if (this.stopped || !fresh) return null
    this.server = fresh
    const merged: Rows = new Map(fresh)
    const hasLocal = local.elements.length + local.projects.length + Object.keys(local.answers).length + Object.keys(local.process).length > 0
    if (hasLocal && localStorage.getItem(MARK) !== 'clean')
      for (const [id, raw] of toRows(local)) if (id !== 'meta' || fresh.size === 0) merged.set(id, raw)
    if (!merged.has('meta')) merged.set('meta', toRows(local).get('meta')!)
    for (const [id, raw] of merged) if (fresh.get(id) !== raw) this.up.add(id)
    this.last = merged
    this.ready = true
    this.listen()
    window.addEventListener('online', this.onOnline)
    if (this.up.size) this.schedule(0)
    else { localStorage.setItem(MARK, 'clean'); this.h.onState('saved', new Date()) }
    return fromRows(merged)
  }

  private remote(id: string, raw: string | null) {
    if (raw === null) this.server.delete(id)
    else this.server.set(id, raw)
    if (this.up.has(id) || this.del.has(id)) return // une modification locale est en attente : elle prime
    if (raw === null) this.last.delete(id)
    else this.last.set(id, raw)
    this.h.onRemoteRow(id, raw)
  }

  private listen() {
    const email = mailToId(this.session.user.email ?? '')
    this.channel = this.sb
      .channel('ei-studio', { config: { private: true, presence: { key: CLIENT } } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (p) => {
        if (p.eventType === 'DELETE') {
          const id = (p.old as { id?: string }).id
          if (id && this.server.has(id)) this.remote(id, null)
          return
        }
        const row = p.new as { id: string; data: unknown; client: string | null }
        if (row.client !== CLIENT) this.remote(row.id, canon(row.data))
      })
      .on('presence', { event: 'sync' }, () => {
        const st = this.channel!.presenceState() as Record<string, { email?: string }[]>
        const others = Object.entries(st).filter(([k]) => k !== CLIENT).flatMap(([, v]) => v.map((x) => x.email ?? '')).filter(Boolean)
        this.h.onPresence([...new Set(others)])
      })
      .subscribe((status) => {
        if (this.stopped) return
        if (status === 'SUBSCRIBED') {
          void this.channel!.track({ email })
          if (this.joined) void this.resync() // retour de connexion : le temps réel ne rejoue pas ce qui a été manqué
          this.joined = true
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') this.h.onState('offline')
      })
  }

  /** Relit l'état partagé après une coupure et applique ce qui a changé ailleurs. */
  private async resync() {
    if (!this.ready || this.stopped) return
    const fresh = await this.load()
    if (!fresh || this.stopped) return
    for (const [id, raw] of fresh) if (this.server.get(id) !== raw) this.remote(id, raw)
    for (const id of [...this.server.keys()]) if (!fresh.has(id)) this.remote(id, null)
    if (this.up.size || this.del.size) this.schedule(0)
    else this.h.onState('saved', new Date())
  }

  /** À appeler à chaque changement de l'état local : ne retient que ce que ce poste a modifié. */
  push(sys: SystemV3) {
    if (this.stopped || !this.ready) return
    const rows = toRows(sys)
    let changed = false
    for (const [id, raw] of rows) {
      const before = this.last.get(id)
      if (before === raw) continue
      this.up.add(id); this.del.delete(id); changed = true
      // Événements signalés aux autres membres par notification système.
      try {
        if (id.startsWith('el:')) {
          const d = JSON.parse(raw) as { title?: string; status?: string }
          const name = (d.title ?? '').trim() || 'sans nom'
          if (!before) notifyOthers(this.sb, `Nouvel élément du système : ${name}`)
          else if (d.status === 'deploye' && (JSON.parse(before) as { status?: string }).status !== 'deploye') notifyOthers(this.sb, `Élément déployé : ${name}`)
        } else if (id.startsWith('pj:') && !before) notifyOthers(this.sb, 'Nouvelle innovation ajoutée au portefeuille')
      } catch { /* ligne illisible : pas de notification */ }
    }
    for (const id of this.last.keys()) if (!rows.has(id) && id !== 'meta') { this.del.add(id); this.up.delete(id); changed = true }
    this.last = rows
    if (changed) this.schedule(600)
  }

  private schedule(delay: number) {
    localStorage.setItem(MARK, 'dirty')
    this.h.onState('saving')
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.flush(), delay)
  }

  private async flush() {
    if (this.busy || this.stopped) return
    this.busy = true
    const ups = [...this.up].filter((id) => this.last.has(id)).map((id) => [id, this.last.get(id)!] as const)
    const dels = [...this.del]
    this.up.clear()
    this.del.clear()
    let failed = false
    if (ups.length) {
      const { error } = await this.sb.from('items').upsert(ups.map(([id, raw]) => ({ id, data: JSON.parse(raw), client: CLIENT, updated_at: new Date().toISOString() })))
      if (error) failed = true
      else for (const [id, raw] of ups) this.server.set(id, raw)
    }
    if (!failed && dels.length) {
      const { error } = await this.sb.from('items').delete().in('id', dels)
      if (error) failed = true
      else for (const id of dels) this.server.delete(id)
    }
    this.busy = false
    if (this.stopped) return
    if (failed) {
      // on remet en attente ce qui n'a pas été transmis, sauf si une modification plus récente l'a remplacé
      for (const [id] of ups) if (!this.del.has(id)) this.up.add(id)
      for (const id of dels) if (!this.up.has(id)) this.del.add(id)
      this.h.onState(navigator.onLine ? 'error' : 'offline')
      this.timer = setTimeout(() => void this.flush(), this.retry)
      this.retry = Math.min(this.retry * 2, 60000)
    } else {
      this.retry = 5000
      if (this.up.size || this.del.size) void this.flush()
      else { localStorage.setItem(MARK, 'clean'); this.h.onState('saved', new Date()) }
    }
  }

  stop() {
    this.stopped = true
    if (this.timer) clearTimeout(this.timer)
    window.removeEventListener('online', this.onOnline)
    if (this.channel) void this.sb.removeChannel(this.channel)
  }
}

/**
 * Portefeuille en lecture publique : seules les fiches innovation (lignes `pj:`) sont lisibles
 * sans connexion ; le reste du Studio demeure réservé aux membres (règles de la base).
 * Renvoie null si la base est injoignable.
 */
export async function loadPublicProjects(): Promise<SystemV3 | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('items').select('id,data').like('id', 'pj:%').order('updated_at')
  if (error || !data) return null
  return fromRows(new Map(data.map((r) => [r.id as string, canon(r.data)])))
}

/** Autorise un identifiant à créer son compte (réservé aux personnes déjà autorisées). */
export async function invite(identifiant: string) {
  if (!supabase) return 'Base partagée non raccordée.'
  const id = identifiant.trim().toLowerCase()
  if (!ID_PATTERN.test(id)) return 'Identifiant : 3 à 30 caractères, lettres sans accent, chiffres, point ou tiret.'
  const { error } = await supabase.from('members').insert({ email: idToMail(id) })
  if (!error) return null
  return error.code === '23505' ? 'Cet identifiant est déjà autorisé.' : "L'autorisation n'a pas pu être enregistrée."
}
