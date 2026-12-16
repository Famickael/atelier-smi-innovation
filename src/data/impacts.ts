import type { Impact } from './types'

/**
 * Effort et contribution de chaque brique aux quatre indicateurs.
 * Le principe (un coût, des gains sur idées, vitesse, valeur et résilience) est inspiré
 * du serious game L'Année de l'Innovation® d'Innovation Way. Les valeurs sont des
 * estimations propres à EI Studio, pas celles des cartes du jeu.
 */
export const IMPACTS: Record<string, { cost: number; impact: Impact }> = {
  'contexte-enjeux': { cost: 1, impact: { idees: 1, vitesse: 0, valeur: 1, resilience: 1 } },
  'espaces-opportunite': { cost: 1, impact: { idees: 2, vitesse: 0, valeur: 1, resilience: 0 } },
  'parties-interessees': { cost: 1, impact: { idees: 1, vitesse: 0, valeur: 2, resilience: 1 } },
  'intention': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 1, resilience: 1 } },
  'perimetre': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 0, resilience: 1 } },
  'veille': { cost: 2, impact: { idees: 2, vitesse: 0, valeur: 1, resilience: 1 } },
  'innovation-responsable': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 1, resilience: 1 } },
  'engagement-direction': { cost: 2, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 2 } },
  'vision': { cost: 1, impact: { idees: 1, vitesse: 0, valeur: 1, resilience: 0 } },
  'politique': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 1, resilience: 1 } },
  'strategie': { cost: 2, impact: { idees: 1, vitesse: 1, valeur: 2, resilience: 1 } },
  'culture': { cost: 3, impact: { idees: 2, vitesse: 1, valeur: 1, resilience: 2 } },
  'roles': { cost: 1, impact: { idees: 0, vitesse: 2, valeur: 0, resilience: 1 } },
  'gouvernance': { cost: 2, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 1 } },
  'reconnaissance': { cost: 1, impact: { idees: 2, vitesse: 0, valeur: 0, resilience: 1 } },
  'risques-opportunites': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 1, resilience: 2 } },
  'objectifs': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 2, resilience: 0 } },
  'changements': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 0, resilience: 2 } },
  'portefeuille': { cost: 2, impact: { idees: 0, vitesse: 1, valeur: 3, resilience: 1 } },
  'structures': { cost: 2, impact: { idees: 1, vitesse: 2, valeur: 0, resilience: 1 } },
  'collaboration': { cost: 2, impact: { idees: 2, vitesse: 1, valeur: 1, resilience: 0 } },
  'open-innovation': { cost: 2, impact: { idees: 2, vitesse: 1, valeur: 1, resilience: 0 } },
  'intrapreneuriat': { cost: 2, impact: { idees: 2, vitesse: 0, valeur: 1, resilience: 0 } },
  'personnes': { cost: 2, impact: { idees: 1, vitesse: 1, valeur: 1, resilience: 1 } },
  'temps': { cost: 2, impact: { idees: 2, vitesse: 2, valeur: 0, resilience: 1 } },
  'financement': { cost: 3, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 2 } },
  'infrastructures': { cost: 2, impact: { idees: 1, vitesse: 1, valeur: 0, resilience: 0 } },
  'connaissances': { cost: 1, impact: { idees: 1, vitesse: 1, valeur: 0, resilience: 2 } },
  'propriete-intellectuelle': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 1, resilience: 1 } },
  'outils-methodes': { cost: 1, impact: { idees: 1, vitesse: 2, valeur: 0, resilience: 0 } },
  'competences': { cost: 2, impact: { idees: 1, vitesse: 1, valeur: 1, resilience: 1 } },
  'communication': { cost: 1, impact: { idees: 1, vitesse: 0, valeur: 0, resilience: 1 } },
  'documentation': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 0, resilience: 1 } },
  'pilotage-operationnel': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 0, resilience: 2 } },
  'initiatives': { cost: 1, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 0 } },
  'processus': { cost: 2, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 1 } },
  'opportunites': { cost: 1, impact: { idees: 2, vitesse: 0, valeur: 1, resilience: 0 } },
  'concepts': { cost: 1, impact: { idees: 2, vitesse: 1, valeur: 0, resilience: 0 } },
  'validation': { cost: 2, impact: { idees: 0, vitesse: 1, valeur: 2, resilience: 1 } },
  'developpement': { cost: 2, impact: { idees: 0, vitesse: 2, valeur: 1, resilience: 0 } },
  'deploiement': { cost: 2, impact: { idees: 0, vitesse: 1, valeur: 3, resilience: 1 } },
  'indicateurs': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 1, resilience: 1 } },
  'maturite': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 0, resilience: 1 } },
  'audit': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 0, resilience: 2 } },
  'revue-direction': { cost: 1, impact: { idees: 0, vitesse: 1, valeur: 1, resilience: 2 } },
  'amelioration-continue': { cost: 1, impact: { idees: 1, vitesse: 1, valeur: 0, resilience: 1 } },
  'non-conformites': { cost: 1, impact: { idees: 0, vitesse: 0, valeur: 0, resilience: 1 } },
  'certification': { cost: 3, impact: { idees: 0, vitesse: 0, valeur: 1, resilience: 1 } },
}

export const INDICATORS: { id: keyof Impact; title: string; icon: string; plain: string }[] = [
  { id: 'idees', title: 'Idées', icon: '💡', plain: 'Capacité du système à faire émerger des opportunités et des idées.' },
  { id: 'vitesse', title: 'Vitesse', icon: '⏩', plain: 'Rapidité avec laquelle une idée avance jusqu’au déploiement.' },
  { id: 'valeur', title: 'Valeur', icon: '💎', plain: 'Capacité à sélectionner les idées les plus pertinentes et à les transformer en valeur.' },
  { id: 'resilience', title: 'Résilience', icon: '☂', plain: 'Capacité du système à absorber les perturbations (départ, budget, réorganisation) et à s’adapter.' },
]
