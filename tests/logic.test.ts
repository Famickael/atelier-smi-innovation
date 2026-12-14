import { describe, expect, it } from 'vitest'
import { BLOCKS } from '../src/data/blocks'
import { CLAUSES, DOMAINS, LEVELS, PROCESS_CHAIN } from '../src/data/clauses'
import { IMPACTS } from '../src/data/impacts'
import {
  DEPLOYMENT_STEPS, deploymentProgress,
  buildGapReport, buildPrompt, buildTemplate, computeCoverage, computeSuggestions, coverageStats,
  buildProgress, computeIndicators, designReview, emptyState, ritualStatus,
} from '../src/data/logic'
import { sanitize } from '../src/storage'

describe('données de référence', () => {
  it('identifiants uniques', () => {
    expect(new Set(BLOCKS.map((b) => b.id)).size).toBe(BLOCKS.length)
    expect(new Set(CLAUSES.map((c) => c.id)).size).toBe(CLAUSES.length)
    for (const b of BLOCKS) expect(new Set(b.tools.map((t) => t.id)).size).toBe(b.tools.length)
  })
  it('chaque brique référence des articles et domaines existants', () => {
    const ids = new Set(CLAUSES.map((c) => c.id))
    const doms = new Set(DOMAINS.map((d) => d.id))
    for (const b of BLOCKS) {
      expect(doms.has(b.domain)).toBe(true)
      for (const c of b.clauses) expect(ids.has(c), `${b.id} -> ${c}`).toBe(true)
      if (b.level === 'exige') expect(b.clauses.length).toBeGreaterThan(0)
    }
  })
  it('chaque article est porté par au moins une brique exigée', () => {
    for (const c of CLAUSES)
      expect(BLOCKS.some((b) => b.level === 'exige' && b.clauses.includes(c.id)), c.id).toBe(true)
  })
})

describe('couverture', () => {
  it('système vide : rien de couvert', () => {
    const st = coverageStats(computeCoverage(buildTemplate('vide')))
    expect(st.nonCouvert).toBe(CLAUSES.length)
    expect(st.pctCartographie).toBe(0)
  })
  it('modèle complet : tout est cartographié, rien en place', () => {
    const s = buildTemplate('complet')
    const st = coverageStats(computeCoverage(s))
    expect(st.nonCouvert).toBe(0)
    expect(st.enPlace).toBe(0)
    for (const n of s.nodes) n.data.status = 'en-place'
    expect(coverageStats(computeCoverage(s)).pctEnPlace).toBe(100)
  })
  it('un article vaut la brique exigée la moins avancée ; les autres contribuent sans compter', () => {
    const s = buildTemplate('complet')
    const veille = BLOCKS.find((b) => b.id === 'veille')!
    const cov41 = () => computeCoverage(s).find((c) => c.clauseId === '4.1')!
    s.nodes.find((n) => n.data.defId === 'contexte-enjeux')!.data.status = 'en-place'
    expect(cov41().coverage).toBe('a-concevoir')
    s.nodes.find((n) => n.data.defId === 'espaces-opportunite')!.data.status = 'en-place'
    expect(cov41().coverage).toBe('en-place')
    s.nodes.push({ id: 'v', x: 0, y: 0, data: { defId: veille.id, title: veille.title, domain: veille.domain, level: veille.level, note: '', owner: '', status: 'a-concevoir', elements: [] } })
    expect(cov41().coverage).toBe('en-place')
    expect(cov41().bricks.find((b) => b.nodeId === 'v')!.counts).toBe(false)
  })
  it('une brique recommandée seule ne couvre pas un article', () => {
    const s = buildTemplate('vide')
    const veille = BLOCKS.find((b) => b.id === 'veille')!
    s.nodes.push({ id: 'v', x: 0, y: 0, data: { defId: veille.id, title: veille.title, domain: veille.domain, level: veille.level, note: '', owner: '', status: 'en-place', elements: [] } })
    expect(coverageStats(computeCoverage(s)).nonCouvert).toBe(CLAUSES.length)
  })
})

