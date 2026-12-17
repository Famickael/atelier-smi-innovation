import { useEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

interface Props {
  label: string
  tags: ReactNode
  title: string
  onTitle: (v: string) => void
  titleLabel: string
  placeholder: string
  meta: string
  close: () => void
  children: ReactNode
  /** Fiche consultée sans connexion : l'intitulé n'est pas modifiable. */
  readOnly?: boolean
}

/**
 * Fenêtre de fiche, reprise de Sismo : quatre coins égaux, barre de titre marine avec étiquettes,
 * intitulé et précision. Une seule fenêtre à la fois, sans réduction ni dock. Échap la ferme.
 */
export default function Fenetre({ label, tags, title, onTitle, titleLabel, placeholder, meta, close, children, readOnly }: Props) {
  const titleRef = useRef<HTMLInputElement>(null)
  const boxRef = useRef<HTMLElement>(null)
  // Fiche sans intitulé : la saisie commence par lui. Sinon le focus va à la fenêtre, sans risque de renommer par mégarde.
  useEffect(() => { (title.trim() || readOnly ? boxRef.current : titleRef.current)?.focus({ preventScroll: true }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.modal-backdrop')) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])
  return (
    <section ref={boxRef} tabIndex={-1} className="fiche fenetre" role="dialog" aria-label={label}>
      <div className="fenetre-barre">
        <div className="tete-etiquettes">{tags}</div>
        <button className="icon-btn fermer" aria-label="Fermer la fiche" data-tip="Fermer (Échap)" onClick={close}><Icon name="close" size={22} /></button>
        {readOnly
          ? <h3 className="fiche-title lecture">{title.trim() || placeholder}</h3>
          : <input ref={titleRef} className="fiche-title" aria-label={titleLabel} value={title} placeholder={placeholder} onChange={(e) => onTitle(e.target.value)} />}
        <p className="tete-meta">{meta}</p>
      </div>
      <div className="fiche-body">{children}</div>
    </section>
  )
}
