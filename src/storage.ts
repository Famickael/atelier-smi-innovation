import type { SystemState } from './data/types'
import { DOMAINS } from './data/clauses'

const KEY = 'atelier-smi:v1'

export function saveLocal(state: SystemState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* stockage indisponible : l'export JSON reste possible */
  }
}

export function loadLocal(): SystemState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? sanitize(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

const STATUSES = ['a-concevoir', 'en-cours', 'en-place']
const LEVELS = ['exige', 'recommande', 'facultatif']
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)

/** Valide et normalise un fichier importé. Renvoie null s'il est inutilisable. */
export function sanitize(input: unknown): SystemState | null {
  if (!input || typeof input !== 'object') return null
  const s = input as Record<string, unknown>
  if (!Array.isArray(s.nodes)) return null
  const domainIds = DOMAINS.map((d) => d.id as string)
  const nodes: SystemState['nodes'] = []
  const seen = new Set<string>()
  for (const raw of s.nodes as unknown[]) {
    if (!raw || typeof raw !== 'object') continue
    const n = raw as Record<string, unknown>
    const d = (n.data ?? {}) as Record<string, unknown>
    const id = str(n.id)
    if (!id || seen.has(id)) continue
    seen.add(id)
    nodes.push({
      id,
      x: Number.isFinite(n.x) ? (n.x as number) : 0,
      y: Number.isFinite(n.y) ? (n.y as number) : 0,
      data: {
        defId: typeof d.defId === 'string' ? d.defId : undefined,
        title: str(d.title, 'Brique'),
        domain: (domainIds.includes(str(d.domain)) ? d.domain : 'contexte') as SystemState['nodes'][number]['data']['domain'],
        level: (LEVELS.includes(str(d.level)) ? d.level : 'facultatif') as SystemState['nodes'][number]['data']['level'],
        note: str(d.note),
        owner: str(d.owner),
        status: (STATUSES.includes(str(d.status)) ? d.status : 'a-concevoir') as SystemState['nodes'][number]['data']['status'],
        elements: Array.isArray(d.elements)
          ? (d.elements as Record<string, unknown>[])
              .filter((e) => e && typeof e === 'object' && typeof e.id === 'string')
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
  const edges: SystemState['edges'] = []
  if (Array.isArray(s.edges)) {
    for (const raw of s.edges as Record<string, unknown>[]) {
      if (!raw || typeof raw !== 'object') continue
      const source = str(raw.source)
      const target = str(raw.target)
      if (seen.has(source) && seen.has(target) && source !== target)
        edges.push({ id: str(raw.id) || `e-${source}-${target}`, source, target })
    }
  }
  return {
    version: 1,
    name: str(s.name, "Notre système de management de l'innovation"),
    organisation: str(s.organisation),
    nodes,
    edges,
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
