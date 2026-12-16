/**
 * Espaces « Management de l'innovation » (processus) et « Projets d'innovation » (portefeuille).
 * Les étapes suivent les cinq processus génériques de la partie Réalisation de l'ISO 56001
 * (art. 8.3.2 à 8.3.6). Définitions reformulées, jamais le texte de la norme.
 */
import { uid } from './model'

export interface Method { title: string; def: string }
export interface Stage { id: string; ref: string; title: string; short: string; def: string; gate: string; methods: Method[] }

export const STAGES: Stage[] = [
  {
    id: 'opportunites', ref: '8.3.2', title: 'Identifier les opportunités', short: 'Opportunités',
    def: 'Recueillir et partager des éclairages sur les besoins, les usages et les tendances, puis définir et prioriser les opportunités de création de valeur.',
    gate: 'L’opportunité est-elle suffisamment caractérisée et prioritaire pour engager un travail de conception ?',
    methods: [
      { title: 'Veille et analyse des tendances', def: 'Surveillance organisée de l’environnement (réglementaire, sectoriel, technologique, sociétal) et synthèse régulière.' },
      { title: 'Études et enquêtes', def: 'Baromètres, panoramas et enquêtes auprès des publics pour objectiver un besoin.' },
      { title: 'Entretiens et observation des usages', def: 'Rencontres et immersion auprès des bénéficiaires pour comprendre les situations réelles.' },
      { title: 'Cartographie des parties intéressées', def: 'Recensement des acteurs concernés, de leurs attentes et de leur influence.' },
      { title: 'Analyse des irritants', def: 'Exploitation des réclamations, demandes récurrentes et remontées de terrain.' },
      { title: 'Appel à idées', def: 'Sollicitation ouverte des collaborateurs ou de partenaires sur une thématique cadrée.' },
      { title: 'Scénarios prospectifs', def: 'Construction de futurs possibles pour identifier les enjeux à anticiper.' },
    ],
  },
  {
    id: 'concepts', ref: '8.3.3', title: 'Créer des concepts', short: 'Concepts',
    def: 'Générer des idées, les sélectionner selon des critères établis et les développer en concepts assortis d’une proposition de valeur et de leurs hypothèses critiques.',
    gate: 'Le concept est-il décrit, sa proposition de valeur formulée et ses hypothèses critiques identifiées ?',
    methods: [
      { title: 'Atelier d’idéation', def: 'Séance collective de production d’idées, cadrée par une question et des règles.' },
      { title: 'Conception centrée utilisateur', def: 'Démarche itérative (design thinking) partant des besoins des bénéficiaires.' },
      { title: 'Canevas de proposition de valeur', def: 'Formalisation de ce que le concept apporte, à qui, et en réponse à quel besoin.' },
      { title: 'Canevas de modèle économique', def: 'Description synthétique de la manière dont le concept crée et capte de la valeur.' },
      { title: 'Grille de sélection multicritère', def: 'Notation des idées selon des critères partagés (valeur, faisabilité, alignement).' },
      { title: 'Fiche concept', def: 'Document court décrivant le concept, sa cible, sa valeur et ses hypothèses critiques.' },
    ],
  },
  {
    id: 'validation', ref: '8.3.4', title: 'Valider les concepts', short: 'Validation',
    def: 'Tester les incertitudes et les hypothèses critiques, ajuster ou interrompre le concept, évaluer sa faisabilité et son impact potentiel.',
    gate: 'Les hypothèses critiques sont-elles levées ? Faut-il poursuivre, répéter l’étape ou interrompre ?',
    methods: [
      { title: 'Test d’hypothèses', def: 'Expériences courtes et peu coûteuses visant chacune une hypothèse critique.' },
      { title: 'Maquette ou prototype', def: 'Représentation simplifiée de la solution, soumise aux utilisateurs.' },
      { title: 'Preuve de concept', def: 'Démonstration de la faisabilité sur un périmètre restreint.' },
      { title: 'Expérimentation terrain', def: 'Mise à l’épreuve auprès d’un panel de bénéficiaires ou sur un territoire pilote.' },
      { title: 'Étude de faisabilité', def: 'Analyse technique, juridique, financière et organisationnelle.' },
      { title: 'Évaluation d’impact ex ante', def: 'Estimation des effets attendus, y compris sociaux et environnementaux.' },
    ],
  },
  {
    id: 'developpement', ref: '8.3.5', title: 'Développer les solutions', short: 'Développement',
    def: 'Transformer le concept validé en solution opérationnelle et préparer les capacités nécessaires à son déploiement.',
    gate: 'La solution est-elle opérationnelle et les conditions de déploiement (moyens, risques, conduite du changement) réunies ?',
    methods: [
      { title: 'Gestion de projet itérative', def: 'Développement par cycles courts avec revue régulière des priorités.' },
      { title: 'Pilote en conditions réelles', def: 'Mise en service sur un périmètre limité avant généralisation.' },
      { title: 'Dossier de décision', def: 'Argumentaire chiffré (coûts, bénéfices, risques) soumis à l’instance de décision.' },
      { title: 'Plan de conduite du changement', def: 'Actions de communication, de formation et d’accompagnement des équipes.' },
      { title: 'Analyse des risques', def: 'Identification et traitement des risques de déploiement.' },
      { title: 'Protection de la propriété intellectuelle', def: 'Vérification des droits existants et protection des créations.' },
    ],
  },
  {
    id: 'deploiement', ref: '8.3.6', title: 'Déployer les solutions', short: 'Déploiement',
    def: 'Mettre la solution à disposition, la soutenir, évaluer son adoption et la valeur créée, et capitaliser les enseignements.',
    gate: 'L’adoption et la valeur créée sont-elles au niveau attendu ? Quels enseignements pour le portefeuille ?',
    methods: [
      { title: 'Plan de passage à l’échelle', def: 'Séquencement de la généralisation et des moyens associés.' },
      { title: 'Accompagnement des utilisateurs', def: 'Formation, support et documentation à destination des bénéficiaires.' },
      { title: 'Mesure de l’adoption', def: 'Suivi de l’usage réel et de la satisfaction.' },
      { title: 'Évaluation de la valeur créée', def: 'Comparaison des résultats obtenus aux résultats escomptés.' },
      { title: 'Retour d’expérience', def: 'Analyse structurée des réussites et des échecs, partagée dans l’organisme.' },
      { title: 'Transfert à l’exploitation', def: 'Passage de relais aux équipes chargées du fonctionnement courant.' },
    ],
  },
]

