import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { blockById, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { CLAUSES, LEVELS, PRINCIPLES } from '../data/clauses'
import { questionsFor } from '../data/questions'
import { INDICATORS } from '../data/impacts'
import { computeCoverage, computeIndicators, computeSuggestions, coverageStats } from '../data/logic'
import Icon from './Icon'
import type { SystemState } from '../data/types'

type Audience = 'public' | 'direction'

interface Slide {
  key: string
  title: string
  color?: string
  body: ReactNode
}

export default function PresentationView({ state }: { state: SystemState }) {
  const [audience, setAudience] = useState<Audience>('direction')
  const [index, setIndex] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)

  const slides = useMemo(() => buildSlides(state, audience), [state, audience])
  const current = Math.min(index, slides.length - 1)
  const slide = slides[current]

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.max(0, Math.min(slides.length - 1, Math.min(i, slides.length - 1) + delta))),
    [slides.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const el = e.target as HTMLElement | null
      if (el?.closest?.('input, textarea, select, [contenteditable]')) return
      // Espace doit continuer d'activer le bouton qui a le focus.
      if (e.key === ' ' && el?.closest?.('button, a, summary')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        go(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        go(-1)
      } else if (e.key === 'Home') setIndex(0)
      else if (e.key === 'End') setIndex(slides.length - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, slides.length])

  const canFullscreen = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  const fullscreen = () => {
    const el = stageRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.().catch(() => undefined)
  }

  return (
    <div className="present">
      <div className="present-bar no-print">
        <div className="segmented" role="radiogroup" aria-label="Public visé">
          <button role="radio" aria-checked={audience === 'direction'} className={audience === 'direction' ? 'seg on' : 'seg'} onClick={() => setAudience('direction')}>
            Direction
          </button>
          <button role="radio" aria-checked={audience === 'public'} className={audience === 'public' ? 'seg on' : 'seg'} onClick={() => setAudience('public')}>
            Grand public
          </button>
        </div>
        <span className="hint">
          {audience === 'direction'
            ? 'Avec avancement, responsables et lien à la norme.'
            : 'Langage simple, sans référence à la norme.'}
        </span>
        <span className="spacer" />
        <button className="btn" onClick={() => window.print()}>Imprimer / PDF</button>
        {canFullscreen && <button className="btn primary" onClick={fullscreen}>Plein écran</button>}
      </div>

      <div className="stage" ref={stageRef}>
        <article className="slide" style={{ ['--dc' as string]: slide.color ?? '#282A32' }} aria-live="polite">
          <header className="slide-head">
            <h1>{slide.title}</h1>
          </header>
          <div className="slide-body">{slide.body}</div>
          <footer className="slide-foot">
            <span>{state.organisation || 'IM Studio'}</span>
            <span>{current + 1} / {slides.length}</span>
          </footer>
        </article>
        <button className="nav prev no-print" aria-label="Diapositive précédente" disabled={current === 0} onClick={() => go(-1)}><Icon name="left" size={22} /></button>
        <button className="nav next no-print" aria-label="Diapositive suivante" disabled={current === slides.length - 1} onClick={() => go(1)}><Icon name="right" size={22} /></button>
      </div>

      <div className="thumbs no-print" role="tablist" aria-label="Diapositives">
        {slides.map((s, i) => (
          <button key={s.key} role="tab" aria-selected={i === current} className={i === current ? 'thumb on' : 'thumb'} onClick={() => setIndex(i)}>
            <span>{i + 1}</span> {s.title}
          </button>
        ))}
      </div>

      {/* Version imprimable : toutes les diapositives à la suite */}
      <div className="print-only">
        {slides.map((s, i) => (
          <article key={s.key} className="slide print-slide" style={{ ['--dc' as string]: s.color ?? '#282A32' }}>
            <header className="slide-head"><h1>{s.title}</h1></header>
            <div className="slide-body">{s.body}</div>
            <footer className="slide-foot"><span>{state.organisation || 'IM Studio'}</span><span>{i + 1} / {slides.length}</span></footer>
          </article>
        ))}
      </div>
    </div>
  )
}

