import { blockById } from './data/blocks'
import { CLAUSES, PRINCIPLES } from './data/clauses'
import { CATEGORIES, PJ_STATUSES, STAGES, type PjStatus, type Project, type StageDef } from './data/process'
import { EL_STATUSES, emptySystem, uid, type ElStatus, type SysElement, type SystemV3 } from './data/model'

const KEY = 'ei-studio:v1'
const PREV_KEY = 'im-studio:v3'
const OLD_KEY = 'im-studio:v2'
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
const CLAUSE_IDS = new Set(CLAUSES.map((c) => c.id))

export function saveLocal(sys: SystemV3) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sys))
    return true
  } catch {
    return false
  }
}

export function loadLocal(): SystemV3 | null {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(PREV_KEY)
    if (raw) return sanitize(JSON.parse(raw))
    const old = localStorage.getItem(OLD_KEY)
    return old ? migrateV2(JSON.parse(old)) : null
  } catch {
    return null
  }
}

/** Remet un contenu reçu (stockage local ou serveur) dans une forme sûre. */
export function sanitize(input: unknown): SystemV3 | null {
  if (!input || typeof input !== 'object') return null
  const s = input as Record<string, unknown>
  if (!Array.isArray(s.elements)) return Array.isArray(s.nodes) ? migrateV2(s) : null
  const base = emptySystem()
  const seen = new Set<string>()
  const elements: SysElement[] = []
  for (const raw of s.elements as unknown[]) {
    if (!raw || typeof raw !== 'object') continue
    const e = raw as Record<string, unknown>
    const id = str(e.id)
    if (!id || seen.has(id)) continue
    seen.add(id)
    elements.push({
      id,
      title: str(e.title, 'Élément'),
      description: str(e.description),
      clauses: Array.isArray(e.clauses) ? [...new Set((e.clauses as unknown[]).filter((c): c is string => typeof c === 'string' && CLAUSE_IDS.has(c)))] : [],
      status: (EL_STATUSES.includes(e.status as ElStatus) ? e.status : 'envisage') as ElStatus,
      owner: str(e.owner),
      doc: str(e.doc),
      resources: str(e.resources),
      measure: str(e.measure),
      review: str(e.review),
    })
  }
  const answers: Record<string, string> = {}
  if (s.answers && typeof s.answers === 'object')
    for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) if (CLAUSE_IDS.has(k) && typeof v === 'string' && v) answers[k] = v
  return { version: 3, name: str(s.name, base.name), organisation: str(s.organisation), elements, answers, process: cleanProcess(s.process), projects: cleanProjects(s.projects), principles: Array.isArray(s.principles) ? PRINCIPLES.filter((p) => (s.principles as unknown[]).includes(p.id)).map((p) => p.id) : [] }
}

const strMap = (v: unknown) => {
  const out: Record<string, string> = {}
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v as Record<string, unknown>)) if (typeof x === 'string' && x) out[k] = x
  return out
}
const STAGE_IDS = new Set([...STAGES.map((x) => x.id), 'cadre', 'evaluation'])

function cleanProcess(v: unknown): Record<string, StageDef> {
  const out: Record<string, StageDef> = {}
  if (v && typeof v === 'object')
    for (const [k, raw] of Object.entries(v as Record<string, unknown>)) {
      if (!STAGE_IDS.has(k) || !raw || typeof raw !== 'object') continue
      const r = raw as Record<string, unknown>
      const def = { f: strMap(r.f), methods: Array.isArray(r.methods) ? [...new Set((r.methods as unknown[]).filter((m): m is string => typeof m === 'string' && !!m.trim()))] : [] }
      if (Object.keys(def.f).length || def.methods.length) out[k] = def
    }
  return out
}

function cleanProjects(v: unknown): Project[] {
  const out: Project[] = []
  const seen = new Set<string>()
  if (Array.isArray(v))
    for (const raw of v as unknown[]) {
      if (!raw || typeof raw !== 'object') continue
      const r = raw as Record<string, unknown>
      const id = str(r.id)
      if (!id || seen.has(id)) continue
      seen.add(id)
      const srl = Number(r.srl)
      out.push({
        id,
        title: str(r.title, 'Projet'),
        category: CATEGORIES.some((c) => c.id === r.category) ? (r.category as string) : CATEGORIES[0].id,
        stage: STAGES.some((x) => x.id === r.stage) ? (r.stage as string) : STAGES[0].id,
        srl: Number.isInteger(srl) && srl >= 0 && srl <= 9 ? srl : 0,
        status: (PJ_STATUSES.includes(r.status as PjStatus) ? r.status : 'actif') as PjStatus,
        f: strMap(r.f),
      })
    }
  return out
}

/** Reprend un système de la version 2 (briques) : chaque brique devient un élément. */
function migrateV2(s: Record<string, unknown>): SystemV3 | null {
  if (!Array.isArray(s.nodes)) return null
  const map: Record<string, ElStatus> = { 'a-concevoir': 'envisage', 'en-cours': 'conception', 'en-place': 'deploye' }
  const base = emptySystem()
  const elements: SysElement[] = []
  for (const raw of s.nodes as unknown[]) {
    const d = ((raw as Record<string, unknown>)?.data ?? null) as Record<string, unknown> | null
    if (!d) continue
    const def = blockById(typeof d.defId === 'string' ? d.defId : undefined)
    const text = [...(Array.isArray(d.answers) ? (d.answers as unknown[]) : []), d.note].filter((x): x is string => typeof x === 'string' && !!x.trim())
    elements.push({
      id: uid(),
      title: str(d.title, def?.title ?? 'Élément'),
      description: text.join('\n'),
      clauses: def?.clauses ?? [],
      status: map[str(d.status)] ?? 'envisage',
      owner: str(d.owner),
      doc: '', resources: '', measure: '', review: '',
    })
  }
  return { ...base, name: str(s.name, base.name), organisation: str(s.organisation), elements }
}
