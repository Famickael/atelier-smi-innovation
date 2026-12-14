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
}

export interface SystemState {
  version: 1
  name: string
  organisation: string
  nodes: { id: string; x: number; y: number; data: BrickData }[]
  edges: { id: string; source: string; target: string; label?: string }[]
}
