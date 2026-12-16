import { INDICATORS } from '../data/impacts'
import { computeCoverage, computeIndicators, coverageStats } from '../data/logic'
import Icon from './Icon'
import type { SystemState } from '../data/types'

export default function IndicatorBar({ state, openDiagnostic }: { state: SystemState; openDiagnostic: () => void }) {
  const st = coverageStats(computeCoverage(state))
  const { scores } = computeIndicators(state)
  return (
    <div className="indbar" aria-label="Indicateurs du système">
      <div className="gauge conf" title="Part des articles de l'ISO 56001 portés par vos briques (hachuré), dont ceux dont toutes les briques exigées sont en run (plein). Auto-positionnement : ne vaut pas conformité.">
        <span className="g-label">Couverture ISO 56001</span>
        <span className="g-val">{st.pctEnPlace} % <small>/ {st.pctCartographie} %</small></span>
        <span className="g-bar"><b style={{ width: `${st.pctCartographie}%` }} /><i style={{ width: `${st.pctEnPlace}%` }} /></span>
      </div>
      {scores.map((sc) => {
        const ind = INDICATORS.find((i) => i.id === sc.id)!
        return (
          <div key={sc.id} className={`gauge ind-${sc.id}`} title={`${ind.plain} Réel : ${sc.real} %. Projection : ${sc.design} %.`}>
            <span className="g-label"><Icon name={ind.id} size={14} /> {ind.title}</span>
            <span className="g-val">{sc.real} % <small>/ {sc.design} %</small></span>
            <span className="g-bar"><b style={{ width: `${Math.min(sc.design, 100)}%` }} /><i style={{ width: `${Math.min(sc.real, 100)}%` }} /></span>
          </div>
        )
      })}
      <p className="ind-legend"><span><i className="lg real" /> Réel : briques en run</span><span><i className="lg proj" /> Projection : briques ajoutées</span></p>
      <button className="btn cta" onClick={openDiagnostic}>Faiblesses du système</button>
    </div>
  )
}
