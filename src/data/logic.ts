import { BLOCKS, blockById, STATUS_LABEL, LEVEL_LABEL } from './blocks'
import { CLAUSES, DOMAINS, domainById } from './clauses'
import type { BlockDef, BrickData, Status, SystemState } from './types'

export const uid = () =>
  Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)

export const COL_W = 270
export const ROW_H = 96

export function brickFromDef(def: BlockDef): BrickData {
  return {
    defId: def.id,
    title: def.title,
    domain: def.domain,
    level: def.level,
    note: '',
    owner: '',
    status: 'a-concevoir',
    elements: [],
  }
}

export const ESSENTIAL_IDS = [
  'espaces-opportunite', 'intention', 'perimetre', 'engagement-direction', 'politique', 'strategie', 'roles',
  'objectifs', 'portefeuille', 'financement', 'processus', 'indicateurs', 'revue-direction',
  'amelioration-continue',
]

const TEMPLATE_LINKS: [string, string][] = [
  ['contexte-enjeux', 'espaces-opportunite'],
  ['espaces-opportunite', 'intention'],
  ['contexte-enjeux', 'strategie'],
  ['intention', 'strategie'],
  ['strategie', 'objectifs'],
  ['strategie', 'portefeuille'],
  ['portefeuille', 'initiatives'],
  ['initiatives', 'processus'],
  ['opportunites', 'concepts'],
  ['concepts', 'validation'],
  ['validation', 'developpement'],
  ['developpement', 'deploiement'],
  ['objectifs', 'indicateurs'],
  ['indicateurs', 'revue-direction'],
  ['revue-direction', 'amelioration-continue'],
]

export type TemplateKind = 'vide' | 'essentiel' | 'complet'

export function buildTemplate(kind: TemplateKind): SystemState {
  const base: SystemState = {
    version: 1,
    name: "Notre système de management de l'innovation",
    organisation: '',
    nodes: [],
    edges: [],
  }
  if (kind === 'vide') return base
  const defs = BLOCKS.filter((b) =>
    kind === 'complet' ? b.level === 'exige' : ESSENTIAL_IDS.includes(b.id),
  )
  const idByDef = new Map<string, string>()
  DOMAINS.forEach((d, col) => {
    defs
      .filter((b) => b.domain === d.id)
      .forEach((b, row) => {
        const id = uid() + b.id.slice(0, 3)
        idByDef.set(b.id, id)
        base.nodes.push({ id, x: col * COL_W, y: row * ROW_H, data: brickFromDef(b) })
      })
  })
  for (const [a, b] of TEMPLATE_LINKS) {
    const s = idByDef.get(a)
    const tg = idByDef.get(b)
    if (s && tg) base.edges.push({ id: `e-${s}-${tg}`, source: s, target: tg })
  }
  return base
}

// ───────── Couverture ISO 56001

export type Coverage = 'non-couvert' | Status

const RANK: Record<Coverage, number> = {
  'non-couvert': 0,
  'a-concevoir': 1,
  'en-cours': 2,
  'en-place': 3,
}

export interface ClauseCoverage {
  clauseId: string
  coverage: Coverage
  bricks: { nodeId: string; title: string; status: Status }[]
}

export function computeCoverage(state: SystemState): ClauseCoverage[] {
  return CLAUSES.map((c) => {
    const bricks = state.nodes
      .filter((n) => blockById(n.data.defId)?.clauses.includes(c.id))
      .map((n) => ({ nodeId: n.id, title: n.data.title, status: n.data.status }))
    // Un article porté par plusieurs briques vaut la moins avancée : on ne
    // surestime jamais la couverture.
    const coverage: Coverage = bricks.length
      ? bricks.reduce<Coverage>(
          (acc, b) => (RANK[b.status] < RANK[acc] ? b.status : acc),
          'en-place',
        )
      : 'non-couvert'
    return { clauseId: c.id, coverage, bricks }
  })
}

