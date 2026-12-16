import { useState } from 'react'
import type { SystemV3 } from '../data/model'
import { emptyStage, EVAL_FIELDS, FRAME_FIELDS, STAGE_FIELDS, STAGES, TEMPLATE, type StageDef } from '../data/process'
import SideScroll from './SideScroll'
import Tip, { MoreLink } from './Tip'

interface Props { sys: SystemV3; update: (fn: (s: SystemV3) => SystemV3) => void; openProjects: () => void; notify: (t: string) => void }

/** Définition du processus d'innovation de l'organisme, étape par étape (ISO 56001, art. 8). */
export default function ProcessView({ sys, update, openProjects, notify }: Props) {
  const [custom, setCustom] = useState<Record<string, string>>({})
  const get = (id: string): StageDef => sys.process[id] ?? emptyStage()
  const patch = (id: string, fn: (d: StageDef) => StageDef) => update((s) => ({ ...s, process: { ...s.process, [id]: fn(s.process[id] ?? emptyStage()) } }))
  const setField = (id: string, key: string, value: string) => patch(id, (d) => ({ ...d, f: { ...d.f, [key]: value } }))
  const toggle = (id: string, m: string) => patch(id, (d) => ({ ...d, methods: d.methods.includes(m) ? d.methods.filter((x) => x !== m) : [...d.methods, m] }))
  /** Verse le processus type dans les rubriques encore vides, sans rien écraser. */
  const applyTemplate = () => {
    update((s) => {
      const process = { ...s.process }
      for (const [id, tpl] of Object.entries(TEMPLATE)) {
        const cur = process[id] ?? emptyStage()
        const f = { ...cur.f }
        for (const [k, v] of Object.entries(tpl.f)) if (!(f[k] ?? '').trim()) f[k] = v
        process[id] = { f, methods: cur.methods.length ? cur.methods : tpl.methods }
      }
      return { ...s, process }
    })
    notify('Processus type appliqué aux rubriques vides. Chaque contenu reste modifiable.')
  }
  const filled = (d: StageDef) => STAGE_FIELDS.filter((f) => (d.f[f.key] ?? '').trim()).length

  return (
    <SideScroll className="space">
      <header className="space-head">
        <div>
          <h2>Processus projet d'innovation</h2>
          <p>Le processus que suit chaque projet, de l'opportunité à la solution déployée. Les cinq étapes reprennent les processus génériques de la partie Réalisation de la norme ; elles s'adaptent à chaque initiative et ne sont pas nécessairement linéaires. <MoreLink topic="processus" /></p>
        </div>
        <button className="btn" data-tip="Renseigne les rubriques encore vides avec un processus type fondé sur les bonnes pratiques : centré sur les bénéficiaires, itératif, à seuils décisionnels. Vos saisies ne sont pas modifiées." onClick={applyTemplate}>Appliquer le processus type</button>
      </header>

      <aside className="note">
        <strong>Design et créativité.</strong> Le processus type mobilise la conception centrée sur les personnes et les techniques de créativité aux étapes 1 à 3 : explorer et définir le problème, puis imaginer et éprouver les solutions. <MoreLink topic="design" label="Plus d'information" />
      </aside>

      <section className="frame" aria-label="Cadre du processus">
        <h3><Tip text="Règles communes à toutes les initiatives : planification et maîtrise opérationnelles (art. 8.1) et principes généraux du processus (art. 8.3.1).">Cadre du processus</Tip> <em className="ref">art. 8.1 et 8.3.1</em></h3>
        <div className="frame-fields">
          {FRAME_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span><Tip text={f.tip}>{f.label}</Tip></span>
              <textarea className="textarea" rows={2} placeholder={f.hint} value={get('cadre').f[f.key] ?? ''} onChange={(e) => setField('cadre', f.key, e.target.value)} />
            </label>
          ))}
        </div>
      </section>

      <ol className="stages">
        {STAGES.map((st, i) => {
          const d = get(st.id)
          const n = sys.projects.filter((p) => p.stage === st.id && p.status === 'actif').length
          const extra = d.methods.filter((m) => !st.methods.some((x) => x.title === m))
          return (
            <li key={st.id} className="stage">
              <header className="stage-head">
                <span className="chapter-n">{i + 1}</span>
                <div>
                  <h3><Tip text={st.def}>{st.title}</Tip></h3>
                  <p className="ref">art. {st.ref}</p>
                </div>
              </header>
              <p className="stage-meta">
                <Tip focusable={false} className={`level-count${filled(d) === STAGE_FIELDS.length ? ' full' : ''}`} text="Nombre de rubriques renseignées pour cette étape.">{filled(d)} / {STAGE_FIELDS.length} rubriques</Tip>
                <button className="link-btn" onClick={openProjects} data-tip="Projets en cours positionnés à cette étape dans le portefeuille.">{n} projet{n > 1 ? 's' : ''} en cours</button>
              </p>
              {STAGE_FIELDS.map((f) => (
                <label key={f.key} className="field">
                  <span><Tip text={f.key === 'criteres' ? `${f.tip} Question type : ${st.gate}` : f.tip}>{f.label}</Tip></span>
                  <textarea className="textarea" rows={f.key === 'activites' ? 3 : 2} placeholder={f.key === 'criteres' ? st.gate : f.hint} value={d.f[f.key] ?? ''} onChange={(e) => setField(st.id, f.key, e.target.value)} />
                </label>
              ))}
              <div className="field">
                <span><Tip text="Méthodes et outils retenus par l'organisme pour conduire l'étape. La liste proposée est indicative : la norme n'impose aucune méthode.">Méthodes et outils</Tip></span>
                <div className="methods">
                  {st.methods.map((m) => (
                    <button key={m.title} className={`method${d.methods.includes(m.title) ? ' on' : ''}`} aria-pressed={d.methods.includes(m.title)} data-tip={m.def} onClick={() => toggle(st.id, m.title)}>{m.title}</button>
                  ))}
                  {extra.map((m) => (
                    <button key={m} className="method on" aria-pressed data-tip="Méthode ajoutée par l'organisme. Un clic la retire." onClick={() => toggle(st.id, m)}>{m}</button>
                  ))}
                </div>
                <form
                  className="add-row"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const v = (custom[st.id] ?? '').trim()
                    if (v && !d.methods.includes(v)) toggle(st.id, v)
                    setCustom((c) => ({ ...c, [st.id]: '' }))
                  }}
                >
                  <input className="input" aria-label={`Ajouter une méthode à l'étape ${st.title}`} placeholder="Autre méthode ou outil" value={custom[st.id] ?? ''} onChange={(e) => setCustom((c) => ({ ...c, [st.id]: e.target.value }))} />
                  <button className="btn small" type="submit">Ajouter</button>
                </form>
              </div>
            </li>
          )
        })}
      </ol>
      <section className="frame" aria-label="Évaluation">
        <h3><Tip more="evaluation" text="Appréciation argumentée de la valeur d'un projet au regard de ses objectifs, de ses effets et des moyens engagés. Démarche issue de l'évaluation des politiques publiques.">Évaluation</Tip> <em className="ref">art. 8.2, 9.1 et 9.3</em></h3>
        <p className="hint">Dispositif d'évaluation applicable aux projets : ce que l'on cherche à savoir, selon quels critères, à quels moments et pour quelles décisions. <MoreLink topic="evaluation" label="Plus d'information" /></p>
        <div className="frame-fields">
          {EVAL_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span><Tip text={f.tip}>{f.label}</Tip></span>
              <textarea className="textarea" rows={3} placeholder={f.hint} value={get('evaluation').f[f.key] ?? ''} onChange={(e) => setField('evaluation', f.key, e.target.value)} />
            </label>
          ))}
        </div>
      </section>
      <p className="disclaimer">Les définitions sont reformulées à des fins de travail et ne se substituent pas au texte de l'ISO 56001:2024. Les méthodes proposées sont indicatives.</p>
    </SideScroll>
  )
}
