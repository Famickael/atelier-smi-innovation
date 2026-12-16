import { useEffect, useMemo, useRef, useState } from 'react'
import { CLAUSES, DOMAINS } from '../data/clauses'
import {
  byClause, CLAUSE_STATE_LABEL, clauseState, EL_STATUS_LABEL, EL_STATUSES, examplesFor, FIELDS, newElement, suggestClauses,
  type SysElement, type SystemV3,
} from '../data/model'
import { DEF, FIELD_DEF, STATUS_DEF } from '../data/glossary'
import Icon from './Icon'
import Tip, { MoreLink } from './Tip'

const MIME = 'application/x-smi-element'

interface Props {
  sys: SystemV3
  update: (fn: (s: SystemV3) => SystemV3) => void
  notify: (text: string) => void
}

interface Draft { text: string; clauses: string[]; auto: boolean }

export default function StudioView({ sys, update, notify }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState<Draft | null>(null)
  const [query, setQuery] = useState('')
  const [over, setOver] = useState<string | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const selected = sys.elements.find((e) => e.id === selectedId) ?? null

  const patch = (id: string, p: Partial<SysElement>) =>
    update((s) => ({ ...s, elements: s.elements.map((e) => (e.id === id ? { ...e, ...p } : e)) }))
  const attach = (id: string, clause: string) => {
    const el = sys.elements.find((e) => e.id === id)
    if (!el) return
    if (el.clauses.includes(clause)) return notify(`« ${el.title} » est déjà rattaché à l'article ${clause}`)
    patch(id, { clauses: [...el.clauses, clause].sort(byClause) })
    notify(`« ${el.title} » rattaché à l'article ${clause}`)
  }
  const create = (title: string, description: string, clauses: string[]) => {
    const el = newElement(title, description, clauses)
    update((s) => ({ ...s, elements: [...s.elements, el] }))
    setSelectedId(el.id)
    setOpen((o) => new Set([...o, ...clauses]))
    notify(clauses.length ? `Élément créé et rattaché à ${clauses.join(', ')}` : 'Élément créé. Il reste à le rattacher à une exigence.')
  }
  const toggle = (id: string) =>
    setOpen((o) => {
      const n = new Set(o)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const q = query.trim().toLowerCase()
  const list = sys.elements.filter((e) => !q || (e.title + ' ' + e.description).toLowerCase().includes(q))

  return (
    <div className={`studio${selected ? ' with-fiche' : ''}`}>
      <aside className={`catalogue${listOpen ? ' open' : ''}`} aria-label="Éléments du système">
        <button className="cat-toggle btn" onClick={() => setListOpen((o) => !o)} aria-expanded={listOpen}>
          {listOpen ? 'Fermer la liste' : `Éléments du système (${sys.elements.length})`}
        </button>
        <div className="cat-list">
          <div className="cat-top">
            <h2 className="cat-h"><Tip text={DEF.element}>Éléments du système</Tip> <span className="count">{sys.elements.length}</span></h2>
            <button className="btn primary" id="add-element" onClick={() => setDraft({ text: '', clauses: [], auto: true })}>
              <span aria-hidden>+</span> Nouvel élément
            </button>
          </div>
          <p className="hint">Créez un élément, puis rattachez-le aux exigences concernées, par glisser-déposer ou depuis sa fiche.</p>
          {sys.elements.length > 5 && (
            <input className="input" type="search" placeholder="Chercher un élément" aria-label="Chercher un élément" value={query} onChange={(e) => setQuery(e.target.value)} />
          )}
          <ul>
            {list.map((e) => (
              <li key={e.id}>
                <button
                  className={`el-card st-${e.status}${selectedId === e.id ? ' selected' : ''}`}
                  draggable
                  onDragStart={(ev) => {
                    ev.dataTransfer.setData(MIME, e.id)
                    ev.dataTransfer.setData('text/plain', e.title)
                    ev.dataTransfer.effectAllowed = 'copy'
                  }}
                  onDragEnd={() => setOver(null)}
                  onClick={() => setSelectedId(selectedId === e.id ? null : e.id)}
                  aria-pressed={selectedId === e.id}
                >
                  <span className="el-card-title">{e.title.trim() || 'Élément sans nom'}</span>
                  <span className="el-card-meta">
                    <span className={`pill st-${e.status}`} data-tip={STATUS_DEF[e.status]}>{EL_STATUS_LABEL[e.status]}</span>
                    {e.clauses.length ? <span>Art. {e.clauses.join(', ')}</span> : <span className="warn-text">Non rattaché</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {sys.elements.length === 0 && <p className="empty">Aucun élément. Commencez par recenser l'existant.</p>}
          {sys.elements.length > 0 && list.length === 0 && <p className="empty">Aucun élément ne correspond.</p>}
        </div>
      </aside>

      <div className="center">
        <header className="space-head">
          <div>
            <h2>Système de management de l'innovation</h2>
            <p>Le cadre commun à tous les projets : les exigences de l'ISO 56001 et les éléments par lesquels l'organisme y répond. <MoreLink topic="systeme" /></p>
          </div>
        </header>
        {DOMAINS.map((d) => {
          const clauses = CLAUSES.filter((c) => c.domain === d.id)
          const done = clauses.filter((c) => clauseState(sys, c.id) !== 'vide').length
          return (
            <section key={d.id} className="chapter" aria-label={`Chapitre ${d.clause}`}>
              <header className="chapter-head">
                <span className="chapter-n">{d.clause}</span>
                <div>
                  <h3><Tip text={d.plain}>{d.title}</Tip></h3>
                  <p>{d.question}</p>
                </div>
                <Tip focusable={false} className={`level-count${done === clauses.length ? ' full' : ''}`} text="Nombre d'exigences du chapitre auxquelles au moins un élément du système est rattaché, quel que soit son statut.">{done} / {clauses.length} exigences adressées</Tip>
              </header>
              <ul className="clauses">
                {clauses.map((c) => {
                  const st = clauseState(sys, c.id)
                  const els = sys.elements.filter((e) => e.clauses.includes(c.id))
                  const isOpen = open.has(c.id)
                  return (
                    <li
                      key={c.id}
                      className={`clause st-${st}${over === c.id ? ' over' : ''}${isOpen ? ' open' : ''}`}
                      onDragOver={(ev) => {
                        if (ev.dataTransfer.types.includes(MIME)) {
                          ev.preventDefault()
                          ev.dataTransfer.dropEffect = 'copy'
                          if (over !== c.id) setOver(c.id)
                        }
                      }}
                      onDragLeave={(ev) => {
                        if (!ev.currentTarget.contains(ev.relatedTarget as Node)) setOver(null)
                      }}
                      onDrop={(ev) => {
                        ev.preventDefault()
                        setOver(null)
                        const id = ev.dataTransfer.getData(MIME)
                        if (id) attach(id, c.id)
                      }}
                    >
                      <button className="clause-head" aria-expanded={isOpen} onClick={() => toggle(c.id)}>
                        <span className="clause-id">{c.id}</span>
                        <span className="clause-title">{c.title}</span>
                        {c.documented && <span className="badge badge-doc" data-tip={DEF.documented}>Information documentée exigée</span>}
                        {(sys.answers[c.id] ?? '').trim() && <span className="badge badge-ans" data-tip="Une réponse de l'organisme est rédigée pour cette exigence.">Réponse rédigée</span>}
                        <span className={`pill st-${st}`} data-tip={st === 'vide' ? STATUS_DEF.vide : `Statut de l'élément rattaché le plus avancé. ${STATUS_DEF[st]}`}>{CLAUSE_STATE_LABEL[st]}</span>
                        <span className="chev"><Icon name={isOpen ? 'down' : 'right'} size={14} /></span>
                      </button>
                      {(els.length > 0 || isOpen) && (
                        <div className="clause-els">
                          {els.map((e) => (
                            <button key={e.id} className={`el-chip st-${e.status}${selectedId === e.id ? ' selected' : ''}`} onClick={() => setSelectedId(e.id)}>
                              <i className="st-dot" />{e.title.trim() || 'Élément sans nom'}
                            </button>
                          ))}
                          {isOpen && (
                            <button className="el-chip add" onClick={() => setDraft({ text: '', clauses: [c.id], auto: false })}>+ Nouvel élément pour cette exigence</button>
                          )}
                        </div>
                      )}
                      {isOpen && (
                        <div className="clause-body">
                          <div>
                            <h4><Tip text={DEF.exigence}>Exigence</Tip></h4>
                            <p>{c.expect}</p>
                            <h4><Tip text={DEF.preuves}>Points de contrôle</Tip></h4>
                            <ul className="points">{c.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                          </div>
                          <div>
                            <h4><Tip text={DEF.dispositifs}>Exemples d'éléments</Tip></h4>
                            <div className="examples">
                              {examplesFor(c.id).map((x) => (
                                <button key={x.title} className="example" title={x.desc} onClick={() => {
                                  const same = els.find((e) => e.title === x.title)
                                  if (same) { setSelectedId(same.id); notify(`« ${x.title} » est déjà rattaché à cette exigence`) } else create(x.title, x.desc, [c.id])
                                }}>+ {x.title}</button>
                              ))}
                            </div>
                            <label className="field">
                              <span><Tip text={DEF.reponse}>Réponse de l'organisme</Tip></span>
                              <textarea
                                className="textarea"
                                rows={3}
                                value={sys.answers[c.id] ?? ''}
                                placeholder="Synthèse de la réponse apportée à cette exigence."
                                onChange={(ev) => update((s) => ({ ...s, answers: { ...s.answers, [c.id]: ev.target.value } }))}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
        <p className="disclaimer">Les exigences sont reformulées à des fins de travail et ne se substituent ni au texte de l'ISO 56001:2024 ni à un audit. Le suivi est déclaratif et ne vaut pas constat de conformité.</p>
      </div>

      {selected && (
        <ElementSheet
          key={selected.id}
          el={selected}
          patch={(p) => patch(selected.id, p)}
          close={() => setSelectedId(null)}
          remove={() => {
            update((s) => ({ ...s, elements: s.elements.filter((e) => e.id !== selected.id) }))
            setSelectedId(null)
            notify('Élément supprimé')
          }}
        />
      )}

      {draft && (
        <NewElementBox
          draft={draft}
          setDraft={setDraft}
          create={(t, d, cl) => {
            create(t, d, cl)
            setDraft(null)
            setListOpen(false)
          }}
        />
      )}
    </div>
  )
}

function useTrap(ref: React.RefObject<HTMLElement>, onEscape: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onEscape()
      if (e.key !== 'Tab' || !ref.current) return
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>('input, textarea, button, select')).filter((el) => !el.hasAttribute('disabled'))
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (!ref.current.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ref, onEscape])
}

/** Saisie libre d'un nouvel élément. La première ligne devient son nom. */
function NewElementBox({ draft, setDraft, create }: { draft: Draft; setDraft: (d: Draft | null) => void; create: (title: string, desc: string, clauses: string[]) => void }) {
  const ref = useRef<HTMLFormElement>(null)
  useTrap(ref, () => setDraft(null))
  useEffect(() => () => { if (!document.querySelector('.fiche')) document.getElementById('add-element')?.focus() }, [])
  const lines = draft.text.split('\n')
  const title = lines[0].trim()
  const desc = lines.slice(1).join('\n').trim()
  const proposed = useMemo(() => (draft.auto ? suggestClauses(draft.text) : draft.clauses), [draft])
  return (
    <div className="modal-backdrop">
      <form
        ref={ref}
        className="modal newel"
        role="dialog"
        aria-modal="true"
        aria-label="Nouvel élément"
        onSubmit={(e) => {
          e.preventDefault()
          if (title) create(title, desc, proposed)
        }}
      >
        <h3>Nouvel élément du système</h3>
        <label className="field">
          <span>Saisie libre. La première ligne constitue l'intitulé de l'élément, la suite sa description.</span>
          <textarea
            className="textarea"
            rows={5}
            autoFocus
            value={draft.text}
            placeholder={'Outil de veille\nSurveille les tendances de nos métiers et alimente le comité innovation.'}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
          />
        </label>
        <div className="newel-prop" aria-live="polite">
          {proposed.length > 0 ? (
            <>
              <strong>{draft.auto ? 'Rattachement proposé' : 'Rattaché à'}</strong>
              {proposed.map((id) => {
                const c = CLAUSES.find((x) => x.id === id)!
                return <span key={id} className="art">{id} {c.title}</span>
              })}
            </>
          ) : (
            <span className="hint">{title ? 'Aucune exigence identifiée : le rattachement se fera depuis la fiche ou par glisser-déposer.' : 'Les exigences concernées seront proposées au fil de la saisie.'}</span>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={() => setDraft(null)}>Annuler</button>
          <button type="submit" className="btn primary" disabled={!title}>Créer la fiche</button>
        </div>
      </form>
    </div>
  )
}

function ElementSheet({ el, patch, close, remove }: { el: SysElement; patch: (p: Partial<SysElement>) => void; close: () => void; remove: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.modal-backdrop')) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])
  const titleRef = useRef<HTMLInputElement>(null)
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }) }, [])
  const free = CLAUSES.filter((c) => !el.clauses.includes(c.id))
  return (
    <aside className="fiche" role="complementary" aria-label="Fiche de l'élément">
      <div className="fiche-head">
        <div className="fiche-kicker">
          <span className="fiche-domain">Fiche élément</span>
          <button className="icon-btn" aria-label="Fermer la fiche" onClick={close}><Icon name="close" /></button>
        </div>
        <input ref={titleRef} className="fiche-title" aria-label="Intitulé de l'élément" value={el.title} placeholder="Élément sans nom" onChange={(e) => patch({ title: e.target.value })} />
      </div>
      <div className="fiche-body">
        <section className="fiche-section">
          <h4>Statut</h4>
          <div className="segmented four" role="radiogroup" aria-label="Statut">
            {EL_STATUSES.map((s) => (
              <button key={s} role="radio" aria-checked={el.status === s} className={`seg st-${s}${el.status === s ? ' on' : ''}`} data-tip={STATUS_DEF[s]} onClick={() => patch({ status: s })}>
                {EL_STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <p className="hint">{STATUS_DEF[el.status]}</p>
        </section>
        <section className="fiche-section">
          <h4>Description</h4>
          <textarea className="textarea" rows={4} aria-label="Description" value={el.description} placeholder="Finalité et fonctionnement de l'élément." onChange={(e) => patch({ description: e.target.value })} />
        </section>
        <section className="fiche-section">
          <h4>Maîtrise de l'élément</h4>
          {FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span><Tip text={FIELD_DEF[f.key]}>{f.label}</Tip> <em className="ref">art. {f.ref}</em></span>
              <textarea className="textarea" rows={2} value={el[f.key]} placeholder={f.hint} onChange={(e) => patch({ [f.key]: e.target.value })} />
            </label>
          ))}
        </section>
        <section className="fiche-section">
          <h4>Exigences concernées</h4>
          {el.clauses.length === 0 && <p className="hint">Aucune. Sélectionnez une exigence ci-dessous ou glissez l'élément sur une exigence.</p>}
          <ul className="attached">
            {el.clauses.map((id) => {
              const c = CLAUSES.find((x) => x.id === id)!
              return (
                <li key={id}>
                  <div className="attached-head">
                    <strong>{id} {c.title}</strong>
                    <button className="icon-btn" aria-label={`Détacher de l'article ${id}`} onClick={() => patch({ clauses: el.clauses.filter((x) => x !== id) })}><Icon name="close" size={14} /></button>
                  </div>
                  <ul className="points">{c.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                </li>
              )
            })}
          </ul>
          <select className="select wide" aria-label="Rattacher à une exigence" value="" onChange={(e) => e.target.value && patch({ clauses: [...el.clauses, e.target.value].sort(byClause) })}>
            <option value="">Rattacher à une exigence…</option>
            {free.map((c) => <option key={c.id} value={c.id}>{c.id} {c.title}</option>)}
          </select>
        </section>
        <section className="fiche-section">
          <button
            className="btn danger"
            onClick={() => {
              if (window.confirm(`Supprimer l'élément « ${el.title.trim() || 'sans nom'} » ?`)) remove()
            }}
          >
            Supprimer l'élément
          </button>
        </section>
      </div>
    </aside>
  )
}
