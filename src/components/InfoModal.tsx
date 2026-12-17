import { useEffect, useRef, type ReactNode } from 'react'
import { INNOVATION_AXES, SRL } from '../data/process'
import Icon from './Icon'
import { lancerVisite } from './Visite'

/** Schéma : trois niveaux emboîtés, du système à l'innovation. */
function Levels({ on }: { on: 0 | 1 | 2 }) {
  const rows = [
    ['Système de management de l’innovation', 'Niveau de l’organisme : s’applique à tous les projets'],
    ['Management de l’innovation', 'Niveau du projet : le processus qui le conduit'],
    ['Innovation', 'Niveau du résultat : le produit ou le service'],
  ]
  return (
    <svg className="schema" viewBox="0 0 640 220" role="img" aria-label="Trois niveaux emboîtés : le système couvre tous les projets, le management conduit un projet, l'innovation en est le résultat.">
      {rows.map(([t, d], i) => (
        <g key={t}>
          <rect x={10 + i * 46} y={8 + i * 62} width={620 - i * 92} height={204 - i * 62 - (2 - i) * 6} rx="12" className={`sch-box${on === i ? ' on' : ''}`} />
          <text x={26 + i * 46} y={32 + i * 62} className="sch-t">{t}</text>
          <text x={26 + i * 46} y={50 + i * 62} className="sch-d">{d}</text>
        </g>
      ))}
    </svg>
  )
}

/** Schéma : chaîne de flèches. */
function Chain({ steps, label, loop }: { steps: string[]; label: string; loop?: string }) {
  const w = 640 / steps.length
  return (
    <svg className="schema" viewBox={`0 0 640 ${loop ? 96 : 64}`} role="img" aria-label={label}>
      {steps.map((s, i) => (
        <g key={s}>
          <path d={`M${i * w + 4} 8 h${w - 22} l14 24 l-14 24 h-${w - 22} l14 -24 z`} className="sch-box" />
          <text x={i * w + w / 2 + 4} y="36" textAnchor="middle" className="sch-s">{s}</text>
        </g>
      ))}
      {loop && (
        <>
          <path d="M600 60 v14 h-560 v-12" className="sch-loop" />
          <path d="M34 66 l6 -8 l6 8 z" className="sch-arrow" />
          <text x="320" y="92" textAnchor="middle" className="sch-d">{loop}</text>
        </>
      )}
    </svg>
  )
}

/** Schéma : double diamant (diverger, converger, deux fois). */
function Diamond() {
  return (
    <svg className="schema" viewBox="0 0 640 150" role="img" aria-label="Double diamant : explorer puis définir le problème, imaginer puis livrer la solution.">
      <path d="M20 70 L170 14 L320 70 L170 126 Z" className="sch-box" />
      <path d="M320 70 L470 14 L620 70 L470 126 Z" className="sch-box on" />
      {[['Explorer', 95], ['Définir', 245], ['Imaginer', 395], ['Livrer', 545]].map(([t, x]) => <text key={t} x={x} y="75" textAnchor="middle" className="sch-s">{t}</text>)}
      <text x="170" y="146" textAnchor="middle" className="sch-d">Le bon problème</text>
      <text x="470" y="146" textAnchor="middle" className="sch-d">La bonne solution</text>
    </svg>
  )
}

