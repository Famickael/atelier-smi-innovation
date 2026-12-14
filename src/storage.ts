import type { SystemState } from './data/types'
import { DOMAINS } from './data/clauses'
import { blockById } from './data/blocks'
import { emptyState } from './data/logic'

const KEY = 'im-studio:v2'
const OLD_KEY = 'atelier-smi:v1'

export function saveLocal(state: SystemState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* stockage indisponible : l'export JSON reste possible */
  }
}

export function loadLocal(): SystemState | null {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)
    return raw ? sanitize(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

const STATUSES = ['a-concevoir', 'en-cours', 'en-place']
const LEVELS = ['exige', 'recommande', 'facultatif']
const PHASES = ['design', 'build', 'run']
const HEALTHS = ['ok', 'surveiller', 'defaut']
const KINDS = ['amelioration', 'non-conformite', 'decision']
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)
type N = SystemState['nodes'][number]['data']

/** Valide et normalise un fichier importé (versions 1 et 2). Renvoie null s'il est inutilisable. */
export function sanitize(input: unknown): SystemState | null {
  if (!input || typeof input !== 'object') return null
  const s = input as Record<string, unknown>
  if (!Array.isArray(s.nodes)) return null
  const domainIds = DOMAINS.map((d) => d.id as string)
  const nodes: SystemState['nodes'] = []
  const seen = new Set<string>()
  const seenDef = new Set<string>()
  for (const raw of s.nodes as unknown[]) {
    if (!raw || typeof raw !== 'object') continue
    const n = raw as Record<string, unknown>
    const d = (n.data ?? {}) as Record<string, unknown>
    const id = str(n.id)
    if (!id || seen.has(id)) continue
    const def = blockById(typeof d.defId === 'string' ? d.defId : undefined)
    // Une brique de la bibliothèque n'existe qu'une fois dans le système.
    if (def && seenDef.has(def.id)) continue
    seen.add(id)
    if (def) seenDef.add(def.id)
    const elSeen = new Set<string>()
    let level = LEVELS.includes(str(d.level)) ? str(d.level) : 'facultatif'
    // Une brique libre ne peut pas se dire exigée par la norme.
    if (def) level = def.level
    else if (level === 'exige') level = 'recommande'
    nodes.push({
      id,
      data: {
        defId: def?.id,
        title: str(d.title, def?.title ?? 'Brique'),
        domain: (def ? def.domain : domainIds.includes(str(d.domain)) ? d.domain : 'contexte') as N['domain'],
        level: level as N['level'],
        note: str(d.note),
        owner: str(d.owner),
        status: (STATUSES.includes(str(d.status)) ? d.status : 'a-concevoir') as N['status'],
        answers: Array.isArray(d.answers) && d.answers.some((a) => typeof a === 'string' && a.trim()) ? (d.answers as unknown[]).slice(0, 4).map((a) => str(a)) : undefined,
        due: isDate(d.due) ? d.due.slice(0, 10) : undefined,
        health: HEALTHS.includes(str(d.health)) ? (d.health as N['health']) : undefined,
        elements: Array.isArray(d.elements)
          ? (d.elements as Record<string, unknown>[])
              .filter((e) => e && typeof e === 'object' && typeof e.id === 'string' && !elSeen.has(e.id) && !!elSeen.add(e.id))
              .map((e) => ({
                id: e.id as string,
                title: str(e.title, 'Élément'),
                desc: typeof e.desc === 'string' ? e.desc : undefined,
                done: e.done === true,
                custom: e.custom === true,
              }))
          : [],
      },
    })
  }
  if ((s.nodes as unknown[]).length > 0 && nodes.length === 0) return null

  const base = emptyState()
  const rituals = Array.isArray(s.rituals)
    ? (s.rituals as Record<string, unknown>[])
        .filter((r) => r && typeof r === 'object' && typeof r.id === 'string' && typeof r.title === 'string')
        .map((r) => ({
          id: r.id as string,
          title: r.title as string,
          every: Number.isFinite(r.every) && (r.every as number) > 0 ? Math.round(r.every as number) : 12,
          last: isDate(r.last) ? r.last.slice(0, 10) : undefined,
        }))
    : []
  const journal = Array.isArray(s.journal)
    ? (s.journal as Record<string, unknown>[])
        .filter((j) => j && typeof j === 'object' && typeof j.id === 'string' && typeof j.text === 'string')
        .map((j) => ({
          id: j.id as string,
          date: isDate(j.date) ? j.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
          kind: (KINDS.includes(str(j.kind)) ? j.kind : 'amelioration') as SystemState['journal'][number]['kind'],
          text: j.text as string,
          done: j.done === true,
        }))
    : []
  return {
    version: 2,
    name: str(s.name, base.name),
    organisation: str(s.organisation),
    phase: (PHASES.includes(str(s.phase)) ? s.phase : 'design') as SystemState['phase'],
    designValidatedAt: isDate(s.designValidatedAt) ? s.designValidatedAt : undefined,
    runStartedAt: isDate(s.runStartedAt) ? s.runStartedAt : undefined,
    nodes,
    rituals: rituals.length ? rituals : base.rituals,
    journal,
  }
}

export function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
