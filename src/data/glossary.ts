import type { ElStatus } from './model'

/** Définitions affichées au survol. Reformulations de travail, jamais le texte de la norme. */
export const STATUS_DEF: Record<ElStatus | 'vide', string> = {
  vide: 'Aucun élément du système n’est rattaché à cette exigence.',
  envisage: 'Élément identifié comme pertinent, sans engagement de moyens à ce stade.',
  conception: 'Périmètre, responsable et modalités en cours de définition.',
  deploiement: 'Mise en œuvre engagée, non encore généralisée ni stabilisée.',
  deploye: 'Élément opérationnel, utilisé et suivi. Seul statut pris en compte dans le réel.',
}

export const DEF = {
  element:
    'Élément du système : toute composante qui contribue au système de management de l’innovation (processus, instance, outil, document, pratique). Un système de management est un ensemble d’éléments corrélés ou en interaction.',
  exigence: 'Exigence : besoin ou attente formulé, implicite ou imposé. Ici, chaque disposition de l’ISO 56001 à laquelle l’organisme doit répondre.',
  preuves: 'Points de contrôle : dispositions sur lesquelles l’organisme doit pouvoir se justifier lors d’un audit.',
  documented:
    'Information formalisée sur un support, que l’organisme tient à jour (document) ou conserve comme preuve (enregistrement). La norme l’impose au titre de cette exigence.',
  couverture:
    'Part des 43 exigences (articles 4 à 10) auxquelles au moins un élément du système est rattaché. Suivi déclaratif : il ne vaut pas constat de conformité.',
  principes: 'Principes du management de l’innovation : les fondements sur lesquels repose la démarche. Ce ne sont pas des exigences ; l’organisme confirme qu’il les respecte.',
  indicateur: 'Indicateur propre à l’outil, à pondération indicative, sans valeur normative.',
  projection: 'Projection : niveau atteint si tous les éléments rattachés étaient déployés.',
  reel: 'Réel : niveau atteint avec les seuls éléments au statut Déployé.',
  reponse: 'Synthèse de la manière dont l’organisme répond à l’exigence. Utile en revue de direction et en audit.',
  dispositifs: 'Exemples illustratifs issus du catalogue de l’outil, non exigés par la norme. Un clic crée la fiche correspondante, à adapter.',
} as const

export const FIELD_DEF: Record<string, string> = {
  owner: 'Rôles, responsabilités et autorités : qui pilote l’élément, qui décide, qui rend compte.',
  doc: 'Informations documentées : où se trouvent la description, la procédure et les enregistrements qui font preuve.',
  resources: 'Ressources : personnes, temps, budget, connaissances, outils et infrastructures nécessaires au fonctionnement.',
  measure: 'Mesure : indicateur, critère ou constat qui atteste l’efficacité de l’élément.',
  review: 'Fréquence et instance qui réexaminent l’élément, et manière dont il alimente la revue de direction.',
}