export function coverageStats(cov: ClauseCoverage[]) {
  const total = cov.length
  const count = (k: Coverage) => cov.filter((c) => c.coverage === k).length
  const enPlace = count('en-place')
  const enCours = count('en-cours')
  const aConcevoir = count('a-concevoir')
  const nonCouvert = count('non-couvert')
  return {
    total, enPlace, enCours, aConcevoir, nonCouvert,
    pctCartographie: Math.round(((total - nonCouvert) / total) * 100),
    pctEnPlace: Math.round((enPlace / total) * 100),
  }
}

export const COVERAGE_LABEL: Record<Coverage, string> = {
  'non-couvert': 'Non couvert',
  ...STATUS_LABEL,
}

// ───────── Assistant : suggestions à base de règles (aucun appel réseau)

export type SuggestionAction =
  | { type: 'add-brick'; defId: string }
  | { type: 'add-tool'; nodeId: string; toolId: string }
  | { type: 'open'; nodeId: string }

export interface Suggestion {
  id: string
  kind: 'fondation' | 'manque' | 'coherence' | 'outil' | 'finition'
  title: string
  text: string
  action?: SuggestionAction
  actionLabel?: string
}

/** Ordre conseillé pour bâtir le système : du sens vers la preuve. */
export const FOUNDATION_PATH = [
  'espaces-opportunite', 'intention', 'engagement-direction', 'politique', 'strategie', 'roles', 'objectifs',
  'portefeuille', 'financement', 'processus', 'indicateurs', 'revue-direction',
  'amelioration-continue',
]

/** [brique présente, brique manquante, explication]. */
const COHERENCE_RULES: [string, string, string][] = [
  ['portefeuille', 'strategie', "Un portefeuille sans stratégie d'innovation n'a pas de boussole pour arbitrer."],
  ['strategie', 'espaces-opportunite', "La stratégie doit désigner les espaces d'opportunité à explorer et à exploiter."],
  ['intention', 'espaces-opportunite', "L'intention se formule à partir des espaces d'opportunité."],
  ['strategie', 'intention', "La stratégie gagne à découler d'une intention d'innovation explicite."],
  ['strategie', 'contexte-enjeux', 'Une stratégie se justifie par une lecture du contexte et des enjeux.'],
  ['objectifs', 'indicateurs', 'Des objectifs sans indicateurs ne peuvent pas être suivis.'],
  ['indicateurs', 'revue-direction', 'Des indicateurs ne servent que s’ils sont examinés en revue de direction.'],
  ['portefeuille', 'initiatives', 'Le portefeuille regroupe des initiatives : il faut un cadre commun pour les décrire.'],
  ['portefeuille', 'financement', 'Arbitrer un portefeuille suppose des règles de financement.'],
  ['portefeuille', 'gouvernance', 'Qui arbitre le portefeuille ? Une instance de gouvernance le précise.'],
  ['initiatives', 'processus', "Les initiatives ont besoin d'un processus d'innovation de référence."],
  ['processus', 'opportunites', 'Le processus commence par l’identification des opportunités.'],
  ['processus', 'validation', 'Sans validation des concepts, l’incertitude est découverte trop tard.'],
  ['processus', 'deploiement', 'Sans déploiement, il n’y a pas de valeur créée.'],
  ['opportunites', 'veille', 'La veille est la première source d’opportunités.'],
  ['audit', 'documentation', 'Un audit s’appuie sur des informations documentées.'],
  ['revue-direction', 'amelioration-continue', 'Les décisions de revue alimentent l’amélioration continue.'],
  ['culture', 'engagement-direction', 'La culture change d’abord par l’exemple de la direction.'],
  ['collaboration', 'propriete-intellectuelle', 'Collaborer avec l’extérieur demande des règles de propriété intellectuelle.'],
  ['certification', 'audit', 'La certification exige un audit interne préalable.'],
  ['certification', 'revue-direction', 'La certification exige une revue de direction préalable.'],
  ['structures', 'roles', 'Une structure sans rôles définis reste une coquille.'],
  ['competences', 'outils-methodes', 'Les compétences se développent sur des méthodes partagées.'],
]

