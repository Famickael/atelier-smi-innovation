import { BLOCKS } from './blocks'
import { CLAUSES, PRINCIPLES } from './clauses'
import { INDICATORS } from './impacts'
import type { Impact } from './types'
import type { Project, StageDef } from './process'

/** Avancement d'un élément du système. */
export type ElStatus = 'envisage' | 'conception' | 'deploiement' | 'deploye'
export const EL_STATUSES: ElStatus[] = ['envisage', 'conception', 'deploiement', 'deploye']
export const EL_STATUS_LABEL: Record<ElStatus, string> = {
  envisage: 'Envisagé',
  conception: 'En conception',
  deploiement: 'En déploiement',
  deploye: 'Déployé',
}
const RANK: Record<ElStatus, number> = { envisage: 1, conception: 2, deploiement: 3, deploye: 4 }

/**
 * Un élément du système : un outil, une instance, un document, une pratique.
 * Les rubriques de la fiche reprennent ce qu'un système de management demande
 * de savoir sur chacun de ses éléments (qui, où est la trace, quels moyens,
 * comment on vérifie, quand on revoit).
 */
export interface SysElement {
  id: string
  title: string
  description: string
  clauses: string[]
  status: ElStatus
  owner: string
  doc: string
  resources: string
  measure: string
  review: string
}

export interface SystemV3 {
  version: 3
  name: string
  organisation: string
  elements: SysElement[]
  /** Réponse libre par article : « ce que nous mettons là ». */
  answers: Record<string, string>
  /** Définition du processus d'innovation, par étape (plus « cadre »). */
  process: Record<string, StageDef>
  /** Portefeuille de projets d'innovation. */
  projects: Project[]
  /** Principes que l'organisme confirme respecter (identifiants). */
  principles: string[]
}

export const FIELDS: { key: 'owner' | 'doc' | 'resources' | 'measure' | 'review'; label: string; hint: string; ref: string }[] = [
  { key: 'owner', label: 'Rôles, responsabilités et autorités', hint: 'Fonction responsable, délégations, instance de décision.', ref: '5.5' },
  { key: 'doc', label: 'Informations documentées', hint: 'Emplacement de la procédure et des enregistrements.', ref: '7.5' },
  { key: 'resources', label: 'Ressources', hint: 'Personnes, temps, budget, outils.', ref: '7.1' },
  { key: 'measure', label: 'Mesure', hint: 'Indicateur, critère ou constat attendu.', ref: '9.1' },
  { key: 'review', label: 'Revue de l’élément', hint: 'Fréquence de revue, remontée en revue de direction.', ref: '9.3' },
]

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const emptySystem = (): SystemV3 => ({
  version: 3,
  name: "Notre système de management de l'innovation",
  organisation: '',
  elements: [],
  answers: {},
  process: {},
  projects: [],
  principles: [],
})

export function newElement(title: string, description: string, clauses: string[]): SysElement {
  return { id: uid(), title, description, clauses, status: 'envisage', owner: '', doc: '', resources: '', measure: '', review: '' }
}

// ───────── Rattachement automatique d'un texte libre aux articles (aucune IA, simple lexique)

const STOP = new Set(['outil', 'outils', 'systeme', 'innovation', 'innovations', 'notre', 'pour', 'avec', 'dans', 'plateforme', 'logiciel', 'dispositif', 'demarche', 'entreprise', 'mise', 'place', 'interne', 'cette', 'sont', 'tous', 'toutes', 'leur', 'leurs', 'elle', 'nous', 'vous', 'plus', 'chaque', 'entre', 'comme'])
const stems = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOP.has(w))
    .map((w) => w.slice(0, 6))

const INDEX: { clauses: string[]; strong: Set<string>; weak: Set<string> }[] = [
  ...BLOCKS.filter((b) => b.clauses.length).map((b) => ({
    clauses: b.clauses,
    strong: new Set(stems(b.title + ' ' + b.tools.map((t) => t.title).join(' '))),
    weak: new Set(stems(b.summary + ' ' + b.tools.map((t) => t.desc).join(' '))),
  })),
  ...CLAUSES.map((c) => ({ clauses: [c.id], strong: new Set(stems(c.title)), weak: new Set(stems(c.expect)) })),
]

