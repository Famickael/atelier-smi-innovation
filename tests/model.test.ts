import { describe, expect, it } from 'vitest'
import { CLAUSES } from '../src/data/clauses'
import { clauseState, coverage, emptySystem, indicators, newElement, suggestClauses } from '../src/data/model'
import { sanitize } from '../src/storage'
import { applyRow, fromRows, toRows } from '../src/sync'

const sysWith = (...els: ReturnType<typeof newElement>[]) => ({ ...emptySystem(), elements: els })

describe('modèle', () => {
  it('43 exigences', () => expect(CLAUSES.length).toBe(43))
  it('système vide : rien de couvert', () => {
    const c = coverage(emptySystem())
    expect(c.covered).toBe(0)
    expect(indicators(emptySystem()).every((i) => i.projection === 0 && i.real === 0)).toBe(true)
  })
  it("une exigence prend le statut de l'élément le plus avancé", () => {
    const a = newElement('A', '', ['4.1']); const b = { ...newElement('B', '', ['4.1']), status: 'deploiement' as const }
    expect(clauseState(sysWith(a, b), '4.1')).toBe('deploiement')
    expect(clauseState(sysWith(a, b), '4.2')).toBe('vide')
  })
  it('projection dès le rattachement, réel au statut déployé seulement', () => {
    const all = CLAUSES.map((c) => c.id)
    const e = newElement('Tout', '', all)
    const p = indicators(sysWith(e))
    expect(p.every((i) => i.projection === 100 && i.real === 0)).toBe(true)
    const r = indicators(sysWith({ ...e, status: 'deploye' }))
    expect(r.every((i) => i.real === 100)).toBe(true)
    expect(coverage(sysWith({ ...e, status: 'deploye' })).pctDeployed).toBe(100)
  })
  it('ajouter un élément ne fait jamais baisser un indicateur', () => {
    const a = { ...newElement('A', '', ['4.1', '8.3.2']), status: 'deploye' as const }
    const before = indicators(sysWith(a))
    const after = indicators(sysWith(a, newElement('B', '', ['4.1', '9.1'])))
    after.forEach((i, n) => { expect(i.real).toBeGreaterThanOrEqual(before[n].real); expect(i.projection).toBeGreaterThanOrEqual(before[n].projection) })
  })
  it('propose des exigences pour un outil de veille', () => {
    const s = suggestClauses('Outil de veille\nSurveille les tendances et les signaux du marché')
    expect(s.length).toBeGreaterThan(0)
    expect(s.every((id) => CLAUSES.some((c) => c.id === id))).toBe(true)
    expect(suggestClauses('')).toEqual([])
  })
})

describe('stockage et synchronisation', () => {
  it('assainit un contenu invalide', () => {
    const s = sanitize({ version: 3, elements: [{ id: 'x', title: 'T', clauses: ['4.1', 'zz'], status: 'nope' }, 42], answers: { '4.1': 'ok', zz: 'non' } })!
    expect(s.elements).toHaveLength(1)
    expect(s.elements[0].clauses).toEqual(['4.1'])
    expect(s.elements[0].status).toBe('envisage')
    expect(s.answers).toEqual({ '4.1': 'ok' })
  })
  it('aller-retour en lignes', () => {
    const sys = { ...sysWith(newElement('A', 'd', ['4.1'])), name: 'N', answers: { '5.2': 'réponse' } }
    expect(fromRows(toRows(sys))).toEqual(sys)
  })
  it("applique la modification et la suppression venues d'un autre poste", () => {
    const a = newElement('A', '', ['4.1']); const sys = sysWith(a)
    const b = newElement('B', '', ['5.2'])
    let s = applyRow(sys, 'el:' + b.id, JSON.stringify(b))
    expect(s.elements.map((e) => e.title)).toEqual(['A', 'B'])
    s = applyRow(s, 'el:' + a.id, JSON.stringify({ ...a, status: 'deploye' }))
    expect(s.elements[0].status).toBe('deploye')
    s = applyRow(s, 'el:' + a.id, null)
    expect(s.elements.map((e) => e.title)).toEqual(['B'])
    s = applyRow(s, 'ans:4.1', JSON.stringify({ text: 'x' }))
    expect(s.answers['4.1']).toBe('x')
  })
})

describe('processus, portefeuille et transmission', () => {
  it('aller-retour des étapes et des projets, ordre des clés indifférent', async () => {
    const { newProject } = await import('../src/data/process')
    const { canon } = await import('../src/sync')
    const p = { ...newProject('Projet A', 'validation'), srl: 4, f: { objectifs: 'x' } }
    const sys = { ...emptySystem(), projects: [p], process: { concepts: { f: { finalite: 'y' }, methods: ['Fiche concept'] } } }
    expect(fromRows(toRows(sys))).toEqual(sys)
    expect(canon({ b: 1, a: { d: 2, c: 3 } })).toBe(canon({ a: { c: 3, d: 2 }, b: 1 }))
    const s2 = applyRow(sys, 'pj:' + p.id, JSON.stringify({ ...p, stage: 'deploiement' }))
    expect(s2.projects[0].stage).toBe('deploiement')
  })
  it('assainit projets et étapes invalides', () => {
    const s = sanitize({ version: 3, elements: [], projects: [{ id: 'p', title: 'T', srl: 12, stage: 'zz', status: 'x', category: 'y' }, null], process: { zz: { f: { a: 'b' } }, concepts: { f: { finalite: 3 }, methods: ['m', 'm', 4] } } })!
    expect(s.projects).toHaveLength(1)
    expect(s.projects[0]).toMatchObject({ srl: 0, stage: 'opportunites', status: 'actif', category: 'service' })
    expect(Object.keys(s.process)).toEqual(['concepts'])
    expect(s.process.concepts.methods).toEqual(['m'])
  })
})
