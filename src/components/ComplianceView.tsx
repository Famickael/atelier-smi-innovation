import { useMemo } from 'react'
import { BLOCKS } from '../data/blocks'
import { CLAUSES, DOMAINS, FAMILY } from '../data/clauses'
import { buildGapReport, computeCoverage, COVERAGE_LABEL, coverageStats } from '../data/logic'
import type { SystemState } from '../data/types'
import { download } from '../storage'

interface Props {
  state: SystemState
  openBrick: (nodeId: string) => void
  addBrick: (defId: string) => void
}

export default function ComplianceView({ state, openBrick, addBrick }: Props) {
  const cov = useMemo(() => computeCoverage(state), [state])
  const st = coverageStats(cov)
  const pct = (n: number) => `${(n / st.total) * 100}%`

  return (
    <div className="page compliance">
      <div className="page-col wide">
        <div className="page-title-row">
          <div>
            <h1>Couverture ISO 56001:2024</h1>
            <p className="lead">
              Chaque article de la norme est relié aux briques posées sur le canvas. Le niveau affiché est celui de la brique la moins avancée.
            </p>
          </div>
          <div className="row-actions no-print">
            <button className="btn" onClick={() => download('analyse-couverture-iso56001.md', buildGapReport(state), 'text/markdown')}>
              Exporter l'analyse (Markdown)
            </button>
            <button className="btn" onClick={() => window.print()}>Imprimer</button>
          </div>
        </div>

        <div className="stats">
          <div className="stat"><b>{st.pctCartographie} %</b><span>des articles cartographiés</span></div>
          <div className="stat"><b>{st.enPlace}</b><span>en place</span></div>
          <div className="stat"><b>{st.enCours}</b><span>en cours</span></div>
          <div className="stat"><b>{st.aConcevoir}</b><span>à concevoir</span></div>
          <div className="stat warn"><b>{st.nonCouvert}</b><span>non couverts</span></div>
        </div>
        <div className="bar" role="img" aria-label={`${st.enPlace} en place, ${st.enCours} en cours, ${st.aConcevoir} à concevoir, ${st.nonCouvert} non couverts`}>
          <i className="status-en-place" style={{ width: pct(st.enPlace) }} />
          <i className="status-en-cours" style={{ width: pct(st.enCours) }} />
          <i className="status-a-concevoir" style={{ width: pct(st.aConcevoir) }} />
        </div>

        {DOMAINS.map((d) => (
          <section key={d.id} className="clause-group">
            <h2 style={{ color: d.color }}>{d.clause}. {d.title}</h2>
            <table className="clause-table">
              <thead>
                <tr><th>Article</th><th>Attendu, reformulé</th><th>Couverture</th><th>Briques</th></tr>
              </thead>
              <tbody>
                {CLAUSES.filter((c) => c.domain === d.id).map((c) => {
                  const cc = cov.find((x) => x.clauseId === c.id)!
                  const candidate = BLOCKS.find((b) => b.clauses.includes(c.id) && b.level === 'exige') ?? BLOCKS.find((b) => b.clauses.includes(c.id))
                  return (
                    <tr key={c.id}>
                      <td className="cl-id">§{c.id}</td>
                      <td>
                        <strong>{c.title}</strong>
                        <span className="cl-expect">{c.expect}</span>
                        <details className="cl-points">
                          <summary>{c.points.length} point{c.points.length > 1 ? 's' : ''} de contrôle</summary>
                          <ul>{c.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                        </details>
                        {c.documented && <span className="badge badge-doc">Information documentée</span>}
                      </td>
                      <td><span className={`pill cov-${cc.coverage}`}>{COVERAGE_LABEL[cc.coverage]}</span></td>
                      <td>
                        {cc.bricks.map((b) => (
                          <button key={b.nodeId} className="link-btn block" onClick={() => openBrick(b.nodeId)}>{b.title}</button>
                        ))}
                        {cc.bricks.length === 0 && candidate && (
                          <button className="btn small no-print" onClick={() => addBrick(candidate.id)}>+ {candidate.title}</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        ))}

        <section className="clause-group">
          <h2>La famille ISO 56000</h2>
          <table className="clause-table">
            <thead><tr><th>Référence</th><th>Objet</th><th>À quoi elle sert ici</th></tr></thead>
            <tbody>
              {FAMILY.map((f) => (
                <tr key={f.ref}><td className="cl-id">{f.ref}</td><td>{f.title}</td><td>{f.use}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <p className="disclaimer">
          Auto-évaluation indicative. Les intitulés et attendus sont des reformulations de travail fondées sur la structure de l'ISO 56001:2024 : ils ne remplacent ni le texte de la norme, à se procurer auprès de l'AFNOR ou de l'ISO, ni un audit. La certification est délivrée par un organisme certificateur accrédité.
        </p>
      </div>
    </div>
  )
}