/** Propose les articles auxquels rattacher un élément décrit en texte libre. */
export function suggestClauses(text: string): string[] {
  const q = [...new Set(stems(text))]
  if (!q.length) return []
  const score: Record<string, number> = {}
  for (const e of INDEX) {
    const s = q.reduce((a, w) => a + (e.strong.has(w) ? 3 : e.weak.has(w) ? 1 : 0), 0)
    if (s) for (const c of e.clauses) score[c] = (score[c] ?? 0) + s
  }
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1])
  if (!ranked.length || ranked[0][1] < 3) return []
  return ranked.filter(([, s]) => s >= ranked[0][1] * 0.6).slice(0, 4).map(([c]) => c).sort(byClause)
}

export const byClause = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true })

/** Éléments couramment rencontrés pour un article, tirés du catalogue interne. */
export function examplesFor(clauseId: string) {
  const seen = new Set<string>()
  const out: { title: string; desc: string; clauses: string[]; required: boolean }[] = []
  for (const b of BLOCKS) {
    if (!b.clauses.includes(clauseId)) continue
    for (const t of b.tools) {
      if (seen.has(t.title)) continue
      seen.add(t.title)
      out.push({ title: t.title, desc: t.desc, clauses: b.clauses, required: b.level === 'exige' })
    }
  }
  return out.sort((a, b) => Number(b.required) - Number(a.required)).slice(0, 8)
}

// ───────── Couverture et indicateurs

export type ClauseState = ElStatus | 'vide'
export const CLAUSE_STATE_LABEL: Record<ClauseState, string> = { vide: 'Non couverte', ...EL_STATUS_LABEL }

/** Un article prend l'état de son élément le plus avancé. */
export function clauseState(sys: SystemV3, clauseId: string): ClauseState {
  let best: ClauseState = 'vide'
  for (const e of sys.elements)
    if (e.clauses.includes(clauseId) && (best === 'vide' || RANK[e.status] > RANK[best])) best = e.status
  return best
}

export function coverage(sys: SystemV3) {
  const states = CLAUSES.map((c) => clauseState(sys, c.id))
  const total = states.length
  const covered = states.filter((s) => s !== 'vide').length
  const deployed = states.filter((s) => s === 'deploye').length
  return { total, covered, deployed, pctCovered: Math.round((covered / total) * 100), pctDeployed: Math.round((deployed / total) * 100) }
}

const ZERO: Impact = { idees: 0, vitesse: 0, valeur: 0, resilience: 0 }
/** Poids de chaque article sur les quatre indicateurs, réparti depuis le catalogue interne. */
const CLAUSE_IMPACT: Record<string, Impact> = {}
for (const b of BLOCKS)
  if (b.level === 'exige')
    for (const c of b.clauses) {
      const cur = (CLAUSE_IMPACT[c] ??= { ...ZERO })
      for (const i of INDICATORS) cur[i.id] += b.impact[i.id] / b.clauses.length
    }
const REF: Impact = Object.values(CLAUSE_IMPACT).reduce((a, x) => ({ idees: a.idees + x.idees, vitesse: a.vitesse + x.vitesse, valeur: a.valeur + x.valeur, resilience: a.resilience + x.resilience }), ZERO)

/** Projection : articles ayant au moins un élément. Réel : articles ayant un élément déployé. */
export function indicators(sys: SystemV3) {
  const proj = { ...ZERO }
  const real = { ...ZERO }
  for (const c of CLAUSES) {
    const st = clauseState(sys, c.id)
    const w = CLAUSE_IMPACT[c.id]
    if (!w || st === 'vide') continue
    for (const i of INDICATORS) {
      proj[i.id] += w[i.id]
      if (st === 'deploye') real[i.id] += w[i.id]
    }
  }
  return INDICATORS.map((i) => ({ id: i.id, title: i.title, plain: i.plain, projection: Math.round((proj[i.id] / REF[i.id]) * 100), real: Math.round((real[i.id] / REF[i.id]) * 100) }))
}

/** Part des principes confirmés. Déclaratif : un principe coché compte, sans pondération. */
export function principlesRate(sys: SystemV3) {
  const done = PRINCIPLES.filter((p) => sys.principles.includes(p.id)).length
  return { done, total: PRINCIPLES.length, pct: Math.round((done / PRINCIPLES.length) * 100) }
}
