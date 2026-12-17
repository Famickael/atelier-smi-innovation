import { useEffect, useMemo, useRef, useState } from 'react'
import { CLAUSES, DOMAINS, PRINCIPLES } from '../data/clauses'
import {
  byClause, CLAUSE_STATE_LABEL, clauseState, coverage, EL_STATUS_LABEL, EL_STATUSES, examplesFor, FIELDS, indicators, newElement, principlesRate, suggestClauses,
  type SysElement, type SystemV3,
} from '../data/model'
import { DEF, FIELD_DEF, STATUS_DEF } from '../data/glossary'
import Icon from './Icon'
import Tip from './Tip'
import Fenetre from './Fenetre'
import SideScroll from './SideScroll'
import Dock from './Dock'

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
  const [over, setOver] = useState<string | null>(null)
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
  const create = (title: string, description: string, clauses: string[], extra: Partial<SysElement> = {}) => {
    const el = { ...newElement(title, description, clauses), ...extra }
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

  const loose = sys.elements.filter((e) => e.clauses.length === 0)
  const pr = principlesRate(sys)
  const cov = useMemo(() => coverage(sys), [sys])
  const inds = useMemo(() => indicators(sys), [sys])
  const togglePrinciple = (id: string) =>
    update((x) => ({ ...x, principles: x.principles.includes(id) ? x.principles.filter((p) => p !== id) : [...x.principles, id] }))
  const drag = (e: SysElement) => ({
    draggable: true,
    onDragStart: (ev: React.DragEvent) => {
      ev.dataTransfer.setData(MIME, e.id)
      ev.dataTransfer.setData('text/plain', e.title)
      ev.dataTransfer.effectAllowed = 'copy'
    },
    onDragEnd: () => setOver(null),
  })
  const gaugeTip = (i: (typeof inds)[number]) => `${i.plain}\n\nRéel ${i.real} %, projection ${i.projection} %.\n${DEF.reel}\n${DEF.projection}\n${DEF.indicateur}`

  return (
    <div className={`studio${selected ? ' with-fiche' : ''}`}>
      <SideScroll className="center" start="P" end="10" startTip="Début du parcours : principes, puis chapitre 4." endTip="Fin du parcours : chapitre 10, amélioration.">
        <h2 className="lecteur">Système de management de l'innovation</h2>
        <section className="chapter principes" aria-label="Principes">
          <header className="chapter-head">
            <span className="chapter-n">P</span>
            <div>
              <h3><Tip text={DEF.principes}>Principes</Tip></h3>
              <p>Les fondements d'une démarche d'innovation. Cochez ceux que votre organisme respecte.</p>
            </div>
            <Tip focusable={false} className={`level-count${pr.done === pr.total ? ' full' : ''}`} text="Nombre de principes que l'organisme confirme respecter. La confirmation est déclarative.">{pr.done} / {pr.total} principes confirmés</Tip>
          </header>
          <ul className="clauses pr-list">
            {PRINCIPLES.map((p) => (
              <li key={p.id} className="principe">
                <label>
                  <input type="checkbox" checked={sys.principles.includes(p.id)} onChange={() => togglePrinciple(p.id)} />
                  <span className="pr-box" aria-hidden="true"><Icon name="check" size={14} /></span>
                  <span className="pr-txt"><b>{p.title}</b><small>{p.desc}</small></span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        {loose.length > 0 && (
          <section className="a-rattacher" aria-label="Éléments à rattacher">
            <h3><Tip text="Éléments du système qui ne sont rattachés à aucune exigence. Ils ne comptent ni dans la couverture ni dans les indicateurs tant qu'ils ne sont pas rattachés.">Éléments à rattacher</Tip> <span className="count">{loose.length}</span></h3>
            <p className="hint">Glissez un élément sur une exigence, ou ouvrez sa fiche pour choisir les exigences concernées.</p>
            <div className="clause-els">
              {loose.map((e) => (
                <button key={e.id} className={`el-chip st-${e.status}${selectedId === e.id ? ' selected' : ''}`} {...drag(e)} onClick={() => setSelectedId(e.id)}>
                  <i className="st-dot" />{e.title.trim() || 'Élément sans nom'}
                </button>
              ))}
            </div>
          </section>
        )}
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
                            <button key={e.id} className={`el-chip st-${e.status}${selectedId === e.id ? ' selected' : ''}`} {...drag(e)} onClick={() => setSelectedId(e.id)}>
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
      </SideScroll>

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

      <Dock label="Indicateurs du système, réel et projection" add={<button className="btn primary dock-add" id="add-element" onClick={() => setDraft({ text: '', clauses: [], auto: true })}><span aria-hidden>+</span> Nouvel élément</button>}>
        <Tip className="gauge conf" text={`${DEF.couverture}\n\nPremier chiffre : réel. Second chiffre : projection.\n${DEF.reel}\n${DEF.projection}`}>
          <span className="g-label"><Icon name="couverture" size={13} /> <span className="g-nom">Couverture</span></span>
          <span className="g-val">{cov.pctDeployed} % <small>/ {cov.pctCovered} %</small></span>
          <span className="g-bar"><b style={{ width: `${cov.pctCovered}%` }} /><i style={{ width: `${cov.pctDeployed}%` }} /></span>
        </Tip>
        <Tip className="gauge ind-principes" text={`${DEF.principes}\n\n${pr.done} principes confirmés sur ${pr.total}.`}>
          <span className="g-label"><Icon name="principes" size={13} /> <span className="g-nom">Principes</span></span>
          <span className="g-val">{pr.pct} %</span>
          <span className="g-bar"><i style={{ width: `${pr.pct}%` }} /></span>
        </Tip>
        {inds.map((i) => (
          <Tip key={i.id} className={`gauge ind-${i.id}`} text={gaugeTip(i)}>
            <span className="g-label"><Icon name={i.id} size={13} /> <span className="g-nom">{i.title}</span></span>
            <span className="g-val">{i.real} % <small>/ {i.projection} %</small></span>
            <span className="g-bar"><b style={{ width: `${i.projection}%` }} /><i style={{ width: `${i.real}%` }} /></span>
          </Tip>
        ))}
        <Tip focusable={false} className="legend" text={`${DEF.reel}\n${DEF.projection}`}>
          <span><i className="lg real" /> Réel</span>
          <span><i className="lg proj" /> Projection</span>
        </Tip>
      </Dock>

      {draft && (
        <NewElementBox
          draft={draft}
          setDraft={setDraft}
          create={(t, d, cl, extra) => {
            create(t, d, cl, extra)
            setDraft(null)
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

type Extra = Partial<Pick<SysElement, 'status' | 'owner' | 'doc' | 'resources' | 'measure' | 'review'>>
const QUESTIONS: { key: 'status' | 'owner' | 'resources' | 'doc' | 'measure' | 'review'; q: string; help: string }[] = [
  { key: 'status', q: 'Où en est cet élément aujourd’hui ?', help: 'Seul un élément déployé est pris en compte dans le réel ; les autres statuts alimentent la projection.' },
  { key: 'owner', q: 'Qui en a la responsabilité, et qui décide ?', help: 'Fonction responsable, délégations, instance de décision.' },
  { key: 'resources', q: 'Sur quelles ressources repose-t-il ?', help: 'Personnes, temps, budget, connaissances, outils.' },
  { key: 'doc', q: 'Où est-il décrit, et où ses traces sont-elles conservées ?', help: 'Emplacement de la procédure et des enregistrements.' },
  { key: 'measure', q: 'À quoi constate-t-on qu’il fonctionne ?', help: 'Indicateur, critère ou constat attendu.' },
  { key: 'review', q: 'Quand, et par quelle instance, est-il réexaminé ?', help: 'Fréquence de revue, remontée en revue de direction.' },
]

/**
 * Nouvel élément : une saisie libre (la première ligne devient l'intitulé), puis des questions
 * facultatives qui remplissent la fiche. Le rattachement proposé repose sur un lexique, sans IA.
 */
function NewElementBox({ draft, setDraft, create }: { draft: Draft; setDraft: (d: Draft | null) => void; create: (title: string, desc: string, clauses: string[], extra?: Extra) => void }) {
  const ref = useRef<HTMLFormElement>(null)
  useTrap(ref, () => setDraft(null))
  useEffect(() => () => { if (!document.querySelector('.fiche')) document.getElementById('add-element')?.focus() }, [])
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string[] | null>(null)
  const [chapter, setChapter] = useState<string | null>(null)
  const [extra, setExtra] = useState<Extra>({})
  const lines = draft.text.split('\n')
  const title = lines[0].trim()
  const desc = lines.slice(1).join('\n').trim()
  const proposed = useMemo(() => (draft.auto ? suggestClauses(draft.text) : draft.clauses), [draft])
  const clauses = picked ?? proposed
  const togglePick = (id: string) => setPicked((clauses.includes(id) ? clauses.filter((x) => x !== id) : [...clauses, id]).sort(byClause))
  // sans rattachement reconnu, la première question porte sur le chapitre concerné
  const askChapter = proposed.length === 0
  const total = QUESTIONS.length + (askChapter ? 1 : 0)
  const qi = step - 1 - (askChapter ? 1 : 0)
  const question = step > 0 && qi >= 0 ? QUESTIONS[qi] : null
  const finish = () => { if (title) create(title, desc, clauses, extra) }
  const docRequired = clauses.filter((id) => CLAUSES.find((c) => c.id === id)?.documented)
  useEffect(() => { ref.current?.querySelector<HTMLElement>('.q-focus')?.focus() }, [step])

  return (
    <div className="modal-backdrop">
      <form ref={ref} className="modal newel" role="dialog" aria-modal="true" aria-label="Nouvel élément" onSubmit={(e) => { e.preventDefault(); if (!title) return; if (step < total) setStep(step + 1); else finish() }}>
        {step === 0 ? (
          <>
            <h3>Nouvel élément du système</h3>
            <label className="field">
              <span>Saisie libre. La première ligne constitue l'intitulé de l'élément, la suite sa description.</span>
              <textarea className="textarea" rows={5} autoFocus value={draft.text} placeholder={'Outil de veille\nSurveille les tendances de nos métiers et alimente le comité innovation.'} onChange={(e) => { setPicked(null); setDraft({ ...draft, text: e.target.value }) }} />
            </label>
            <div className="newel-prop" aria-live="polite">
              {clauses.length > 0 || proposed.length > 0 ? (
                <>
                  <strong data-tip="Proposition fondée sur les mots de la saisie, à ajuster. Un clic retire ou rétablit une exigence.">{draft.auto ? 'Rattachement proposé' : 'Rattaché à'}</strong>
                  {[...new Set([...proposed, ...clauses])].sort(byClause).map((id) => {
                    const c = CLAUSES.find((x) => x.id === id)!
                    return <button type="button" key={id} className={`art${clauses.includes(id) ? '' : ' off'}`} aria-pressed={clauses.includes(id)} onClick={() => togglePick(id)}>{id} {c.title}</button>
                  })}
                </>
              ) : (
                <span className="hint">{title ? 'Aucune exigence reconnue dans la saisie : la question suivante permet de situer l’élément.' : 'Les exigences concernées seront proposées au fil de la saisie.'}</span>
              )}
            </div>
            <p className="hint">Quelques questions permettent ensuite de compléter la fiche. Chacune peut être passée.</p>
            <div className="modal-actions">
              <button type="button" className="btn" onClick={() => setDraft(null)}>Annuler</button>
              <button type="button" className="btn" disabled={!title} onClick={finish}>Créer sans questions</button>
              <button type="submit" className="btn primary" disabled={!title}>Continuer</button>
            </div>
          </>
        ) : (
          <>
            <div className="q-head">
              <span className="q-el">{title}</span>
              <span className="q-count">Question {step} sur {total}</span>
            </div>
            <div className="q-bar" aria-hidden="true"><i style={{ width: `${(step / total) * 100}%` }} /></div>
            {!question ? (
              <>
                <h3>À quoi contribue-t-il avant tout ?</h3>
                <div className="q-choices">
                  {DOMAINS.map((d, i) => (
                    <button type="button" key={d.id} className={`q-choice${chapter === d.id ? ' on' : ''}${i === 0 ? ' q-focus' : ''}`} aria-pressed={chapter === d.id} onClick={() => setChapter(d.id)}>
                      <b>{d.clause}</b> {d.title}<small>{d.question}</small>
                    </button>
                  ))}
                </div>
                {chapter && (
                  <div className="newel-prop">
                    <strong>Exigences concernées</strong>
                    {CLAUSES.filter((c) => c.domain === chapter).map((c) => (
                      <button type="button" key={c.id} className={`art${clauses.includes(c.id) ? '' : ' off'}`} aria-pressed={clauses.includes(c.id)} onClick={() => togglePick(c.id)}>{c.id} {c.title}</button>
                    ))}
                  </div>
                )}
              </>
            ) : question.key === 'status' ? (
              <>
                <h3>{question.q}</h3>
                <div className="q-choices">
                  {EL_STATUSES.map((st, i) => (
                    <button type="button" key={st} className={`q-choice${(extra.status ?? 'envisage') === st ? ' on' : ''}${i === 0 ? ' q-focus' : ''}`} aria-pressed={(extra.status ?? 'envisage') === st} onClick={() => setExtra({ ...extra, status: st })}>
                      <b>{EL_STATUS_LABEL[st]}</b><small>{STATUS_DEF[st]}</small>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <label className="field">
                <h3>{question.q}</h3>
                <textarea className="textarea q-focus" rows={3} value={extra[question.key] ?? ''} placeholder={question.help} onChange={(e) => setExtra({ ...extra, [question.key]: e.target.value })} />
                {question.key === 'doc' && docRequired.length > 0 && <span className="hint">La norme exige une information documentée pour {docRequired.length > 1 ? 'les articles' : 'l’article'} {docRequired.join(', ')}.</span>}
              </label>
            )}
            <div className="modal-actions">
              <button type="button" className="btn" onClick={() => setStep(step - 1)}>Retour</button>
              <button type="button" className="btn" onClick={finish}>Créer la fiche maintenant</button>
              <button type="submit" className="btn primary">{step < total ? 'Suivant' : 'Créer la fiche'}</button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}

function ElementSheet({ el, patch, close, remove }: { el: SysElement; patch: (p: Partial<SysElement>) => void; close: () => void; remove: () => void }) {
  const free = CLAUSES.filter((c) => !el.clauses.includes(c.id))
  return (
    <Fenetre
      label="Fiche de l'élément"
      tags={<>
        <span className={`pill st-${el.status}`}>{EL_STATUS_LABEL[el.status]}</span>
        {el.clauses.length ? el.clauses.map((id) => <span key={id} className="tag-art">Art. {id}</span>) : <span className="tag-art vide">Non rattaché</span>}
      </>}
      title={el.title}
      onTitle={(v) => patch({ title: v })}
      titleLabel="Intitulé de l'élément"
      placeholder="Élément sans nom"
      meta={`Fiche élément · ${el.clauses.length} exigence${el.clauses.length > 1 ? 's' : ''} concernée${el.clauses.length > 1 ? 's' : ''}`}
      close={close}
    >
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
    </Fenetre>
  )
}
