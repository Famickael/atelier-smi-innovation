import { useState } from 'react'
import type { SystemV3 } from '../data/model'
import { CATEGORIES, INNOVATION_AXES, newProject, PJ_FIELDS, PJ_STATUS_DEF, PJ_STATUS_LABEL, PJ_STATUSES, SRL, SRL_DEF, STAGES, type Project } from '../data/process'
import Tip from './Tip'
import Icon from './Icon'
import Dock from './Dock'
import Fenetre from './Fenetre'
import SideScroll from './SideScroll'

const MIME = 'application/x-ei-project'
interface Props {
  sys: SystemV3; update: (fn: (s: SystemV3) => SystemV3) => void; notify: (t: string) => void
  /** Consultation sans connexion : aucune création, modification ni suppression. */
  readOnly?: boolean
  loading?: boolean
}

/** Portefeuille des projets d'innovation, positionnés sur les étapes du processus. */
export default function ProjectsView({ sys, update, notify, readOnly = false, loading = false }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [cat, setCat] = useState('')
  const [status, setStatus] = useState('')
  const [over, setOver] = useState<string | null>(null)
  const selected = sys.projects.find((p) => p.id === selectedId) ?? null
  const patch = (id: string, p: Partial<Project>) => update((s) => ({ ...s, projects: s.projects.map((x) => (x.id === id ? { ...x, ...p } : x)) }))
  const add = (stage?: string) => {
    const p = newProject('', stage)
    update((s) => ({ ...s, projects: [...s.projects, p] }))
    setSelectedId(p.id)
  }
  const list = sys.projects.filter((p) => (!cat || p.category === cat) && (!status || p.status === status))
  const active = sys.projects.filter((p) => p.status === 'actif')
  const rated = active.filter((p) => p.srl > 0)

  return (
    <div className={`studio${selected ? ' with-fiche' : ''}`}>
      <SideScroll className="space">
        <h2 className="lecteur">Innovations</h2>
        <div className="pf-bar">
          <div className="pf-filters">
            <label className="field inline"><span>Catégorie</span>
              <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="">Toutes</option>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            <label className="field inline"><span>Statut</span>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Tous</option>
                {PJ_STATUSES.map((s) => <option key={s} value={s}>{PJ_STATUS_LABEL[s]}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className="board">
          {STAGES.map((st, i) => {
            const items = list.filter((p) => p.stage === st.id)
            return (
              <section
                key={st.id}
                className={`col${over === st.id ? ' over' : ''}`}
                aria-label={st.title}
                onDragOver={(e) => { if (!readOnly && e.dataTransfer.types.includes(MIME)) { e.preventDefault(); if (over !== st.id) setOver(st.id) } }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}
                onDrop={(e) => {
                  e.preventDefault()
                  setOver(null)
                  if (readOnly) return
                  const id = e.dataTransfer.getData(MIME)
                  const p = sys.projects.find((x) => x.id === id)
                  if (p && p.stage !== st.id) { patch(id, { stage: st.id }); notify(`« ${p.title.trim() || 'Projet sans intitulé'} » positionné à l'étape ${st.short}`) }
                }}
              >
                <header className="col-head">
                  <h3><span className="col-n">{i + 1}</span> <Tip text={`${st.def} (art. ${st.ref})`}>{st.short}</Tip></h3>
                  <span className="count">{items.length}</span>
                </header>
                <ul>
                  {items.map((p) => (
                    <li key={p.id}>
                      <button
                        className={`pj-card pj-${p.status}${selectedId === p.id ? ' selected' : ''}`}
                        draggable={!readOnly}
                        onDragStart={(e) => { e.dataTransfer.setData(MIME, p.id); e.dataTransfer.effectAllowed = 'move' }}
                        onDragEnd={() => setOver(null)}
                        onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
                        aria-pressed={selectedId === p.id}
                      >
                        <span className="el-card-title">{p.title.trim() || 'Projet sans intitulé'}</span>
                        <span className="el-card-meta">
                          <span className="badge badge-cat">{CATEGORIES.find((c) => c.id === p.category)?.label}</span>
                          <span className="badge badge-srl" data-tip={p.srl ? `SRL ${p.srl} : ${SRL[p.srl]}.` : 'Niveau de maturité sociétale non évalué.'}>{p.srl ? `SRL ${p.srl}` : 'SRL n. é.'}</span>
                          {p.f.intensite && <span className="badge badge-int">{p.f.intensite}</span>}
                          {p.status !== 'actif' && <span className={`pill pjs-${p.status}`} data-tip={PJ_STATUS_DEF[p.status]}>{PJ_STATUS_LABEL[p.status]}</span>}
                        </span>
                        {(p.f.echeance ?? '').trim() && <span className="pj-next">Prochaine décision : {p.f.echeance}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
                {!readOnly && <button className="el-chip add" onClick={() => add(st.id)}>+ Nouvelle fiche à cette étape</button>}
              </section>
            )
          })}
        </div>
        {sys.projects.length === 0 && <p className="empty" role="status">{loading ? 'Chargement du portefeuille…' : readOnly ? 'Aucune innovation n’est encore inscrite au portefeuille.' : 'Aucune fiche. Créez la première pour constituer le portefeuille.'}</p>}
      </SideScroll>

      <Dock label="Indicateurs du portefeuille" add={readOnly ? null : <button className="btn primary dock-add" id="add-project" onClick={() => add()}><span aria-hidden>+</span> Nouvelle innovation</button>}>
        <Tip className="stat" text="Projets au statut En cours."><Icon name="projets" size={18} /><span className="s-val">{active.length}</span><span className="s-nom">En cours</span></Tip>
        <Tip className="stat" text="Projets au statut Suspendu ou Interrompu."><Icon name="suspendu" size={18} /><span className="s-val">{sys.projects.filter((p) => p.status === 'suspendu' || p.status === 'interrompu').length}</span><span className="s-nom">Suspendus ou interrompus</span></Tip>
        <Tip className="stat" text="Projets menés à terme."><Icon name="cloture" size={18} /><span className="s-val">{sys.projects.filter((p) => p.status === 'cloture').length}</span><span className="s-nom">Clôturés</span></Tip>
        <Tip className="stat" text={`Moyenne des niveaux SRL des projets en cours évalués. ${SRL_DEF}`}><Icon name="srl" size={18} /><span className="s-val">{rated.length ? (rated.reduce((a, p) => a + p.srl, 0) / rated.length).toFixed(1).replace('.', ',') : 'n. é.'}</span><span className="s-nom">SRL moyen</span></Tip>
      </Dock>

      {selected && readOnly && <ProjectRead key={selected.id} p={selected} close={() => setSelectedId(null)} />}
      {selected && !readOnly && (
        <ProjectSheet
          key={selected.id}
          p={selected}
          patch={(x) => patch(selected.id, x)}
          close={() => setSelectedId(null)}
          remove={() => { update((s) => ({ ...s, projects: s.projects.filter((x) => x.id !== selected.id) })); setSelectedId(null); notify('Projet supprimé') }}
        />
      )}
    </div>
  )
}

/** Fiche en lecture : seules les rubriques renseignées sont affichées. */
function ProjectRead({ p, close }: { p: Project; close: () => void }) {
  const stage = STAGES.findIndex((st) => st.id === p.stage)
  const cat = CATEGORIES.find((c) => c.id === p.category)
  const axes = INNOVATION_AXES.filter((ax) => (p.f[ax.key] ?? '').trim())
  const champs = PJ_FIELDS.filter((f) => (p.f[f.key] ?? '').trim())
  return (
    <Fenetre
      readOnly
      label="Fiche innovation"
      tags={<>
        <span className={`pill pjs-${p.status}`}>{PJ_STATUS_LABEL[p.status]}</span>
        {cat && <span className="tag-art">{cat.label}</span>}
        {p.srl > 0 && <span className="tag-art">SRL {p.srl}</span>}
      </>}
      title={p.title}
      onTitle={() => undefined}
      titleLabel="Intitulé du projet"
      placeholder="Projet sans intitulé"
      meta={`Fiche innovation · étape ${stage + 1}, ${STAGES[stage]?.title ?? ''}`}
      close={close}
    >
      <section className="fiche-section">
        <h4>Positionnement</h4>
        <dl className="lecture-liste">
          <div><dt>Statut</dt><dd>{PJ_STATUS_LABEL[p.status]}. {PJ_STATUS_DEF[p.status]}</dd></div>
          <div><dt>Étape du processus</dt><dd>{stage + 1}. {STAGES[stage]?.title ?? ''}</dd></div>
          {cat && <div><dt>Catégorie</dt><dd>{cat.label}</dd></div>}
          {axes.map((ax) => <div key={ax.key}><dt>{ax.label}</dt><dd>{p.f[ax.key]}</dd></div>)}
          <div><dt><Tip more="innovation" text={SRL_DEF}>Niveau de maturité sociétale (SRL)</Tip></dt><dd>{p.srl ? `SRL ${p.srl} · ${SRL[p.srl]}` : 'Non évalué'}</dd></div>
        </dl>
      </section>
      <section className="fiche-section">
        <h4>Description de l'initiative</h4>
        {champs.length === 0
          ? <p className="hint">Aucune rubrique n’est encore renseignée.</p>
          : <dl className="lecture-liste">{champs.map((f) => <div key={f.key}><dt><Tip text={f.tip}>{f.label}</Tip></dt><dd>{p.f[f.key]}</dd></div>)}</dl>}
      </section>
    </Fenetre>
  )
}

function ProjectSheet({ p, patch, close, remove }: { p: Project; patch: (x: Partial<Project>) => void; close: () => void; remove: () => void }) {
  const stage = STAGES.findIndex((st) => st.id === p.stage)
  const cat = CATEGORIES.find((c) => c.id === p.category)
  return (
    <Fenetre
      label="Fiche innovation"
      tags={<>
        <span className={`pill pjs-${p.status}`}>{PJ_STATUS_LABEL[p.status]}</span>
        {cat && <span className="tag-art">{cat.label}</span>}
        {p.srl > 0 && <span className="tag-art">SRL {p.srl}</span>}
      </>}
      title={p.title}
      onTitle={(v) => patch({ title: v })}
      titleLabel="Intitulé du projet"
      placeholder="Intitulé du projet"
      meta={`Fiche innovation · étape ${stage + 1}, ${STAGES[stage]?.title ?? ''}`}
      close={close}
    >
        <section className="fiche-section">
          <h4>Statut</h4>
          <div className="segmented four" role="radiogroup" aria-label="Statut">
            {PJ_STATUSES.map((s) => (
              <button key={s} role="radio" aria-checked={p.status === s} className={`seg pjs-${s}${p.status === s ? ' on' : ''}`} data-tip={PJ_STATUS_DEF[s]} onClick={() => patch({ status: s })}>{PJ_STATUS_LABEL[s]}</button>
            ))}
          </div>
          <p className="hint">{PJ_STATUS_DEF[p.status]}</p>
        </section>
        <section className="fiche-section">
          <h4>Positionnement</h4>
          <label className="field">
            <span><Tip text="Étape du processus d'innovation à laquelle se situe le projet (art. 8.3.2 à 8.3.6).">Étape du processus</Tip></span>
            <select className="select wide" value={p.stage} onChange={(e) => patch({ stage: e.target.value })}>
              {STAGES.map((st, i) => <option key={st.id} value={st.id}>{i + 1}. {st.title}</option>)}
            </select>
          </label>
          <label className="field">
            <span><Tip text={`Nature principale du projet. ${CATEGORIES.map((c) => `${c.label} : ${c.def}`).join(' ')}`}>Catégorie</Tip></span>
            <select className="select wide" value={p.category} onChange={(e) => patch({ category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          {INNOVATION_AXES.map((ax) => (
            <label key={ax.key} className="field">
              <span><Tip more="innovation" text={`${ax.label} : ${ax.def.toLowerCase()} ${ax.options.map((o) => `${o.label} : ${o.def}`).join(' ')}`}>{ax.label}</Tip></span>
              <select className="select wide" value={p.f[ax.key] ?? ''} onChange={(e) => patch({ f: { ...p.f, [ax.key]: e.target.value } })}>
                <option value="">Non caractérisée</option>
                {ax.options.map((o) => <option key={o.label} value={o.label}>{o.label}</option>)}
              </select>
            </label>
          ))}
          <label className="field">
            <span><Tip more="innovation" text={SRL_DEF}>Niveau de maturité sociétale (SRL)</Tip></span>
            <select className="select wide" value={p.srl} onChange={(e) => patch({ srl: Number(e.target.value) })}>
              {SRL.map((label, n) => <option key={n} value={n}>{n ? `SRL ${n} · ${label}` : label}</option>)}
            </select>
          </label>
        </section>
        <section className="fiche-section">
          <h4>Description de l'initiative</h4>
          {PJ_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span><Tip text={f.tip}>{f.label}</Tip></span>
              <textarea className="textarea" rows={2} placeholder={f.hint} value={p.f[f.key] ?? ''} onChange={(e) => patch({ f: { ...p.f, [f.key]: e.target.value } })} />
            </label>
          ))}
        </section>
        <section className="fiche-section">
          <button className="btn danger" onClick={() => { if (window.confirm(`Supprimer le projet « ${p.title.trim() || 'sans intitulé'} » ?`)) remove() }}>Supprimer le projet</button>
        </section>
    </Fenetre>
  )
}
