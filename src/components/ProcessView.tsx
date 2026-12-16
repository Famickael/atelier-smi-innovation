import { useState } from 'react'
import type { SystemV3 } from '../data/model'
import { emptyStage, FRAME_FIELDS, STAGE_FIELDS, STAGES, type StageDef } from '../data/process'
import Tip from './Tip'

interface Props { sys: SystemV3; update: (fn: (s: SystemV3) => SystemV3) => void; openProjects: () => void }

/** Définition du processus d'innovation de l'organisme, étape par étape (ISO 56001, art. 8). */
export default function ProcessView({ sys, update, openProjects }: Props) {
  const [custom, setCustom] = useState<Record<string, string>>({})
  const get = (id: string): StageDef => sys.process[id] ?? emptyStage()
  const patch = (id: string, fn: (d: StageDef) => StageDef) => update((s) => ({ ...s, process: { ...s.process, [id]: fn(s.process[id] ?? emptyStage()) } }))
  const setField = (id: string, key: string, value: string) => patch(id, (d) => ({ ...d, f: { ...d.f, [key]: value } }))
  const toggle = (id: string, m: string) => patch(id, (d) => ({ ...d, methods: d.methods.includes(m) ? d.methods.filter((x) => x !== m) : [...d.methods, m] }))
  const filled = (d: StageDef) => STAGE_FIELDS.filter((f) => (d.f[f.key] ?? '').trim()).length

  return (
    <div className="space">
      <header className="space-head">
        <div>
          <h2>Processus d'innovation</h2>
          <p>Définissez la manière dont une opportunité devient une solution déployée. Les cinq étapes reprennent les processus génériques de la partie Réalisation de la norme ; elles s'adaptent à chaque initiative et ne sont pas nécessairement linéaires.</p>
        </div>
      </header>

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
      <p className="disclaimer">Les définitions sont reformulées à des fins de travail et ne se substituent pas au texte de l'ISO 56001:2024. Les méthodes proposées sont indicatives.</p>
    </div>
  )
}
