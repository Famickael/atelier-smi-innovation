import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icon from './Icon'

export type EspaceVisite = 'systeme' | 'processus' | 'projets'
/** `membre` : étape réservée aux personnes connectées. `visiteur` : texte montré sans connexion. */
export interface Etape { espace?: EspaceVisite; cible?: string; titre: string; texte: string; membre?: boolean; visiteur?: string }

const CLE = 'ei-studio:visite-2'
export const visiteVue = () => { try { return localStorage.getItem(CLE) === '1' } catch { return true } }
export const noterVisite = () => { try { localStorage.setItem(CLE, '1') } catch { /* stockage indisponible */ } }
export const lancerVisite = () => window.dispatchEvent(new Event('ei-visite'))

/** La visite présente l'outil et la thématique : ce qu'est une démarche d'innovation et ce que l'on en attend. */
export const LISTE: Etape[] = [
  { titre: 'Bienvenue dans Studio', texte: 'Studio sert à concevoir et à piloter une démarche d’innovation, c’est-à-dire un système de management de l’innovation au sens de l’ISO 56001. Une telle démarche organise la manière dont un organisme repère des opportunités, les transforme en solutions et en tire de la valeur, de façon répétable plutôt qu’au coup par coup.' },
  { cible: '.spaces', titre: 'Trois niveaux de lecture', texte: 'Système : le cadre de l’organisme, commun à tous les projets. Management : le processus que suit chaque projet, de l’opportunité au déploiement. Innovation : les produits et services qui en résultent. Le « ? » ouvre la définition détaillée de l’espace affiché.', visiteur: 'Système : le cadre de l’organisme, commun à tous les projets. Management : le processus que suit chaque projet, de l’opportunité au déploiement. Innovation : les produits et services qui en résultent, ouverts à tous. Les espaces marqués d’un cadenas demandent une connexion.' },
  { membre: true, cible: '.legende', titre: 'Les indicateurs d’une démarche d’innovation', texte: 'Ils traduisent ce que l’on attend d’une démarche d’innovation : davantage d’idées, de la vitesse, de la valeur créée et de la résilience. S’y ajoutent la couverture des exigences de la norme, le respect des principes et le nombre de projets en cours. Ils restent visibles sur les trois espaces ; l’explication apparaît au survol.' },
  { espace: 'systeme', cible: '.principes', titre: 'Les principes', texte: 'Huit principes fondent le management de l’innovation. Ce ne sont pas des exigences : cochez ceux que votre organisme respecte.' },
  { espace: 'systeme', cible: '.chapter:not(.principes)', titre: 'Les chapitres et leurs exigences', texte: 'Les chapitres 4 à 10 suivent la structure de la norme : contexte, leadership, planification, support, réalisation, évaluation, amélioration. Ouvrez une exigence pour lire ce qui est attendu, puis rattachez-y les éléments de votre système : une instance, un processus, un outil, un document.' },
  { espace: 'systeme', cible: '.dock', titre: 'Réel et projection', texte: 'La barre du bas détaille chaque indicateur. Le réel ne compte que les éléments déployés ; la projection montre le niveau atteint si tout ce qui est rattaché était déployé. « Nouvel élément » ajoute une composante à votre système.' },
  { espace: 'processus', cible: '.space-head.avec-note', titre: 'Le processus projet', texte: 'Cet espace décrit le chemin que suit chaque projet, en cinq étapes, avec son cadre et son évaluation. « Appliquer le processus type » renseigne les rubriques vides à partir de bonnes pratiques, que vous adaptez ensuite.' },
  { espace: 'projets', cible: '.board', titre: 'Le portefeuille', texte: 'Chaque innovation est une fiche placée à son étape ; déplacez-la quand le projet avance. La fiche précise sa nature, son objet, son intensité et sa maturité sociétale (SRL).', visiteur: 'Chaque innovation est une fiche placée à son étape. Ouvrez une fiche pour lire sa nature, son objet, son intensité et sa maturité sociétale (SRL). Le portefeuille est consultable par tous ; sa mise à jour est réservée aux personnes connectées.' },
  { espace: 'projets', cible: '.dock', titre: 'Les indicateurs du portefeuille', texte: 'Projets en cours, suspendus ou clôturés, et maturité moyenne. « Nouvelle innovation » crée une fiche.', visiteur: 'Projets en cours, suspendus ou clôturés, et maturité moyenne. La visite se relance à tout moment depuis la fenêtre ouverte par le « ? ».' },
  { membre: true, cible: '.session', titre: 'Enregistrement automatique', texte: 'Chaque modification est enregistrée sans action de votre part. La visite se relance à tout moment depuis la fenêtre ouverte par le « ? ».' },
]

