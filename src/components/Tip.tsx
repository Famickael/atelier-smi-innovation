import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Terme ou zone portant une bulle d'information (attribut data-tip, affiché par TipLayer). */
export default function Tip({ text, children, className = '', focusable = true }: { text: string; children: ReactNode; className?: string; focusable?: boolean }) {
  return <span className={`tip-term ${className}`} data-tip={text} tabIndex={focusable ? 0 : undefined}>{children}</span>
}

const anchorOf = (t: EventTarget | null): HTMLElement | null => {
  if (!(t instanceof Element)) return null
  const a = t.closest<HTMLElement>('[data-tip]')
  if (a) return a
  return t instanceof HTMLButtonElement ? t.querySelector<HTMLElement>('.pill[data-tip]') : null
}

/**
 * Une seule bulle pour toute l'interface, placée en position fixe et bornée à l'écran :
 * elle n'est jamais rognée par un panneau. Survol, focus clavier, appui tactile ; Échap la ferme.
 */
export function TipLayer() {
  const [tip, setTip] = useState<{ text: string; rect: DOMRect } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  useEffect(() => {
    const show = (e: Event) => {
      const a = anchorOf(e.target)
      if (a?.dataset.tip) setTip({ text: a.dataset.tip, rect: a.getBoundingClientRect() })
      else if (e.type !== 'focusin') setTip(null)
    }
    const hide = () => setTip(null)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setTip(null) }
    document.addEventListener('mouseover', show)
    document.addEventListener('focusin', show)
    document.addEventListener('focusout', hide)
    document.addEventListener('click', show)
    document.addEventListener('keydown', key)
    document.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return () => {
      document.removeEventListener('mouseover', show)
      document.removeEventListener('focusin', show)
      document.removeEventListener('focusout', hide)
      document.removeEventListener('click', show)
      document.removeEventListener('keydown', key)
      document.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
    }
  }, [])

  useLayoutEffect(() => {
    if (!tip || !box.current) return setPos(null)
    const b = box.current.getBoundingClientRect()
    const left = Math.max(8, Math.min(tip.rect.left, window.innerWidth - b.width - 8))
    const below = tip.rect.bottom + 6
    const top = below + b.height > window.innerHeight - 8 ? Math.max(8, tip.rect.top - b.height - 6) : below
    setPos({ left, top })
  }, [tip])

  if (!tip) return null
  return <div ref={box} role="tooltip" className="tip-box" style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}>{tip.text}</div>
}
