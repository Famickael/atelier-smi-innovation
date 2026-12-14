import { INDICATORS } from '../data/impacts'
import { buildProgress, computeCoverage, computeIndicators, coverageStats, PHASE_LABEL, PHASE_PLAIN } from '../data/logic'
import type { Phase, SystemState } from '../data/types'

const ORDER: Phase[] = ['design', 'build', 'run']

export default function PhaseBar({ state, requestPhase }: { state: SystemState; requestPhase: (p: Phase) => void }) {
  const cur = ORDER.indexOf(state.phase)
  const st = coverageStats(computeCoverage(state))
  const { scores } = computeIndicators(state)
  const bp = buildProgress(state)
  const real = state.phase !== 'design'

  return (
    <div className="phasebar">
      <ol className="phases" aria-label="Phase du système">
        {ORDER.map((p, i) => (
          <li key={p} className={i < cur ? 'phase done' : i === cur ? 'phase current' : 'phase'}>
            <button onClick={() => requestPhase(p)} aria-current={i === cur ? 'step' : undefined} title={PHASE_PLAIN[p]}>
              <span className="phase-n">{i < cur ? '✓' : i + 1}</span>
              <span className="phase-t">{PHASE_LABEL[p]}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="phase-plain">{PHASE_PLAIN[state.phase]}</p>
      <div className="gauges">
        <div className="gauge conf" title={real ? 'Articles de la norme dont les briques sont en place' : 'Articles de la norme couverts par le design'}>
          <span className="g-label">Conformité {real ? 'réelle' : 'du design'}</span>
          <span className="g-val">{real ? st.pctEnPlace : st.pctCartographie} %</span>
          <span className="g-bar"><i style={{ width: `${real ? st.pctEnPlace : st.pctCartographie}%` }} /></span>
        </div>
        {real && (
          <div className="gauge" title="Briques en place sur briques retenues">
            <span className="g-label">Construction</span>
            <span className="g-val">{bp.pct} %</span>
            <span className="g-bar"><i style={{ width: `${bp.pct}%` }} /></span>
          </div>
        )}
        {scores.map((sc) => {
          const ind = INDICATORS.find((i) => i.id === sc.id)!
          const v = real ? sc.real : sc.design
          return (
            <div key={sc.id} className={`gauge ind-${sc.id}`} title={`${ind.plain} ${real ? 'Réalisé' : 'Potentiel du design'} : ${v} % de la référence.`}>
              <span className="g-label"><span aria-hidden>{ind.icon}</span> {ind.title}</span>
              <span className="g-val">{v} %</span>
              <span className="g-bar">
                {real && <b style={{ width: `${Math.min(sc.design, 100)}%` }} />}
                <i style={{ width: `${Math.min(v, 100)}%` }} />
              </span>
            </div>
          )
        })}
      </div>
      {state.phase === 'design' && (
        <button className="btn primary cta" onClick={() => requestPhase('build')}>Valider le design</button>
      )}
      {state.phase === 'build' && (
        <button className="btn primary cta" onClick={() => requestPhase('run')}>Mettre en service</button>
      )}
    </div>
  )
}