/** Proposition de visite : carte marine, une seule croix qui veut dire « ne plus proposer ». */
export function OffreVisite({ commencer, fermer }: { commencer: () => void; fermer: () => void }) {
  return (
    <aside className="visite-offre" aria-label="Visite guidée">
      <button className="visite-fermer" aria-label="Ne plus proposer la visite" onClick={fermer}><Icon name="close" size={16} /></button>
      <p className="visite-offre-titre">Première visite ?</p>
      <p>Deux minutes pour comprendre Studio et ce qu’est une démarche d’innovation.</p>
      <div className="visite-actions"><button className="btn primary" onClick={commencer}>Commencer la visite</button></div>
    </aside>
  )
}

interface Boite { x: number; y: number; w: number; h: number }

export default function Visite({ aller, fermer, visiteur = false }: { aller: (e: EspaceVisite) => void; fermer: () => void; visiteur?: boolean }) {
  // Sans connexion, la visite se limite à ce qui est ouvert : l'accueil, les onglets et le portefeuille.
  const [ETAPES] = useState(() => (visiteur ? LISTE.filter((e) => !e.membre && (!e.espace || e.espace === 'projets')).map((e) => ({ ...e, texte: e.visiteur ?? e.texte })) : LISTE))
  const [n, setN] = useState(0)
  const [cadre, setCadre] = useState<Boite | null>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const bulle = useRef<HTMLDivElement>(null)
  const etape = ETAPES[n]
  const dernier = n === ETAPES.length - 1

  const mesurer = useCallback(() => {
    const el = etape.cible ? document.querySelector<HTMLElement>(etape.cible) : null
    if (!el) return setCadre(null)
    const r = el.getBoundingClientRect()
    const m = 6
    const x = Math.max(4, r.left - m)
    const y = Math.max(4, r.top - m)
    const w = Math.min(window.innerWidth - 4, r.right + m) - x
    const h = Math.min(window.innerHeight - 4, r.bottom + m) - y
    setCadre(w > 0 && h > 0 ? { x, y, w, h } : null)
  }, [etape])

  // À chaque étape : afficher le bon espace, amener la cible à l'écran, puis la mesurer.
  useEffect(() => {
    if (etape.espace) aller(etape.espace)
    let t2 = 0
    const t1 = window.setTimeout(() => {
      const el = etape.cible ? document.querySelector<HTMLElement>(etape.cible) : null
      el?.scrollIntoView({ block: 'center', inline: 'nearest' })
      mesurer()
      t2 = window.setTimeout(mesurer, 260)
    }, 40)
    window.addEventListener('resize', mesurer)
    window.addEventListener('scroll', mesurer, true)
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', mesurer); window.removeEventListener('scroll', mesurer, true) }
  }, [etape, aller, mesurer])

  // La bulle se place sous la cible, sinon au-dessus, sinon au centre de l'écran.
  useLayoutEffect(() => {
    const b = bulle.current
    if (!b) return
    const bw = b.offsetWidth
    const bh = b.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (!cadre) return setPos({ left: Math.max(12, (vw - bw) / 2), top: Math.max(12, (vh - bh) / 2) })
    const left = Math.min(Math.max(12, cadre.x + cadre.w / 2 - bw / 2), vw - bw - 12)
    let top = cadre.y + cadre.h + 14
    if (top + bh > vh - 12) top = cadre.y - bh - 14
    if (top < 12) top = Math.max(12, vh - bh - 12)
    setPos({ left, top })
  }, [cadre, n])

  useEffect(() => { bulle.current?.querySelector<HTMLElement>('.visite-suite')?.focus() }, [n])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); fermer() }
      else if (e.key === 'ArrowRight' && !dernier) setN((x) => x + 1)
      else if (e.key === 'ArrowLeft' && n > 0) setN((x) => x - 1)
      else if (e.key === 'Tab' && bulle.current) {
        const f = Array.from(bulle.current.querySelectorAll<HTMLElement>('button'))
        const i = f.indexOf(document.activeElement as HTMLElement)
        e.preventDefault()
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [fermer, dernier, n])

  return (
    <div className="visite" role="dialog" aria-modal="true" aria-labelledby="visite-h">
      <div className={`visite-cadre${cadre ? '' : ' plein'}`} style={cadre ? { left: cadre.x, top: cadre.y, width: cadre.w, height: cadre.h } : undefined} />
      <div ref={bulle} className="visite-bulle" style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}>
        <p className="visite-etape" aria-live="polite">Étape {n + 1} sur {ETAPES.length}</p>
        <h2 id="visite-h">{etape.titre}</h2>
        <p>{etape.texte}</p>
        <div className="visite-actions">
          {!dernier && <button className="link-btn" onClick={fermer}>Passer la visite</button>}
          {n > 0 && <button className="btn" onClick={() => setN(n - 1)}>Précédent</button>}
          <button className="btn primary visite-suite" onClick={() => (dernier ? fermer() : setN(n + 1))}>{dernier ? 'Terminer' : 'Suivant'}</button>
        </div>
      </div>
    </div>
  )
}
