import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface Props { className: string; children: ReactNode; start?: string; end?: string; startTip?: string; endTip?: string }

/**
 * Défilement de Sismo, placé sur le côté : pas de barre native, une piste fine avec un curseur marine
 * que l'on fait glisser, et deux flèches rondes. Les libellés de bout disent ce que l'on parcourt.
 */
export default function SideScroll({ className, children, start, end, startTip, endTip }: Props) {
  const view = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLSpanElement>(null)
  const [m, setM] = useState({ pos: 0, size: 1 })
  const [held, setHeld] = useState(false)

  const measure = useCallback(() => {
    const el = view.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    const size = el.scrollHeight > 0 ? Math.min(1, el.clientHeight / el.scrollHeight) : 1
    const pos = max > 0 ? Math.min(1, el.scrollTop / max) : 0
    setM((p) => (Math.abs(p.pos - pos) < 0.001 && Math.abs(p.size - size) < 0.001 ? p : { pos, size }))
  }, [])

  useEffect(() => {
    const el = view.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const mo = new MutationObserver(measure)
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'rows', 'style'] })
    el.addEventListener('scroll', measure, { passive: true })
    return () => { ro.disconnect(); mo.disconnect(); el.removeEventListener('scroll', measure) }
  }, [measure])

  const seek = (clientY: number) => {
    const el = view.current
    const tr = track.current
    if (!el || !tr) return
    const r = tr.getBoundingClientRect()
    const thumb = r.height * m.size
    const ratio = Math.max(0, Math.min(1, (clientY - r.top - thumb / 2) / Math.max(1, r.height - thumb)))
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight)
  }
  const page = (dir: 1 | -1) => view.current?.scrollBy({ top: dir * view.current.clientHeight * 0.8, behavior: 'smooth' })
  const none = m.size >= 0.999

  return (
    <div className="ss">
      <div ref={view} className={`ss-view ${className}`}>{children}</div>
      <div className={`ss-rail${none ? ' sans-defil' : ''}`}>
        {start && <span className="axe-bout" data-tip={startTip}>{start}</span>}
        <button type="button" className="defil-btn" aria-label="Remonter" disabled={m.pos <= 0.001} onClick={() => page(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7" /></svg>
        </button>
        <span
          ref={track}
          className={`piste${held ? ' saisi' : ''}`}
          aria-hidden="true"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); seek(e.clientY) }}
          onPointerMove={(e) => { if (held) seek(e.clientY) }}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
        >
          <span className="defil" style={{ top: `${m.pos * (1 - m.size) * 100}%`, height: `${m.size * 100}%` }} />
        </span>
        <button type="button" className="defil-btn" aria-label="Descendre" disabled={m.pos >= 0.999} onClick={() => page(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
        </button>
        {end && <span className="axe-bout fin" data-tip={endTip}>{end}</span>}
      </div>
    </div>
  )
}