export const STAGE_FIELDS: { key: string; label: string; hint: string; tip: string }[] = [
  { key: 'finalite', label: 'Finalité', hint: 'Résultat attendu de l’étape.', tip: 'Ce que l’étape doit produire pour l’organisme, formulé en résultat.' },
  { key: 'activites', label: 'Activités clés', hint: 'Activités réalisées, dans l’ordre.', tip: 'Principales activités conduites pendant l’étape. Le processus reste adaptable à chaque initiative.' },
  { key: 'livrables', label: 'Livrables', hint: 'Documents et résultats produits.', tip: 'Informations documentées produites par l’étape, sur lesquelles s’appuie la décision de passage.' },
  { key: 'criteres', label: 'Critères de passage', hint: 'Conditions pour poursuivre, répéter ou interrompre.', tip: 'Seuil décisionnel : critères établis à l’avance qui conduisent à poursuivre, à répéter l’étape ou à interrompre l’initiative.' },
  { key: 'decision', label: 'Instance de décision', hint: 'Qui décide, à quelle fréquence.', tip: 'Rôle ou instance ayant autorité pour prononcer le passage à l’étape suivante.' },
]

export const FRAME_FIELDS: { key: string; label: string; hint: string; tip: string }[] = [
  { key: 'perimetre', label: 'Champ d’application', hint: 'Initiatives soumises à ce processus.', tip: 'Types d’initiatives auxquels le processus s’applique, et cas d’adaptation ou de dérogation (art. 8.1 et 8.3.1).' },
  { key: 'pilotage', label: 'Pilotage du portefeuille', hint: 'Instance, fréquence, règles d’arbitrage.', tip: 'Instance qui arbitre les priorités entre initiatives et alloue les ressources (art. 6.4 et 8.1).' },
  { key: 'externe', label: 'Prestataires et partenaires', hint: 'Règles de maîtrise des activités confiées à l’extérieur.', tip: 'Modalités de maîtrise des activités externalisées et des initiatives conduites en collaboration (art. 8.1).' },
]

export interface StageDef { f: Record<string, string>; methods: string[] }
export const emptyStage = (): StageDef => ({ f: {}, methods: [] })

// ───────── Portefeuille de projets

export const CATEGORIES: { id: string; label: string; def: string }[] = [
  { id: 'service', label: 'Offre de services', def: 'Nouveau service ou évolution significative d’un service rendu aux bénéficiaires.' },
  { id: 'numerique', label: 'Outil numérique et données', def: 'Plateforme, application, usage de la donnée ou de l’intelligence artificielle.' },
  { id: 'etude', label: 'Étude et prospective', def: 'Étude, baromètre, observatoire ou travail prospectif débouchant sur une action.' },
  { id: 'territoire', label: 'Expérimentation territoriale', def: 'Action testée sur un territoire ou auprès d’un public ciblé avant généralisation.' },
  { id: 'interne', label: 'Organisation interne', def: 'Évolution des méthodes de travail, des processus ou des outils internes.' },
  { id: 'partenariat', label: 'Partenariat', def: 'Initiative conduite avec des partenaires externes (innovation ouverte).' },
]

