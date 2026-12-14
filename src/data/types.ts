export type Level = 'exige' | 'recommande' | 'facultatif'

export type DomainId =
  | 'contexte'
  | 'leadership'
  | 'planification'
  | 'support'
  | 'operations'
  | 'evaluation'
  | 'amelioration'

export type Status = 'a-concevoir' | 'en-cours' | 'en-place'

export type Phase = 'design' | 'build' | 'run'
export type Health = 'ok' | 'surveiller' | 'defaut'
export type LevelId = 'strategique' | 'tactique' | 'ressources' | 'operationnel' | 'pilotage'
export type IndicatorId = 'idees' | 'vitesse' | 'valeur' | 'resilience'
export type Impact = Record<IndicatorId, number>

export interface Domain {
  id: DomainId
  title: string
  clause: string
  color: string
  /** Explication grand public, une phrase. */
  plain: string
  /** Question à laquelle le domaine répond. */
  question: string
}

export interface Clause {
  id: string
  title: string
  domain: DomainId
  /** Reformulation libre de l'attendu (jamais le texte de la norme). */
  expect: string
  /** Points de contrôle, reformulés. */
  points: string[]
  /** Une information documentée est généralement attendue. */
  documented?: boolean
}

export interface ToolDef {
  id: string
  title: string
  desc: string
}

export interface BlockDef {
  id: string
  domain: DomainId
  title: string
  level: Level
  clauses: string[]
  /** Normes de la famille 56000 utiles pour approfondir. */
  standards?: string[]
  /** Explication en langage simple. */
  summary: string
  /** Pourquoi cela compte, pour une direction. */
  why: string
  /** Outils et livrables suggérés pour rendre la brique concrète. */
  tools: ToolDef[]
  /** Effort de mise en place, de 1 à 3 (estimation IM Studio). */
  cost: number
  /** Contribution estimée aux quatre indicateurs, de 0 à 3. */
  impact: Impact
}

export interface BrickElement {
  id: string
  title: string
  desc?: string
  done: boolean
  custom?: boolean
}

export interface BrickData extends Record<string, unknown> {
  defId?: string
  title: string
  domain: DomainId
  level: Level
  note: string
  owner: string
  status: Status
  elements: BrickElement[]
  /** Réponses aux questions de la brique, dans l'ordre. */
  answers?: string[]
  /** Échéance de construction (AAAA-MM-JJ). */
  due?: string
  /** État de fonctionnement en phase Run. */
  health?: Health
}

export interface Ritual {
  id: string
  title: string
  /** Périodicité en mois. */
  every: number
  last?: string
}

export interface JournalEntry {
  id: string
  date: string
  kind: 'amelioration' | 'non-conformite' | 'decision'
  text: string
  done: boolean
}

export interface SystemState {
  version: 2
  name: string
  organisation: string
  phase: Phase
  designValidatedAt?: string
  runStartedAt?: string
  nodes: { id: string; data: BrickData }[]
  rituals: Ritual[]
  journal: JournalEntry[]
}
