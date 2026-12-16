import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Ouvre la fenêtre de définition détaillée d'un sujet (écoutée par App). */
export const openInfo = (key: string) => window.dispatchEvent(new CustomEvent('ei-info', { detail: key }))

/** Terme ou zone portant une bulle d'information (attribut data-tip, affiché par TipLayer). */
export default function Tip({ text, children, className = '', focusable = true, more }: { text: string; children: ReactNode; className?: string; focusable?: boolean; more?: string }) {
  return <span className={`tip-term ${className}`} data-tip={text} data-more={more} tabIndex={focusable ? 0 : undefined}>{children}</span>
}

/** Lien « Plus d'information », accessible au clavier, vers la définition détaillée. */
export function MoreLink({ topic, label = 'Définition et repères' }: { topic: string; label?: string }) {
  return <button type="button" className="link-btn" onClick={() => openInfo(topic)}>{label}</button>
}

const anchorOf = (t: EventTarget | null): HTMLElement | null => {
  if (!(t instanceof Element)) return null
  const a = t.closest<HTMLElement>('[data-tip]')
  if (a) return a
  return t instanceof HTMLButtonElement ? t.querySelector<HTMLElement>('.pill[data-tip]') : null
}

/**
 * Une seule bulle pour toute l'interface, en position fixe et bornée à l'écran.
 * Survol, focus clavier, appui tactile ; Échap la ferme. Quand le sujet a une définition
 * détaillée (data-more), la bulle peut être survolée et propose « Plus d'information ».
 */
export function TipLayer() {
  const [tip, setTip] = useState<{ text: string; rect: DOMRect; more?: string } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  useEffect(() => {
    const cancel = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null } }
    const hideSoon = () => { cancel(); timer.current = setTimeout(() => setTip(null), 350) }
    const hide = () => { cancel(); setTip(null) }
    const show = (e: Event) => {
      if (e.target instanceof Node && box.current?.contains(e.target)) return cancel()
      const a = anchorOf(e.target)
      // un clic sur un bouton est une action : la bulle s'efface pour ne pas masquer ce qui s'ouvre
      if (e.type === 'click' && a?.closest('button')) return hide()
      if (a?.dataset.tip) { cancel(); setTip({ text: a.dataset.tip, rect: a.getBoundingClientRect(), more: a.dataset.more }) }
      else if (e.type === 'mouseover') hideSoon()
      else if (e.type === 'click') hide()
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') hide() }
    const scroll = (e: Event) => { if (!(e.target instanceof Node && box.current?.contains(e.target))) hide() }
    document.addEventListener('mouseover', show)
    document.addEventListener('focusin', show)
    document.addEventListener('focusout', hideSoon)
    document.addEventListener('click', show)
    document.addEventListener('keydown', key)
    document.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', hide)
    return () => {
      cancel()
      document.removeEventListener('mouseover', show)
      document.removeEventListener('focusin', show)
      document.removeEventListener('focusout', hideSoon)
      document.removeEventListener('click', show)
      document.removeEventListener('keydown', key)
      document.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', hide)
    }
  }, [])

  useLayoutEffect(() => {
    if (!tip || !box.current) return setPos(null)
    const b = box.current.getBoundingClientRect()
    const left = Math.max(8, Math.min(tip.rect.left, window.innerWidth - b.width - 8))
    const below = tip.rect.bottom + 4
    const top = below + b.height > window.innerHeight - 8 ? Math.max(8, tip.rect.top - b.height - 4) : below
    setPos({ left, top })
  }, [tip])

  if (!tip) return null
  return (
    <div ref={box} role="tooltip" className={`tip-box${tip.more ? ' interactive' : ''}`} style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}>
      {tip.text}
      {tip.more && (
        <button type="button" className="tip-more" onClick={() => { const k = tip.more!; setTip(null); openInfo(k) }}>Plus d'information</button>
      )}
    </div>
  )
}
