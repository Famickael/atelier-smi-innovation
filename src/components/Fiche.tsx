import { useEffect, useState } from 'react'
import { blockById, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { clauseById, DOMAINS, LEVELS as SYSTEM_LEVELS, levelOfDomain } from '../data/clauses'
import { buildPrompt, toolSuggestionsFor, uid } from '../data/logic'
import { questionsFor } from '../data/questions'
import Icon from './Icon'
import type { BrickData, DomainId, Level, Status, SystemState } from '../data/types'

interface Props {
  id: string
  data: BrickData
  state: SystemState
  update: (patch: Partial<BrickData>) => void
  remove: () => void
  close: () => void
  addTool: (toolId: string) => void
  showPrompt: (text: string) => void
}

const STATUSES: Status[] = ['a-concevoir', 'en-cours', 'en-place']
const LEVELS: Level[] = ['exige', 'recommande', 'facultatif']

export default function Fiche({ data, state, update, remove, close, addTool, showPrompt }: Props) {
  const [newEl, setNewEl] = useState('')
  const def = blockById(data.defId)
  const suggestions = toolSuggestionsFor(data)
  const qs = questionsFor(data.defId)
  const lvl = levelOfDomain(data.domain)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.modal-backdrop')) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  const addCustom = () => {
    const title = newEl.trim()
    if (!title) return
    update({ elements: [...data.elements, { id: 'c-' + uid(), title, done: false, custom: true }] })
    setNewEl('')
  }

  return (
    <aside className="fiche nokey" role="complementary" aria-label="Fiche de la brique" style={{ ['--dc' as string]: lvl.color }}>
      <div className="fiche-head">
        <div className="fiche-kicker">
          <span className="fiche-domain">Niveau {SYSTEM_LEVELS.indexOf(lvl) + 1} · {lvl.title}</span>
          <button className="icon-btn" aria-label="Fermer la fiche" onClick={close}><Icon name="close" /></button>
        </div>
        <input
          className="fiche-title"
          aria-label="Titre de la brique"
          value={data.title}
          placeholder="Brique sans titre"
          onChange={(e) => update({ title: e.target.value })}
        />
        <div className="fiche-badges">
          {def ? (
            <span className={`badge badge-${data.level}`}>{LEVEL_LABEL[data.level]}</span>
          ) : (
            <>
              <select aria-label="Niveau" className="select" value={data.level} onChange={(e) => update({ level: e.target.value as Level })}>
                {LEVELS.filter((l) => l !== 'exige').map((l) => (
                  <option key={l} value={l}>{LEVEL_LABEL[l]}</option>
                ))}
              </select>
              <select aria-label="Domaine" className="select" value={data.domain} onChange={(e) => update({ domain: e.target.value as DomainId })}>
                {DOMAINS.map((x) => (
                  <option key={x.id} value={x.id}>{x.title}</option>
                ))}
              </select>
              <span className="badge badge-libre">Brique libre</span>
            </>
          )}
        </div>
      </div>

      <div className="fiche-body">
        {def && (
          <section className="fiche-section explain">
            <p><strong>En clair.</strong> {def.summary}</p>
            <p><strong>Pourquoi.</strong> {def.why}</p>
            {def.clauses.length > 0 && (
              <details>
                <summary>
                  ISO 56001, articles {def.clauses.join(', ')}
                  {def.standards?.length ? ` · voir aussi ${def.standards.join(', ')}` : ''}
                </summary>
                <ul className="clause-list">
                  {def.clauses.map((c) => {
                    const cl = clauseById(c)
                    return cl ? (
                      <li key={c}>
                        <strong>{c} {cl.title}.</strong> {cl.expect}
                        {cl.documented && <em> Une information documentée est exigée.</em>}
                        <ul className="points">{cl.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                      </li>
                    ) : null
                  })}
                </ul>
              </details>
            )}
          </section>
        )}

        <section className="fiche-section">
          <h4>Où en est-elle ?</h4>
          <div className="segmented" role="radiogroup" aria-label="Avancement">
            {STATUSES.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={data.status === s}
                className={`seg status-${s}${data.status === s ? ' on' : ''}`}
                onClick={() => update({ status: s })}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Responsable</span>
            <input className="input" value={data.owner} placeholder="Nom ou fonction" onChange={(e) => update({ owner: e.target.value })} />
          </label>
          <label className="field">
            <span>Échéance</span>
            <input className="input" type="date" value={data.due ?? ''} onChange={(e) => update({ due: e.target.value || undefined })} />
          </label>
        </section>

        <section className="fiche-section">
          <h4>Chez nous</h4>
          {qs.map((q, i) => (
            <label key={i} className="field">
              <span>{q}</span>
              <textarea
                className="textarea"
                rows={3}
                value={data.answers?.[i] ?? ''}
                onChange={(e) => update({ answers: qs.map((_, j) => (j === i ? e.target.value : data.answers?.[j] ?? '')) })}
              />
            </label>
          ))}
        </section>

        <section className="fiche-section">
          <h4>Note libre</h4>
          <textarea
            className="textarea"
            rows={3}
            aria-label="Note"
            placeholder="Tout ce qui ne rentre pas dans les questions. L'outil ne l'analyse pas."
            value={data.note}
            onChange={(e) => update({ note: e.target.value })}
          />
        </section>

        <section className="fiche-section">
          <h4>Outils de la brique</h4>
          {data.elements.length === 0 && <p className="hint">Aucun outil. Ajoutez un outil suggéré ou créez le vôtre. Cochez ceux qui existent.</p>}
          <ul className="elements">
            {data.elements.map((el) => (
              <li key={el.id}>
                <label className="el-check">
                  <input
                    type="checkbox"
                    checked={el.done}
                    onChange={(e) =>
                      update({ elements: data.elements.map((x) => (x.id === el.id ? { ...x, done: e.target.checked } : x)) })
                    }
                  />
                  <span>
                    <span className={el.done ? 'el-title done' : 'el-title'}>{el.title}</span>
                    {el.desc && <span className="el-desc">{el.desc}</span>}
                  </span>
                </label>
                <span className="el-actions">
                  <button
                    className="link-btn"
                    title="Préparer un prompt à coller dans Claude"
                    onClick={() => showPrompt(buildPrompt(state, 'outil', { brickTitle: data.title, toolTitle: el.title, toolDesc: el.desc }))}
                  >
                    Prompt
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Retirer ${el.title}`}
                    onClick={() => update({ elements: data.elements.filter((x) => x.id !== el.id) })}
                  >
                    <Icon name="close" size={14} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <form
            className="add-row"
            onSubmit={(e) => {
              e.preventDefault()
              addCustom()
            }}
          >
            <input className="input" placeholder="Ajouter un élément (ex. critères de validation)" aria-label="Nouvel élément" value={newEl} onChange={(e) => setNewEl(e.target.value)} />
            <button className="btn" type="submit" disabled={!newEl.trim()}>Ajouter</button>
          </form>
        </section>

        {suggestions.length > 0 && (
          <section className="fiche-section suggest">
            <h4>Outils suggérés</h4>
            <ul className="suggest-list">
              {suggestions.map((tl) => (
                <li key={tl.id}>
                  <div>
                    <strong>{tl.title}</strong>
                    <span>{tl.desc}</span>
                  </div>
                  <button className="btn small" onClick={() => addTool(tl.id)}>Ajouter</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="fiche-section fiche-actions">
          <button className="btn" onClick={() => showPrompt(buildPrompt(state, 'brique', { brickTitle: data.title }))}>
            Prompt pour concevoir cette brique
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (window.confirm(`Retirer la brique « ${data.title.trim() || 'sans titre'} » de votre système ? Elle retournera dans le catalogue.`)) remove()
            }}
          >
            Retirer du système
          </button>
        </section>
      </div>
    </aside>
  )
}
