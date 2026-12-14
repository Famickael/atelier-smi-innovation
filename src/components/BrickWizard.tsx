import { useEffect, useRef, useState } from 'react'
import { blockById, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { INDICATORS } from '../data/impacts'
import { questionsFor } from '../data/questions'
import type { BrickData, Status } from '../data/types'

const STATUSES: Status[] = ['a-concevoir', 'en-cours', 'en-place']
const STATUS_HELP: Record<Status, string> = {
  'a-concevoir': 'Rien n’existe encore.',
  'en-cours': 'Cela existe en partie ou se met en place.',
  'en-place': 'Cela fonctionne aujourd’hui.',
}

interface Props {
  data: BrickData
  save: (patch: Partial<BrickData>) => void
  cancel: () => void
}

/** Questionnaire affiché à l'ajout d'une brique : comment est-elle chez nous ? */
export default function BrickWizard({ data, save, cancel }: Props) {
  const def = blockById(data.defId)
  const qs = questionsFor(data.defId)
  const [title, setTitle] = useState(data.title)
  const [status, setStatus] = useState<Status>(data.status)
  const [answers, setAnswers] = useState<string[]>(() => qs.map((_, i) => data.answers?.[i] ?? ''))
  const [owner, setOwner] = useState(data.owner)
  const [existing, setExisting] = useState<Set<string>>(new Set())
  const [due, setDue] = useState(data.due ?? '')
  const ref = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return cancel()
      if (e.key !== 'Tab' || !ref.current) return
      // Le focus reste dans la fenêtre.
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>('input, textarea, button, select')).filter((el) => !el.hasAttribute('disabled'))
      const first = f[0]
      const last = f[f.length - 1]
      if (!ref.current.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cancel])

  const submit = () => {
    const kept = data.elements.filter((e) => !def?.tools.some((t) => t.id === e.id))
    const tools = (def?.tools ?? []).filter((t) => existing.has(t.id)).map((t) => ({ id: t.id, title: t.title, desc: t.desc, done: true }))
    save({ title: title.trim() || data.title, status, answers, owner: owner.trim(), due: status !== 'en-place' && due ? due : undefined, elements: [...kept, ...tools] })
  }

  return (
    <div className="modal-backdrop">
      <form
        ref={ref}
        className="modal wizard"
        role="dialog"
        aria-modal="true"
        aria-label="Décrire la brique"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <header className="wiz-head">
          <span className="wiz-kicker">Nouvelle brique dans votre système</span>
          {def ? <h3>{def.title}</h3> : <input className="input wiz-title" aria-label="Nom de la brique" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />}
          {def && (
            <>
              <p className="wiz-sum">{def.summary}</p>
              <p className="wiz-meta">
                <span className={`badge badge-${def.level}`}>{LEVEL_LABEL[def.level]}</span>
                <span className="wiz-proj">
                  Projection :
                  {INDICATORS.filter((i) => def.impact[i.id] > 0).map((i) => (
                    <span key={i.id} className={`chip ind-${i.id}`}><span aria-hidden>{i.icon}</span> {i.title} +{def.impact[i.id]}</span>
                  ))}
                </span>
              </p>
            </>
          )}
        </header>

        <div className="wiz-body">
          <fieldset className="wiz-q">
            <legend>1. Où en est cette brique chez vous ?</legend>
            <div className="wiz-status">
              {STATUSES.map((s) => (
                <label key={s} className={`wiz-opt st-${s}${status === s ? ' on' : ''}`}>
                  <input type="radio" name="status" checked={status === s} onChange={() => setStatus(s)} />
                  <strong>{STATUS_LABEL[s]}</strong>
                  <span>{STATUS_HELP[s]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {qs.map((q, i) => (
            <label key={i} className="wiz-q">
              <span className="wiz-legend">{i + 2}. {q}</span>
              <textarea
                className="textarea"
                rows={3}
                value={answers[i]}
                autoFocus={i === 0 && !!def}
                placeholder="Réponse libre. Vous pourrez compléter plus tard."
                onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))}
              />
            </label>
          ))}

          <label className="wiz-q">
            <span className="wiz-legend">{qs.length + 2}. Qui en est responsable ?</span>
            <input className="input" value={owner} placeholder="Nom ou fonction" onChange={(e) => setOwner(e.target.value)} />
          </label>
          {status !== 'en-place' && (
            <label className="wiz-q">
              <span className="wiz-legend">Pour quand la visez-vous en run ? (facultatif)</span>
              <input className="input wiz-date" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
          )}

          {def && def.tools.length > 0 && (
            <fieldset className="wiz-q">
              <legend>{qs.length + 3}. Lesquels de ces outils existent déjà chez vous ?</legend>
              <div className="wiz-tools">
                {def.tools.map((t) => (
                  <label key={t.id} className="el-check">
                    <input
                      type="checkbox"
                      checked={existing.has(t.id)}
                      onChange={(e) =>
                        setExisting((s) => {
                          const n = new Set(s)
                          if (e.target.checked) n.add(t.id)
                          else n.delete(t.id)
                          return n
                        })
                      }
                    />
                    <span>
                      <span className="el-title">{t.title}</span>
                      <span className="el-desc">{t.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={cancel}>Annuler l'ajout</button>
          <button type="submit" className="btn primary">Ajouter au système</button>
        </div>
      </form>
    </div>
  )
}
