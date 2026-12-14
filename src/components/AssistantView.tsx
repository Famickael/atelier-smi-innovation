import { useMemo, useState } from 'react'
import { STATUS_LABEL } from '../data/blocks'
import {
  buildPrompt, computeSuggestions, deploymentProgress, type Suggestion, type SuggestionAction,
} from '../data/logic'
import type { SystemState } from '../data/types'

interface Props {
  state: SystemState
  runAction: (a: SuggestionAction) => void
  showPrompt: (text: string) => void
}

const GROUPS: { kind: Suggestion['kind']; title: string; intro: string }[] = [
  { kind: 'fondation', title: 'Prochaine étape conseillée', intro: 'Le socle se construit du sens vers la preuve.' },
  { kind: 'coherence', title: 'Cohérence du système', intro: 'Des briques posées qui en appellent d’autres.' },
  { kind: 'outil', title: 'Outils à créer', intro: 'Un premier outil concret pour chaque brique encore vide.' },
  { kind: 'manque', title: 'Briques exigées par l’ISO 56001 encore absentes', intro: 'À poser pour couvrir tous les articles.' },
  { kind: 'finition', title: 'Fiches à compléter', intro: 'Briques sans note ni responsable.' },
]
const PREVIEW = 4

export default function AssistantView({ state, runAction, showPrompt }: Props) {
  const suggestions = useMemo(() => computeSuggestions(state), [state])
  const steps = useMemo(() => deploymentProgress(state), [state])
  const [open, setOpen] = useState<Set<string>>(new Set())
  const empty = state.nodes.length === 0
  const currentStep = steps.find((s) => !s.done)?.id

  return (
    <div className="page assistant">
      <div className="page-col">
        <h1>Assistant</h1>
        {empty ? (
          <p className="lead">
            Votre système est vide. Commencez par un modèle (menu Fichier), ou retenez la première brique conseillée ci-dessous.
          </p>
        ) : (
          <p className="lead">
            {suggestions.length
              ? `${suggestions.length} suggestions tirées de l'état de votre système, classées par priorité.`
              : 'Aucune suggestion : votre système est complet au regard de la base de règles.'}
          </p>
        )}

        <section className="sugg-group parcours">
          <h2>Parcours de déploiement</h2>
          <p className="hint">Six étapes pour passer de l'intention à un système qui tourne. Une étape est terminée quand ses briques exigées sont en place.</p>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.id} className={s.done ? 'step done' : s.id === currentStep ? 'step current' : 'step'}>
                <details open={s.id === currentStep}>
                  <summary>
                    <span className="step-n">{s.done ? '✓' : i + 1}</span>
                    <span className="step-t">{s.title}</span>
                    <span className="step-p">{s.posed}/{s.items.length} briques posées</span>
                  </summary>
                  <p>{s.goal}</p>
                  <ul className="step-bricks">
                    {s.items.map((it) =>
                      it.nodeId ? (
                        <li key={it.defId}>
                          <button className="link-btn" onClick={() => runAction({ type: 'open', nodeId: it.nodeId! })}>{it.title}</button>
                          <span className={`pill cov-${it.status}`}>{STATUS_LABEL[it.status!]}</span>
                        </li>
                      ) : (
                        <li key={it.defId}>
                          <span className="muted">{it.title}{it.level !== 'exige' ? ' (non exigée)' : ''}</span>
                          <button className="btn small" onClick={() => runAction({ type: 'add-brick', defId: it.defId })}>Ajouter</button>
                        </li>
                      ),
                    )}
                  </ul>
                  <p className="hint">Méthodes utiles : {s.methods.join(', ')}.</p>
                </details>
              </li>
            ))}
          </ol>
        </section>

        {GROUPS.map((g) => {
          const items = suggestions.filter((s) => s.kind === g.kind)
          if (!items.length) return null
          const all = open.has(g.kind)
          const shown = all ? items : items.slice(0, PREVIEW)
          return (
            <section key={g.kind} className={`sugg-group kind-${g.kind}`}>
              <h2>{g.title} <span className="count">{items.length}</span></h2>
              <p className="hint">{g.intro}</p>
              <ul>
                {shown.map((s) => (
                  <li key={s.id} className="sugg">
                    <div>
                      <strong>{s.title}</strong>
                      <span>{s.text}</span>
                    </div>
                    {s.action && (
                      <button className="btn small" onClick={() => runAction(s.action!)}>
                        {s.actionLabel}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {items.length > PREVIEW && (
                <button
                  className="link-btn more"
                  onClick={() =>
                    setOpen((o) => {
                      const n = new Set(o)
                      if (all) n.delete(g.kind)
                      else n.add(g.kind)
                      return n
                    })
                  }
                >
                  {all ? 'Réduire' : `Afficher les ${items.length - PREVIEW} autres`}
                </button>
              )}
            </section>
          )
        })}
      </div>
      <aside className="page-side">
        <div className="card">
          <h3>Comment fonctionne l'assistant</h3>
          <p>
            Il applique une base de règles embarquée, construite à partir de la famille ISO 56000 : ordre de construction du socle, cohérence entre briques, outils types par brique.
          </p>
          <p>
            Il ne lit pas vos notes, ne juge pas vos choix et n'envoie rien sur Internet. Aucune clé ni API.
          </p>
        </div>
        <div className="card">
          <h3>Aller plus loin avec Claude</h3>
          <p>
            Ces boutons préparent un texte décrivant votre système, à coller dans une conversation.
            {empty && ' Ils s’activent dès qu’une brique est posée.'}
          </p>
          <div className="stack">
            <button className="btn" disabled={empty} onClick={() => showPrompt(buildPrompt(state, 'challenge'))}>
              Faire relire mon système d'un œil critique
            </button>
            <button className="btn" disabled={empty} onClick={() => showPrompt(buildPrompt(state, 'pitch'))}>
              Préparer un argumentaire pour la direction
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
