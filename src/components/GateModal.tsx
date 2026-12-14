import { useEffect } from 'react'
import { blockById, STATUS_LABEL } from '../data/blocks'
import { INDICATORS } from '../data/impacts'
import { buildProgress, designReview } from '../data/logic'
import type { SystemState } from '../data/types'

interface Props {
  kind: 'build' | 'run'
  state: SystemState
  onCancel: () => void
  onConfirm: () => void
  addBrick: (defId: string) => void
}

export default function GateModal({ kind, state, onCancel, onConfirm, addBrick }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const review = designReview(state)
  const bp = buildProgress(state)
  const majors = review.weaknesses.filter((w) => w.severity === 'majeure')
  const minors = review.weaknesses.filter((w) => w.severity === 'mineure')
  const notBuilt = state.nodes.filter((n) => n.data.status !== 'en-place')

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal gate" role="dialog" aria-modal="true" aria-label={kind === 'build' ? 'Revue de design' : 'Mise en service'} onClick={(e) => e.stopPropagation()}>
        {kind === 'build' ? (
          <>
            <h3>Revue de design</h3>
            <p className="hint">Avant de construire, voici ce que vaut votre design. Rien n'est bloquant : vous décidez.</p>
            <div className="gate-top">
              <div className={`gate-score ${review.conformity >= 80 ? 'good' : review.conformity >= 50 ? 'mid' : 'low'}`}>
                <b>{review.conformity} %</b>
                <span>de conformité à l'ISO 56001</span>
                <small>{review.stats.total - review.stats.nonCouvert} articles couverts sur {review.stats.total}</small>
              </div>
              <div className="gate-inds">
                <h4>Impact attendu sur les indicateurs</h4>
                {review.scores.map((sc) => {
                  const ind = INDICATORS.find((i) => i.id === sc.id)!
                  return (
                    <div key={sc.id} className={`gate-ind ind-${sc.id}`}>
                      <span className="gi-label"><span aria-hidden>{ind.icon}</span> {ind.title}</span>
                      <span className="g-bar"><i style={{ width: `${Math.min(sc.design, 100)}%` }} /></span>
                      <span className="gi-val">{sc.design} %</span>
                    </div>
                  )
                })}
                <p className="hint">
                  100 % correspond à un système qui retient toutes les briques exigées. Effort total estimé : {review.cost} points.
                  Indicateurs inspirés du jeu L'Année de l'Innovation® ; les valeurs sont des estimations d'IM Studio.
                </p>
              </div>
            </div>
            <h4>Faiblesses du design <span className="count">{review.weaknesses.length}</span></h4>
            {review.weaknesses.length === 0 && <p className="ok-line">Aucune faiblesse détectée par la base de règles.</p>}
            <ul className="weak-list">
              {[...majors, ...minors].map((w, i) => (
                <li key={i} className={`weak ${w.severity}`}>
                  <span className={`pill ${w.severity === 'majeure' ? 'cov-non-couvert' : 'cov-en-cours'}`}>{w.severity === 'majeure' ? 'Majeure' : 'Mineure'}</span>
                  <div>
                    <strong>{w.title}</strong>
                    <span>{w.text}</span>
                  </div>
                  {w.defId && !state.nodes.some((n) => n.data.defId === w.defId) && (
                    <button className="btn small" onClick={() => addBrick(w.defId!)}>Ajouter {blockById(w.defId)!.title}</button>
                  )}
                </li>
              ))}
            </ul>
            <div className="modal-actions">
              <button className="btn" onClick={onCancel}>Revenir au design</button>
              <button className="btn primary" disabled={review.blocking} onClick={onConfirm}>
                {majors.length ? 'Valider malgré les faiblesses et passer au Build' : 'Valider et passer au Build'}
              </button>
            </div>
            {review.blocking && <p className="hint">Retenez au moins une brique pour valider le design.</p>}
          </>
        ) : (
          <>
            <h3>Mise en service du système</h3>
            <p className="hint">En Run, vous suivez le fonctionnement du système, tenez ses rendez-vous et l'améliorez.</p>
            <div className="gate-top">
              <div className={`gate-score ${bp.pct >= 80 ? 'good' : bp.pct >= 50 ? 'mid' : 'low'}`}>
                <b>{bp.pct} %</b>
                <span>du système construit</span>
                <small>{bp.enPlace} briques en place sur {bp.bricks} · {bp.toolsDone} outils faits sur {bp.tools}</small>
              </div>
              <div className="gate-inds">
                <h4>Conformité réelle</h4>
                <p className="big-line">{review.stats.pctEnPlace} % des articles de la norme reposent sur des briques en place.</p>
                {bp.noOwner > 0 && <p className="hint">{bp.noOwner} brique{bp.noOwner > 1 ? 's' : ''} sans responsable.</p>}
              </div>
            </div>
            <h4>Briques pas encore en place <span className="count">{notBuilt.length}</span></h4>
            {notBuilt.length === 0 && <p className="ok-line">Tout le design est construit.</p>}
            <ul className="weak-list compact">
              {notBuilt.map((n) => (
                <li key={n.id} className="weak">
                  <span className={`pill cov-${n.data.status}`}>{STATUS_LABEL[n.data.status]}</span>
                  <div><strong>{n.data.title.trim() || 'Brique sans titre'}</strong></div>
                </li>
              ))}
            </ul>
            <div className="modal-actions">
              <button className="btn" onClick={onCancel}>Rester en Build</button>
              <button className="btn primary" disabled={bp.bricks === 0} onClick={onConfirm}>
                {notBuilt.length ? 'Mettre en service avec ces réserves' : 'Mettre en service'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
