import { describe, expect, it } from 'vitest'
import { BLOCKS } from '../src/data/blocks'
import { CLAUSES, DOMAINS } from '../src/data/clauses'
import {
  DEPLOYMENT_STEPS, deploymentProgress,
  buildGapReport, buildPrompt, buildTemplate, computeCoverage, computeSuggestions, coverageStats,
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
  it('canvas vide : rien de couvert', () => {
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
  it('canvas vide : propose la première pierre et les briques exigées', () => {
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
    expect(s.edges).toHaveLength(0)
  })
  it('aller-retour sans perte', () => {
    const s = buildTemplate('complet')
    expect(sanitize(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })
})