const TOPICS: Record<string, { title: string; body: ReactNode }> = {
  systeme: {
    title: 'Système de management de l’innovation',
    body: (
      <>
        <p><strong>Définition.</strong> Ensemble d’éléments corrélés ou en interaction (orientations, rôles, ressources, processus, instances, outils) par lesquels un organisme établit sa politique et ses objectifs d’innovation et se donne les moyens de les atteindre.</p>
        <Levels on={0} />
        <p><strong>Périmètre.</strong> Le système se situe au niveau de l’organisme : il vaut pour <strong>tous les projets</strong> et toutes les initiatives, quels que soient leur objet et leur maturité. Il ne décrit pas un projet en particulier, mais le cadre commun dans lequel tous s’inscrivent.</p>
        <p><strong>Contenu.</strong> L’ISO 56001 l’organise en sept chapitres : contexte, leadership, planification, support, réalisation, évaluation, amélioration. Chaque chapitre porte des exigences auxquelles l’organisme répond par des éléments du système.</p>
        <Chain steps={['Planifier', 'Réaliser', 'Vérifier', 'Améliorer']} label="Cycle d'amélioration continue : planifier, réaliser, vérifier, améliorer." loop="Amélioration continue" />
        <p><strong>Dans cet espace.</strong> Les exigences figurent au centre ; les éléments que vous créez s’y rattachent. La couverture et les indicateurs se mettent à jour à chaque modification.</p>
      </>
    ),
  },
  processus: {
    title: 'Management de l’innovation',
    body: (
      <>
        <p><strong>Définition.</strong> Activités coordonnées qui orientent et maîtrisent la conduite d’une initiative d’innovation, de l’opportunité à la solution déployée.</p>
        <Levels on={1} />
        <p><strong>Périmètre.</strong> Le management de l’innovation s’applique à <strong>un projet</strong> : c’est le processus projet d’innovation, que chaque initiative parcourt en l’adaptant. Il correspond à la partie Réalisation de la norme (article 8).</p>
        <Chain steps={['Opportunités', 'Concepts', 'Validation', 'Développement', 'Déploiement']} label="Cinq étapes : opportunités, concepts, validation, développement, déploiement." loop="Retours en arrière possibles à chaque seuil décisionnel" />
        <p><strong>Principes de bonne pratique.</strong> Partir des besoins des bénéficiaires ; réduire l’incertitude avant d’investir ; avancer par itérations courtes ; décider à chaque seuil de poursuivre, de répéter ou d’interrompre ; capitaliser les enseignements, y compris en cas d’arrêt.</p>
        <p><strong>Dans cet espace.</strong> Vous définissez, pour chaque étape, la finalité, les activités, les livrables, les critères de passage, l’instance de décision et les méthodes retenues. Un processus type peut servir de point de départ.</p>
      </>
    ),
  },
  design: {
    title: 'Design et créativité dans le processus',
    body: (
      <>
        <p><strong>Le design</strong> est une démarche de conception centrée sur les personnes : comprendre les situations réelles, formuler le bon problème, imaginer plusieurs réponses, les matérialiser tôt pour les mettre à l’épreuve.</p>
        <Diamond />
        <p><strong>Deux temps, deux mouvements.</strong> Chaque temps alterne une phase divergente, qui ouvre les possibles, et une phase convergente, qui choisit. Le premier porte sur le problème, le second sur la solution.</p>
        <p><strong>La créativité</strong> est la capacité à produire des idées à la fois nouvelles et adaptées. En atelier, elle repose sur quelques règles : une question précise, un groupe pluridisciplinaire, la suspension du jugement pendant la production, puis une sélection sur critères annoncés.</p>
        <p><strong>Place dans le processus.</strong> Étapes 1 et 2 : exploration des usages, idéation, formalisation des concepts. Étape 3 : prototypage et test auprès des bénéficiaires. Étapes 4 et 5 : conception détaillée du service et de l’expérience des utilisateurs.</p>
      </>
    ),
  },
  evaluation: {
    title: 'Évaluation des projets d’innovation',
    body: (
      <>
        <p><strong>Définition.</strong> Appréciation argumentée de la valeur d’une action au regard de ses objectifs, de ses effets et des moyens engagés. La démarche est issue de l’évaluation des politiques publiques ; elle se distingue du suivi, qui constate l’avancement, et du contrôle, qui vérifie la conformité.</p>
        <Chain steps={['Ressources', 'Activités', 'Réalisations', 'Résultats', 'Impacts']} label="Logique d'intervention : ressources, activités, réalisations, résultats, impacts." />
        <p><strong>Logique d’intervention.</strong> Elle décrit comment les ressources et les activités sont censées produire des réalisations (ce qui est livré), puis des résultats (effets directs sur les bénéficiaires) et des impacts (effets plus larges, à terme). Chaque flèche est une hypothèse à vérifier.</p>
        <table className="info-table">
          <thead><tr><th>Critère</th><th>Question posée</th></tr></thead>
          <tbody>
            <tr><th>Pertinence</th><td>Le projet répond-il à un besoin réel ?</td></tr>
            <tr><th>Cohérence</th><td>S’articule-t-il avec les autres actions, internes et externes ?</td></tr>
            <tr><th>Efficacité</th><td>Les objectifs sont-ils atteints ?</td></tr>
            <tr><th>Efficience</th><td>Les résultats sont-ils à la mesure des moyens engagés ?</td></tr>
            <tr><th>Impact</th><td>Quels effets plus larges, attendus ou non ?</td></tr>
            <tr><th>Durabilité</th><td>Les effets se maintiennent-ils dans le temps ?</td></tr>
          </tbody>
        </table>
        <p><strong>Trois temps.</strong> Ex ante, avant la décision, pour estimer les effets attendus ; in itinere, pendant la mise en œuvre, pour ajuster ; ex post, après le déploiement, pour apprécier les effets réels.</p>
        <p><strong>Lien avec la norme.</strong> L’évaluation alimente la mesure (article 9.1), la revue de direction (9.3) et la capitalisation des enseignements de chaque initiative (8.2).</p>
      </>
    ),
  },
  innovation: {
    title: 'Innovation',
    body: (
      <>
        <p><strong>Définition.</strong> Entité nouvelle ou modifiée qui réalise ou redistribue de la valeur. L’entité peut être un produit, un service, un procédé, un modèle ou une méthode. Sans valeur effectivement créée pour des bénéficiaires, il s’agit d’une invention ou d’une idée, non d’une innovation.</p>
        <Levels on={2} />
        <p><strong>Périmètre.</strong> L’innovation est le <strong>résultat</strong> : le produit ou le service issu d’un projet. Cet espace recense ces résultats, en cours ou aboutis, et les caractérise.</p>
        <p><strong>Caractériser une innovation.</strong> Trois axes indépendants se combinent.</p>
        <table className="info-table">
          <thead><tr><th>Axe</th><th>Question</th><th>Modalités</th></tr></thead>
          <tbody>
            {INNOVATION_AXES.map((a) => (
              <tr key={a.key}>
                <th>{a.label}</th>
                <td>{a.def}</td>
                <td><ul>{a.options.map((o) => <li key={o.label}><strong>{o.label}.</strong> {o.def}</li>)}</ul></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p><strong>Maturité sociétale (SRL).</strong> Échelle de 1 à 9 qui apprécie le degré d’appropriation de la solution par ses parties intéressées, en complément de la maturité technologique.</p>
        <ol className="info-list">{SRL.slice(1).map((s) => <li key={s}>{s}</li>)}</ol>
      </>
    ),
  },
}

export default function InfoModal({ topic, close }: { topic: string; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const t = TOPICS[topic]
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close() }
      if (e.key === 'Tab') { e.preventDefault(); ref.current?.querySelector<HTMLElement>('button')?.focus() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => { window.removeEventListener('keydown', onKey, true); prev?.focus?.() }
  }, [close])
  if (!t) return null
  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div ref={ref} className="modal info" role="dialog" aria-modal="true" aria-labelledby="info-h">
        <header className="info-head">
          <h2 id="info-h">{t.title}</h2>
          <button className="icon-btn" aria-label="Fermer" onClick={close}><Icon name="close" /></button>
        </header>
        <div className="info-body" tabIndex={-1}>{t.body}</div>
        <p className="hint info-pied"><span>Définitions reformulées à des fins de travail ; elles ne se substituent pas aux textes de référence.</span> <button className="btn small" onClick={lancerVisite}>Revoir la visite guidée</button></p>
      </div>
    </div>
  )
}