describe('assistant', () => {
  it('système vide : propose la première pierre et les briques exigées', () => {
    const sug = computeSuggestions(buildTemplate('vide'))
    expect(sug[0].kind).toBe('fondation')
    const adds = sug.filter((s) => s.action?.type === 'add-brick').map((s) => (s.action as { defId: string }).defId)
    expect(new Set(adds).size).toBe(adds.length)
    expect(adds.length).toBe(BLOCKS.filter((b) => b.level === 'exige').length)
  })
  it('portefeuille sans stratégie : signale l’incohérence', () => {
    const s = buildTemplate('essentiel')
    s.nodes = s.nodes.filter((n) => n.data.defId !== 'strategie')
    const sug = computeSuggestions(s)
    expect(sug.some((x) => x.action?.type === 'add-brick' && x.action.defId === 'strategie')).toBe(true)
  })
  it('aucune suggestion en double', () => {
    for (const k of ['vide', 'essentiel', 'complet'] as const) {
      const ids = computeSuggestions(buildTemplate(k)).map((s) => s.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('prompt et rapport contiennent le système', () => {
    const s = buildTemplate('essentiel')
    expect(buildPrompt(s, 'challenge')).toContain("Portefeuille d'innovations")
    expect(buildGapReport(s)).toContain('| 6.4 |')
  })
})

describe('parcours de déploiement', () => {
  it('référence des briques existantes, chaque brique exigée une seule fois', () => {
    const all = DEPLOYMENT_STEPS.flatMap((s) => s.bricks)
    expect(new Set(all).size).toBe(all.length)
    for (const id of all) expect(BLOCKS.some((b) => b.id === id), id).toBe(true)
    for (const b of BLOCKS.filter((x) => x.level === 'exige')) expect(all.includes(b.id), b.id).toBe(true)
  })
  it('tout en place : six étapes terminées', () => {
    const s = buildTemplate('complet')
    expect(deploymentProgress(s).some((x) => x.done)).toBe(false)
    for (const n of s.nodes) n.data.status = 'en-place'
    expect(deploymentProgress(s).every((x) => x.done)).toBe(true)
  })
})

describe('import', () => {
  it('refuse un fichier étranger', () => {
    expect(sanitize(null)).toBeNull()
    expect(sanitize({ foo: 1 })).toBeNull()
  })
  it('normalise un fichier abîmé', () => {
    const s = sanitize({ nodes: [{ id: 'a', data: { title: 'X', status: 'bizarre', domain: 'zzz' } }, { id: 'a' }, 5], edges: [{ source: 'a', target: 'b' }, { source: 'a', target: 'a' }] })!
    expect(s.nodes).toHaveLength(1)
    expect(sanitize({ nodes: [{ foo: 1 }] })).toBeNull()
    expect(sanitize({ nodes: [{ id: 'z', data: { level: 'exige' } }] })!.nodes[0].data.level).toBe('recommande')
    expect(s.nodes[0].data.status).toBe('a-concevoir')
    expect(s.nodes[0].data.domain).toBe('contexte')
    expect(s.phase).toBe('design')
    expect(s.version).toBe(2)
  })
  it('aller-retour sans perte', () => {
    const s = buildTemplate('complet')
    expect(sanitize(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })
})

describe('niveaux, phases et indicateurs', () => {
  it('chaque domaine appartient à un seul niveau, chaque brique a un coût et un impact', () => {
    for (const d of DOMAINS) expect(LEVELS.filter((l) => l.domains.includes(d.id))).toHaveLength(1)
    for (const b of BLOCKS) {
      expect(IMPACTS[b.id], b.id).toBeDefined()
      expect(b.cost).toBeGreaterThanOrEqual(1)
      expect(b.cost).toBeLessThanOrEqual(3)
    }
    for (const id of PROCESS_CHAIN) expect(BLOCKS.find((b) => b.id === id)?.domain).toBe('operations')
  })
  it('indicateurs : 0 % à vide, 100 % de potentiel pour le modèle complet, réalisé seulement une fois en place', () => {
    expect(computeIndicators(emptyState()).scores.every((s) => s.design === 0 && s.real === 0)).toBe(true)
    const full = buildTemplate('complet')
    const i = computeIndicators(full)
    expect(i.scores.every((s) => s.design === 100 && s.real === 0)).toBe(true)
    expect(i.cost).toBeGreaterThan(0)
    full.nodes.forEach((n) => (n.data.status = 'en-place'))
    expect(computeIndicators(full).scores.every((s) => s.real === 100)).toBe(true)
  })
  it('revue de design : vide = bloquant ; socle = faiblesses avec briques à ajouter ; complet = 100 %', () => {
    expect(designReview(emptyState()).blocking).toBe(true)
    const socle = designReview(buildTemplate('essentiel'))
    expect(socle.blocking).toBe(false)
    expect(socle.conformity).toBeGreaterThan(0)
    expect(socle.conformity).toBeLessThan(100)
    expect(socle.weaknesses.some((w) => w.defId)).toBe(true)
    const full = buildTemplate('complet')
    full.nodes.forEach((n) => (n.data.note = 'décrit'))
    const r = designReview(full)
    expect(r.conformity).toBe(100)
    expect(r.weaknesses.filter((w) => w.severity === 'majeure')).toHaveLength(0)
  })
  it('avancement de construction et rendez-vous', () => {
    const s = buildTemplate('essentiel')
    s.nodes[0].data.status = 'en-place'
    const bp = buildProgress(s)
    expect(bp.enPlace).toBe(1)
    expect(bp.noOwner).toBe(s.nodes.length)
    expect(ritualStatus({ id: 'r', title: 'R', every: 12 }).state).toBe('jamais')
    expect(ritualStatus({ id: 'r', title: 'R', every: 3, last: '2026-01-10' }, new Date('2026-06-01')).state).toBe('retard')
    expect(ritualStatus({ id: 'r', title: 'R', every: 12, last: '2026-01-10' }, new Date('2026-06-01')).state).toBe('ok')
  })
  it('import : reprend un fichier de la version 1 et garde phase, rendez-vous et journal de la version 2', () => {
    const v1 = sanitize({ version: 1, name: 'N', nodes: [{ id: 'a', position: { x: 1, y: 2 }, data: { defId: 'strategie', title: 'Stratégie', domain: 'planification', level: 'exige', status: 'en-cours' } }], edges: [] })!
    expect(v1.version).toBe(2)
    expect(v1.phase).toBe('design')
    expect(v1.nodes[0].data.defId).toBe('strategie')
    expect(v1.rituals.length).toBeGreaterThan(0)
    const v2 = { ...buildTemplate('essentiel'), phase: 'run' as const, journal: [{ id: 'j', date: '2026-12-01', kind: 'decision' as const, text: 'T', done: false }] }
    expect(sanitize(JSON.parse(JSON.stringify(v2)))).toEqual(v2)
  })
})

describe('questions des briques', () => {
  it('chaque brique du catalogue a ses deux questions', async () => {
    const { QUESTIONS } = await import('../src/data/questions')
    for (const b of BLOCKS) expect(QUESTIONS[b.id], b.id).toHaveLength(2)
    expect(Object.keys(QUESTIONS)).toHaveLength(BLOCKS.length)
  })
  it('les réponses survivent à l’export et comptent comme description', () => {
    const s = buildTemplate('essentiel')
    s.nodes[0].data.answers = ['Réponse', '']
    expect(sanitize(JSON.parse(JSON.stringify(s)))!.nodes[0].data.answers).toEqual(['Réponse', ''])
    const before = designReview(buildTemplate('essentiel')).weaknesses.find((w) => w.title.includes('sans description'))!
    const after = designReview(s).weaknesses.find((w) => w.title.includes('sans description'))!
    expect(parseInt(after.title)).toBe(parseInt(before.title) - 1)
  })
})

describe('réel et projection', () => {
  it('ajouter une brique ne fait jamais reculer le réel', () => {
    const s = emptyState()
    const add = (id: string, status: 'a-concevoir' | 'en-place') => {
      const def = BLOCKS.find((b) => b.id === id)!
      s.nodes.push({ id, data: { defId: id, title: def.title, domain: def.domain, level: def.level, note: '', owner: '', status, elements: [] } })
    }
    add('contexte-enjeux', 'en-place')
    const before = coverageStats(computeCoverage(s)).pctEnPlace
    add('espaces-opportunite', 'a-concevoir')
    expect(coverageStats(computeCoverage(s)).pctEnPlace).toBeGreaterThanOrEqual(before)
    // 4.1 n'est réel que lorsque ses deux briques exigées sont en run.
    expect(computeCoverage(s).find((c) => c.clauseId === '4.1')!.coverage).not.toBe('en-place')
    s.nodes[1].data.status = 'en-place'
    expect(computeCoverage(s).find((c) => c.clauseId === '4.1')!.coverage).toBe('en-place')
  })
})
