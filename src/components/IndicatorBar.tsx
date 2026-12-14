import { INDICATORS } from '../data/impacts'
import { computeCoverage, computeIndicators, coverageStats } from '../data/logic'
import type { SystemState } from '../data/types'

export default function IndicatorBar({ state, openDiagnostic }: { state: SystemState; openDiagnostic: () => void }) {
  const st = coverageStats(computeCoverage(state))
  const { scores } = computeIndicators(state)
  return (
    <div className="indbar" aria-label="Indicateurs du système">
      <div className="gauge conf" title="Articles de l'ISO 56001 couverts par vos briques (grisé), dont ceux dont les briques sont en run (couleur)">
        <span className="g-label">Conformité ISO 56001</span>
        <span className="g-val">{st.pctEnPlace} % <small>/ {st.pctCartographie} %</small></span>
        <span className="g-bar"><b style={{ width: `${st.pctCartographie}%` }} /><i style={{ width: `${st.pctEnPlace}%` }} /></span>
      </div>
      {scores.map((sc) => {
        const ind = INDICATORS.find((i) => i.id === sc.id)!
        return (
          <div key={sc.id} className={`gauge ind-${sc.id}`} title={`${ind.plain} Réel : ${sc.real} %. Projection : ${sc.design} %.`}>
            <span className="g-label"><span aria-hidden>{ind.icon}</span> {ind.title}</span>
            <span className="g-val">{sc.real} % <small>/ {sc.design} %</small></span>
            <span className="g-bar"><b style={{ width: `${Math.min(sc.design, 100)}%` }} /><i style={{ width: `${Math.min(sc.real, 100)}%` }} /></span>
          </div>
        )
      })}
      <p className="ind-legend"><i className="lg real" /> Réel (briques en run) <i className="lg proj" /> Projection (briques ajoutées)</p>
      <button className="btn cta" onClick={openDiagnostic}>Faiblesses du système</button>
    </div>
  )
}
