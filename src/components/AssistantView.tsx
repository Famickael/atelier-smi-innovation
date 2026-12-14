import { useMemo } from 'react'
import { buildPrompt, computeSuggestions, type Suggestion, type SuggestionAction } from '../data/logic'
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

export default function AssistantView({ state, runAction, showPrompt }: Props) {
  const suggestions = useMemo(() => computeSuggestions(state), [state])

  return (
    <div className="page assistant">
      <div className="page-col">
        <h1>Assistant</h1>
        <p className="lead">
          {suggestions.length
            ? `${suggestions.length} suggestions à partir de l'état de votre canvas.`
            : 'Aucune suggestion : votre système est complet au regard de la base de règles.'}
        </p>
        {GROUPS.map((g) => {
          const items = suggestions.filter((s) => s.kind === g.kind)
          if (!items.length) return null
          return (
            <section key={g.kind} className={`sugg-group kind-${g.kind}`}>
              <h2>{g.title} <span className="count">{items.length}</span></h2>
              <p className="hint">{g.intro}</p>
              <ul>
                {items.map((s) => (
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
          <p>Ces boutons préparent un texte décrivant votre système, à coller dans une conversation.</p>
          <div className="stack">
            <button className="btn" disabled={!state.nodes.length} onClick={() => showPrompt(buildPrompt(state, 'challenge'))}>
              Faire challenger mon système
            </button>
            <button className="btn" disabled={!state.nodes.length} onClick={() => showPrompt(buildPrompt(state, 'pitch'))}>
              Préparer un argumentaire pour la direction
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
