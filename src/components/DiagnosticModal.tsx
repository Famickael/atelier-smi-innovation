import { useEffect, useState } from 'react'
import { blockById } from '../data/blocks'
import { INDICATORS } from '../data/impacts'
import { designReview } from '../data/logic'
import Icon from './Icon'
import type { SystemState } from '../data/types'

export default function DiagnosticModal({ state, onClose, addBrick }: { state: SystemState; onClose: () => void; addBrick: (defId: string) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const review = designReview(state)
  const [all, setAll] = useState(false)
  const shown = all ? review.weaknesses : review.weaknesses.slice(0, 6)
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal gate" role="dialog" aria-modal="true" aria-label="Faiblesses du système" onClick={(e) => e.stopPropagation()}>
        <h3>Faiblesses du système</h3>
        <div className="gate-top">
          <div className={`gate-score ${review.conformity >= 80 ? 'good' : review.conformity >= 50 ? 'mid' : 'low'}`}>
            <b>{review.conformity} %</b>
            <span>des articles de l'ISO 56001 ont une brique prévue</span>
            <small>{review.stats.total - review.stats.nonCouvert} articles couverts sur {review.stats.total}, dont {review.stats.enPlace} en run</small>
          </div>
          <div className="gate-inds">
            <h4>Indicateurs : réel et projection</h4>
            {review.scores.map((sc) => {
              const ind = INDICATORS.find((i) => i.id === sc.id)!
              return (
                <div key={sc.id} className={`gate-ind ind-${sc.id}`}>
                  <span className="gi-label"><Icon name={ind.id} /> {ind.title}</span>
                  <span className="g-bar"><b style={{ width: `${Math.min(sc.design, 100)}%` }} /><i style={{ width: `${Math.min(sc.real, 100)}%` }} /></span>
                  <span className="gi-val">{sc.real} % <small>/ {sc.design} %</small></span>
                </div>
              )
            })}
            <p className="hint">
              100 % correspond à un système qui retient toutes les briques exigées par la norme. Indicateurs inspirés du jeu L'Année de l'Innovation® ; les valeurs sont des estimations d'IM Studio.
            </p>
          </div>
        </div>
        <h4>Points faibles <span className="count">{review.weaknesses.length}</span></h4>
        {review.weaknesses.length === 0 && <p className="ok-line">Aucune faiblesse détectée par la base de règles.</p>}
        <ul className="weak-list">
          {shown.map((w, i) => (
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
        {review.weaknesses.length > shown.length && (
          <button className="link-btn" onClick={() => setAll(true)}>Afficher les {review.weaknesses.length - shown.length} autres points</button>
        )}
        <p className="hint">Auto-positionnement déclaratif : il ne vaut ni conformité ni audit. La conformité suppose que toutes les exigences soient satisfaites, preuves à l'appui.</p>
        <div className="modal-actions">
          <button className="btn primary" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  )
}
