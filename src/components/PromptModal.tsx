import { useEffect, useRef, useState } from 'react'

export default function PromptModal({ text, onClose }: { text: string; onClose: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => previous?.focus?.()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      ref.current?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="modal-backdrop nokey" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Prompt à copier" onClick={(e) => e.stopPropagation()}>
        <h3>Prompt prêt à coller dans Claude</h3>
        <p className="hint">
          IM Studio n'appelle aucune IA. Ce texte décrit votre système : copiez-le dans une conversation Claude pour aller plus loin.
        </p>
        <textarea ref={ref} className="textarea prompt" readOnly value={text} rows={14} />
        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Fermer</button>
          <button className="btn primary" onClick={copy}>{copied ? 'Copié ✓' : 'Copier'}</button>
        </div>
      </div>
    </div>
  )
}