export type PjStatus = 'actif' | 'suspendu' | 'interrompu' | 'cloture'
export const PJ_STATUSES: PjStatus[] = ['actif', 'suspendu', 'interrompu', 'cloture']
export const PJ_STATUS_LABEL: Record<PjStatus, string> = { actif: 'En cours', suspendu: 'Suspendu', interrompu: 'Interrompu', cloture: 'Clôturé' }
export const PJ_STATUS_DEF: Record<PjStatus, string> = {
  actif: 'Initiative active, dotée de ressources.',
  suspendu: 'Initiative mise en attente par décision de l’instance de pilotage.',
  interrompu: 'Initiative arrêtée à un seuil décisionnel. Les enseignements sont à capitaliser.',
  cloture: 'Initiative menée à terme, solution transférée à l’exploitation ou objectif atteint.',
}

/** Niveaux de maturité sociétale (Societal Readiness Level), d'après l'échelle d'Innovation Fund Denmark, reformulée. */
export const SRL: string[] = [
  'Non évalué',
  'Problème identifié, maturité sociétale à apprécier',
  'Problème formulé, solution envisagée, parties intéressées identifiées',
  'Premiers tests de la solution envisagée avec les parties intéressées',
  'Problème validé par un test pilote dans un environnement pertinent',
  'Solution validée par les parties intéressées concernées',
  'Solution démontrée dans un environnement pertinent, premiers retours recueillis',
  'Solution ajustée et, si nécessaire, testée de nouveau',
  'Solution aboutie, plan d’appropriation par la société établi',
  'Solution éprouvée en conditions réelles',
]
export const SRL_DEF =
  'Niveau de maturité sociétale (SRL, Societal Readiness Level) : échelle de 1 à 9 qui apprécie le degré d’appropriation d’une solution par la société et ses parties intéressées, en complément de la maturité technologique (TRL). 1 à 3 : formulation du problème et de la solution ; 4 à 6 : validation avec les parties intéressées ; 7 à 9 : solution aboutie puis éprouvée.'

export const PJ_FIELDS: { key: string; label: string; hint: string; tip: string }[] = [
  { key: 'objectifs', label: 'Objectifs et résultats escomptés', hint: 'Problème adressé, résultat visé.', tip: 'Champ de l’initiative, objectifs et résultats escomptés (art. 8.2).' },
  { key: 'beneficiaires', label: 'Bénéficiaires et parties intéressées', hint: 'Publics visés, acteurs concernés.', tip: 'Personnes ou organismes pour lesquels la valeur est créée, et acteurs dont l’adhésion conditionne la réussite.' },
  { key: 'alignement', label: 'Alignement stratégique', hint: 'Orientation ou objectif auquel le projet contribue.', tip: 'Contribution du projet à la stratégie d’innovation et place dans le portefeuille (art. 8.2).' },
  { key: 'hypotheses', label: 'Hypothèses critiques', hint: 'Incertitudes à lever en priorité.', tip: 'Postulats dont dépend la réussite du projet et qu’il convient de tester en priorité (art. 8.3.4).' },
  { key: 'indicateurs', label: 'Indicateurs de suivi', hint: 'Mesures d’avancement et de valeur.', tip: 'Indicateurs retenus pour suivre l’initiative et apprécier la valeur créée.' },
  { key: 'pilote', label: 'Pilote et instance de décision', hint: 'Responsable, commanditaire, instance.', tip: 'Rôles et processus de décision propres à l’initiative.' },
  { key: 'ressources', label: 'Ressources et partenaires', hint: 'Équipe, budget, financements, partenaires.', tip: 'Ressources allouées et collaborations internes ou externes.' },
  { key: 'echeance', label: 'Prochaine décision', hint: 'Date et objet du prochain jalon.', tip: 'Prochain seuil décisionnel : date, instance et décision attendue.' },
  { key: 'enseignements', label: 'Enseignements', hint: 'Acquis à capitaliser, réussites comme échecs.', tip: 'Connaissances tirées du projet, à partager, y compris en cas d’interruption.' },
]

export interface Project { id: string; title: string; category: string; stage: string; srl: number; status: PjStatus; f: Record<string, string> }
export const newProject = (title: string, stage = STAGES[0].id): Project => ({ id: uid(), title, category: CATEGORIES[0].id, stage, srl: 0, status: 'actif', f: {} })