function buildSlides(state: SystemState, audience: Audience): Slide[] {
  const direction = audience === 'direction'
  const slides: Slide[] = []
  const total = state.nodes.length

  slides.push({
    key: 'titre',
    title: state.name || "Notre système de management de l'innovation",
    body: (
      <div className="hero">
        {state.organisation && <p className="hero-org">{state.organisation}</p>}
        <p className="hero-lead">
          Comment nous organisons l'innovation pour qu'elle crée de la valeur, de façon répétable et pilotée.
        </p>
        <p className="hero-meta">{total} brique{total > 1 ? 's' : ''} · {LEVELS.length} niveaux</p>
      </div>
    ),
  })

  slides.push({
    key: 'pourquoi',
    title: 'Innover, cela s’organise',
    body: (
      <div className="two-col">
        <div>
          <p className="big">
            Une bonne idée ne suffit pas. Pour qu'elle devienne une solution utilisée, il faut un cap, des moyens, une méthode et des décisions.
          </p>
          <p>
            Un <strong>système de management de l'innovation</strong> est l'ensemble de ces éléments, reliés entre eux.
            {direction && ' La norme internationale ISO 56001:2024 en fixe les exigences et permet une certification.'}
          </p>
        </div>
        <ul className="principles">
          {PRINCIPLES.map((p) => (
            <li key={p.title}><strong>{p.title}</strong><span>{p.plain}</span></li>
          ))}
        </ul>
      </div>
    ),
  })

  slides.push({
    key: 'carte',
    title: 'Le système en un coup d’œil',
    body: (
      <div className="overview">
        {LEVELS.map((d) => {
          const nodes = state.nodes.filter((n) => d.domains.includes(n.data.domain))
          return (
            <div key={d.id} className="ov-col" style={{ ['--dc' as string]: d.color }}>
              <h3>{d.title}</h3>
              <p className="ov-q">{d.question}</p>
              <ul>
                {nodes.map((n) => (
                  <li key={n.id}>
                    {direction && <i className={`dot status-${n.data.status}`} />}
                    {n.data.title.trim() || 'Brique sans titre'}
                  </li>
                ))}
                {nodes.length === 0 && <li className="ov-empty">À construire</li>}
              </ul>
            </div>
          )
        })}
      </div>
    ),
  })

  for (const d of LEVELS) {
    const nodes = state.nodes.filter((n) => d.domains.includes(n.data.domain))
    if (!nodes.length) continue
    // Découpage par « poids » : une brique avec note ou éléments prend plus de place.
    const chunks: (typeof nodes)[] = []
    let cur: typeof nodes = []
    let load = 0
    for (const n of nodes) {
      const w = 1 + (n.data.note.trim() || n.data.answers?.some((a) => a.trim()) ? 1.5 : 0) + (n.data.elements.length > 0 ? 0.5 : 0) + (n.data.elements.length > 3 ? 0.5 : 0)
      if (cur.length && (load + w > 6 || cur.length >= 6)) {
        chunks.push(cur)
        cur = []
        load = 0
      }
      cur.push(n)
      load += w
    }
    if (cur.length) chunks.push(cur)
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      const part = chunks.length > 1 ? ` (${i + 1}/${chunks.length})` : ''
      slides.push({
        key: `dom-${d.id}-${i}`,
        title: `${d.title}${part}`,
        color: d.color,
        body: (
          <div>
            <p className="dom-q">{d.question}</p>
            <div className="cards">
              {chunk.map((n) => {
                const def = blockById(n.data.defId)
                return (
                  <div key={n.id} className="pcard">
                    <h3>{n.data.title.trim() || 'Brique sans titre'}</h3>
                    {def && <p className="psum">{def.summary}</p>}
                    {(() => {
                      const lines = [...questionsFor(n.data.defId).map((_, i) => n.data.answers?.[i] ?? ''), n.data.note].map((x) => x.trim()).filter(Boolean)
                      return lines.length ? (
                        <div className="pnote">
                          <strong>Chez nous</strong>
                          {lines.map((l, i) => <span key={i}>{l}</span>)}
                        </div>
                      ) : null
                    })()}
                    {!direction && <div className="pmeta"><span className={`pill cov-${n.data.status}`}>{STATUS_LABEL[n.data.status]}</span></div>}
                    {n.data.elements.length > 0 && (
                      <ul className="pels">
                        {n.data.elements.slice(0, 5).map((e) => (
                          <li key={e.id} className={direction && e.done ? 'done' : ''}>{e.title}</li>
                        ))}
                        {n.data.elements.length > 5 && <li className="more">et {n.data.elements.length - 5} autres</li>}
                      </ul>
                    )}
                    {direction && (
                      <div className="pmeta">
                        <span className={`pill cov-${n.data.status}`}>{STATUS_LABEL[n.data.status]}</span>
                        <span className={`badge badge-${n.data.level}`}>{LEVEL_LABEL[n.data.level]}</span>
                        {n.data.owner && <span className="powner">{n.data.owner}</span>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ),
      })
    }
  }

  if (direction) {
    const cov = computeCoverage(state)
    const st = coverageStats(cov)
    slides.push({
      key: 'avancement',
      title: 'Où en sommes-nous ?',
      body: (
        <div>
          <div className="stats">
            <div className="stat"><b>{st.total - st.nonCouvert} sur {st.total}</b><span>articles ISO 56001 portés par une brique</span></div>
            <div className="stat"><b>{st.enPlace}</b><span>en run</span></div>
            <div className="stat"><b>{st.enCours}</b><span>en cours</span></div>
            <div className="stat"><b>{st.aConcevoir}</b><span>à faire</span></div>
            <div className="stat"><b>{st.nonCouvert}</b><span>restent à couvrir</span></div>
          </div>
          <div className="dom-bars">
            {LEVELS.map((d) => {
              const ids = CLAUSES.filter((c) => d.domains.includes(c.domain)).map((c) => c.id)
              const cs = cov.filter((c) => ids.includes(c.clauseId))
              const w = (k: string) => `${(cs.filter((c) => c.coverage === k).length / cs.length) * 100}%`
              return (
                <div key={d.id} className="dom-bar">
                  <span>{d.title}</span>
                  <div className="bar">
                    <i className="status-en-place" style={{ width: w('en-place') }} />
                    <i className="status-en-cours" style={{ width: w('en-cours') }} />
                    <i className="status-a-concevoir" style={{ width: w('a-concevoir') }} />
                  </div>
                </div>
              )
            })}
          </div>
          <p className="legend-inline">
            <i className="dot status-en-place" /> En run <i className="dot status-en-cours" /> En cours <i className="dot status-a-concevoir" /> À faire <i className="dot status-reste" /> Reste à couvrir
          </p>
          <h3 className="ind-title">Ce que le système produit : réel (couleur) et projection (grisé)</h3>
          <div className="ind-row">
            {computeIndicators(state).scores.map((sc) => {
              const ind = INDICATORS.find((i) => i.id === sc.id)!
              return (
                <div key={sc.id} className={`gate-ind ind-${sc.id}`}>
                  <span className="gi-label"><Icon name={ind.id} /> {ind.title}</span>
                  <span className="g-bar"><b style={{ width: `${Math.min(sc.design, 100)}%` }} /><i style={{ width: `${Math.min(sc.real, 100)}%` }} /></span>
                  <span className="gi-val">{sc.real} % <small>/ {sc.design} %</small></span>
                </div>
              )
            })}
          </div>
        </div>
      ),
    })

    const todo = state.nodes
      .filter((n) => n.data.status !== 'en-place')
      .sort((a, b) => (a.data.due ?? '9999').localeCompare(b.data.due ?? '9999') || (a.data.status === 'en-cours' ? -1 : 1))
    for (let i = 0; i < todo.length; i += 10)
      slides.push({
        key: `route-${i}`,
        title: `Feuille de route${todo.length > 10 ? ` (${i / 10 + 1}/${Math.ceil(todo.length / 10)})` : ''}`,
        body: (
          <table className="table route">
            <thead><tr><th>Brique</th><th>État</th><th>Responsable</th><th>Échéance</th></tr></thead>
            <tbody>
              {todo.slice(i, i + 10).map((n) => (
                <tr key={n.id}>
                  <td><strong>{n.data.title.trim() || 'Brique sans titre'}</strong></td>
                  <td><span className={`pill cov-${n.data.status}`}>{STATUS_LABEL[n.data.status]}</span></td>
                  <td>{n.data.owner.trim() || 'À désigner'}</td>
                  <td>{n.data.due ? n.data.due.split('-').reverse().join('/') : 'À fixer'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ),
      })

    const next = computeSuggestions(state).filter((s) => s.kind !== 'finition' && s.kind !== 'outil').slice(0, 5)
    if (next.length)
      slides.push({
        key: 'suite',
        title: 'Ce que la norme attend encore',
        body: (
          <ol className="next-steps">
            {next.map((s) => (
              <li key={s.id}><strong>{s.title}</strong><span>{s.text}</span></li>
            ))}
          </ol>
        ),
      })
  }

  return slides
}