export function computeSuggestions(state: SystemState): Suggestion[] {
  const out: Suggestion[] = []
  const present = new Map<string, SystemState['nodes'][number]>()
  for (const n of state.nodes) if (n.data.defId && !present.has(n.data.defId)) present.set(n.data.defId, n)

  // 1. Prochaine pierre de fondation
  const nextFoundation = FOUNDATION_PATH.find((id) => !present.has(id))
  if (nextFoundation) {
    const def = blockById(nextFoundation)!
    out.push({
      id: `fond-${def.id}`,
      kind: 'fondation',
      title: `Prochaine pierre : ${def.title}`,
      text: `${def.why} C'est la prochaine brique du socle à poser.`,
      action: { type: 'add-brick', defId: def.id },
      actionLabel: 'Ajouter la brique',
    })
  }

  // 2. Règles de cohérence
  for (const [a, b, why] of COHERENCE_RULES) {
    if (present.has(a) && !present.has(b) && b !== nextFoundation) {
      const def = blockById(b)!
      out.push({
        id: `coh-${a}-${b}`,
        kind: 'coherence',
        title: `Compléter « ${blockById(a)!.title} » par « ${def.title} »`,
        text: why,
        action: { type: 'add-brick', defId: b },
        actionLabel: 'Ajouter la brique',
      })
    }
  }

  // 3. Outils à créer pour les briques posées
  for (const n of state.nodes) {
    const def = blockById(n.data.defId)
    if (!def) continue
    const have = new Set(n.data.elements.map((e) => e.id))
    const missing = def.tools.filter((tl) => !have.has(tl.id))
    if (missing.length && n.data.elements.length === 0) {
      const tl = missing[0]
      out.push({
        id: `tool-${n.id}-${tl.id}`,
        kind: 'outil',
        title: `Outil à créer pour « ${n.data.title} » : ${tl.title}`,
        text: tl.desc,
        action: { type: 'add-tool', nodeId: n.id, toolId: tl.id },
        actionLabel: "Ajouter l'outil à la brique",
      })
    }
  }

  // 4. Exigences sans brique
  const missingReq = BLOCKS.filter(
    (b) => b.level === 'exige' && !present.has(b.id) && b.id !== nextFoundation,
  ).filter((b) => !out.some((s) => s.action?.type === 'add-brick' && s.action.defId === b.id))
  for (const def of missingReq) {
    out.push({
      id: `req-${def.id}`,
      kind: 'manque',
      title: `Brique exigée absente : ${def.title}`,
      text: `${def.summary} Articles concernés : ${def.clauses.join(', ')}.`,
      action: { type: 'add-brick', defId: def.id },
      actionLabel: 'Ajouter la brique',
    })
  }

  // 5. Finitions
  for (const n of state.nodes) {
    const gaps: string[] = []
    if (!n.data.note.trim()) gaps.push('une note de description')
    if (!n.data.owner.trim()) gaps.push('un responsable')
    if (gaps.length === 2) {
      out.push({
        id: `fin-${n.id}`,
        kind: 'finition',
        title: `Décrire « ${n.data.title} »`,
        text: `Il manque ${gaps.join(' et ')}.`,
        action: { type: 'open', nodeId: n.id },
        actionLabel: 'Ouvrir la fiche',
      })
    }
  }
  return out
}

/** Suggestions d'outils pour une brique donnée (fiche). */
export function toolSuggestionsFor(data: BrickData) {
  const def = blockById(data.defId)
  if (!def) return []
  const have = new Set(data.elements.map((e) => e.id))
  return def.tools.filter((tl) => !have.has(tl.id))
}

// ───────── Générateur de prompt (à coller dans Claude, sans API)

export function describeSystem(state: SystemState): string {
  const lines: string[] = []
  lines.push(`Système : ${state.name}${state.organisation ? ` (${state.organisation})` : ''}`)
  for (const d of DOMAINS) {
    const nodes = state.nodes.filter((n) => n.data.domain === d.id)
    if (!nodes.length) continue
    lines.push(`\n## ${d.title} (article ${d.clause})`)
    for (const n of nodes) {
      lines.push(
        `- ${n.data.title} [${LEVEL_LABEL[n.data.level]}, ${STATUS_LABEL[n.data.status]}]` +
          (n.data.owner ? `, responsable : ${n.data.owner}` : ''),
      )
      if (n.data.note.trim()) lines.push(`  Note : ${n.data.note.trim().replace(/\n+/g, ' ')}`)
      for (const e of n.data.elements)
        lines.push(`  · ${e.title}${e.done ? ' (fait)' : ' (à créer)'}`)
    }
  }
  const titleOf = (id: string) => state.nodes.find((n) => n.id === id)?.data.title
  const links = state.edges
    .map((e) => [titleOf(e.source), titleOf(e.target)])
    .filter(([a, b]) => a && b)
  if (links.length) {
    lines.push('\n## Liens')
    for (const [a, b] of links) lines.push(`- ${a} → ${b}`)
  }
  return lines.join('\n')
}

