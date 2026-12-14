import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { blockById, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { CLAUSES, DOMAINS, PRINCIPLES } from '../data/clauses'
import { INDICATORS } from '../data/impacts'
import { computeCoverage, computeIndicators, computeSuggestions, coverageStats } from '../data/logic'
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
            <span>{state.organisation || state.name}</span>
            <span>{current + 1} / {slides.length}</span>
          </footer>
        </article>
        <button className="nav prev no-print" aria-label="Diapositive précédente" disabled={current === 0} onClick={() => go(-1)}>‹</button>
        <button className="nav next no-print" aria-label="Diapositive suivante" disabled={current === slides.length - 1} onClick={() => go(1)}>›</button>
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
            <footer className="slide-foot"><span>{state.organisation || state.name}</span><span>{i + 1} / {slides.length}</span></footer>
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
        <p className="hero-meta">{total} brique{total > 1 ? 's' : ''} · {DOMAINS.filter((d) => state.nodes.some((n) => n.data.domain === d.id)).length} domaines</p>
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
        {DOMAINS.map((d) => {
          const nodes = state.nodes.filter((n) => n.data.domain === d.id)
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

  for (const d of DOMAINS) {
    const nodes = state.nodes.filter((n) => n.data.domain === d.id)
    if (!nodes.length) continue
    // Découpage par « poids » : une brique avec note ou éléments prend plus de place.
    const chunks: (typeof nodes)[] = []
    let cur: typeof nodes = []
    let load = 0
    for (const n of nodes) {
      const w = 1 + (n.data.note.trim() ? 1 : 0) + (n.data.elements.length > 0 ? 0.5 : 0) + (n.data.elements.length > 3 ? 0.5 : 0)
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
            <p className="dom-plain">{d.plain}</p>
            <div className="cards">
              {chunk.map((n) => {
                const def = blockById(n.data.defId)
                return (
                  <div key={n.id} className="pcard">
                    <h3>{n.data.title.trim() || 'Brique sans titre'}</h3>
                    {def && <p className="psum">{def.summary}</p>}
                    {(() => {
                      const chezNous = [...(n.data.answers ?? []), n.data.note].map((x) => x.trim()).filter(Boolean).join(' ')
                      return chezNous ? <p className="pnote"><strong>Chez nous.</strong> {chezNous}</p> : null
                    })()}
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
            <div className="stat"><b>{st.pctCartographie} %</b><span>des articles ISO 56001 couverts par une brique</span></div>
            <div className="stat"><b>{st.enPlace}</b><span>en run</span></div>
            <div className="stat"><b>{st.enCours}</b><span>en cours</span></div>
            <div className="stat"><b>{st.aConcevoir}</b><span>à faire</span></div>
            <div className="stat warn"><b>{st.nonCouvert}</b><span>non couverts</span></div>
          </div>
          <div className="dom-bars">
            {DOMAINS.map((d) => {
              const ids = CLAUSES.filter((c) => c.domain === d.id).map((c) => c.id)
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
            <i className="dot status-en-place" /> En run <i className="dot status-en-cours" /> En cours <i className="dot status-a-concevoir" /> À faire
          </p>
          <h3 className="ind-title">Ce que le système produit : réel (couleur) et projection (grisé)</h3>
          <div className="ind-row">
            {computeIndicators(state).scores.map((sc) => {
              const ind = INDICATORS.find((i) => i.id === sc.id)!
              return (
                <div key={sc.id} className={`gate-ind ind-${sc.id}`}>
                  <span className="gi-label"><span aria-hidden>{ind.icon}</span> {ind.title}</span>
                  <span className="g-bar"><b style={{ width: `${Math.min(sc.design, 100)}%` }} /><i style={{ width: `${Math.min(sc.real, 100)}%` }} /></span>
                  <span className="gi-val">{sc.real} % <small>/ {sc.design} %</small></span>
                </div>
              )
            })}
          </div>
        </div>
      ),
    })

    const next = computeSuggestions(state).filter((s) => s.kind !== 'finition' && s.kind !== 'outil').slice(0, 5)
    if (next.length)
      slides.push({
        key: 'suite',
        title: 'Prochaines étapes',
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