export type PromptKind = 'outil' | 'brique' | 'challenge' | 'pitch'

export function buildPrompt(
  state: SystemState,
  kind: PromptKind,
  opts: { brickTitle?: string; toolTitle?: string; toolDesc?: string } = {},
): string {
  const ctx = describeSystem(state)
  const head =
    "Tu es un expert du management de l'innovation et de la famille de normes ISO 56000 " +
    "(notamment ISO 56001:2024 et ISO 56002). Je conçois le système de management de " +
    "l'innovation de mon entreprise, à un niveau stratégique. Voici son état actuel.\n\n" +
    ctx +
    '\n\n'
  switch (kind) {
    case 'outil':
      return (
        head +
        `Aide-moi à créer l'outil « ${opts.toolTitle} » pour la brique « ${opts.brickTitle} ».` +
        (opts.toolDesc ? ` Description : ${opts.toolDesc}` : '') +
        "\nCommence par me poser au maximum 5 questions sur mon contexte, puis propose une première version concrète, courte et directement utilisable, en précisant à quelles exigences de l'ISO 56001 elle contribue."
      )
    case 'brique':
      return (
        head +
        `Aide-moi à concevoir la brique « ${opts.brickTitle} ». Explique ce qu'elle doit contenir, propose une structure, les décisions à faire prendre par la direction, et les pièges courants.`
      )
    case 'challenge':
      return (
        head +
        "Analyse ce système avec un regard critique : incohérences, briques manquantes, liens absents, déséquilibres. Classe tes remarques par priorité et propose les 5 prochaines actions."
      )
    case 'pitch':
      return (
        head +
        "Rédige un argumentaire de 2 minutes pour présenter ce système à un comité de direction non spécialiste : pourquoi, comment cela fonctionne, ce que l'on attend d'eux."
      )
  }
}

// ───────── Rapport d'écarts (Markdown)

export function buildGapReport(state: SystemState): string {
  const cov = computeCoverage(state)
  const st = coverageStats(cov)
  const lines: string[] = []
  lines.push(`# Analyse de couverture ISO 56001:2024`)
  lines.push(`\n${state.name}${state.organisation ? `, ${state.organisation}` : ''}`)
  lines.push(`\nÉdité le ${new Date().toLocaleDateString('fr-FR')}`)
  lines.push(
    `\n**Synthèse.** ${st.total - st.nonCouvert} articles sur ${st.total} sont cartographiés (${st.pctCartographie} %), dont ${st.enPlace} en place, ${st.enCours} en cours et ${st.aConcevoir} à concevoir. ${st.nonCouvert} ne sont pas couverts.`,
  )
  for (const d of DOMAINS) {
    lines.push(`\n## ${d.clause}. ${d.title}\n`)
    lines.push('| Article | Intitulé | Couverture | Briques |')
    lines.push('|---|---|---|---|')
    for (const c of CLAUSES.filter((x) => x.domain === d.id)) {
      const cc = cov.find((x) => x.clauseId === c.id)!
      lines.push(
        `| ${c.id} | ${c.title}${c.documented ? ' (information documentée)' : ''} | ${COVERAGE_LABEL[cc.coverage]} | ${cc.bricks.map((b) => b.title).join(', ') || '-'} |`,
      )
    }
  }
  lines.push(
    "\n_Auto-évaluation indicative établie à partir de la structure de l'ISO 56001:2024. Elle ne remplace ni la lecture de la norme ni un audit._",
  )
  return lines.join('\n')
}

export { domainById }
