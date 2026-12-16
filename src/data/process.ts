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

// ───────── Processus type (bonnes pratiques), proposé comme point de départ

/** Processus type de conduite d'un projet d'innovation : itératif, centré sur les bénéficiaires, à seuils décisionnels. */
export const TEMPLATE: Record<string, StageDef> = {
  cadre: {
    f: {
      perimetre: 'Toute initiative visant une offre, un outil ou une organisation nouvelle ou significativement améliorée. Parcours allégé pour les initiatives de faible enjeu ; retours en arrière autorisés entre étapes.',
      pilotage: 'Comité de portefeuille, à fréquence trimestrielle : arbitrage des priorités, allocation des ressources, décisions de poursuite, de répétition ou d’interruption.',
      externe: 'Cahier des charges, critères de sélection, propriété des résultats et points de contrôle définis avant tout engagement avec un prestataire ou un partenaire.',
    },
    methods: [],
  },
  opportunites: {
    f: {
      finalite: 'Disposer d’opportunités caractérisées, étayées par des éclairages de terrain, et priorisées.',
      activites: '1. Veille et recueil des signaux.\n2. Exploration auprès des bénéficiaires (entretiens, observation).\n3. Formulation du problème à résoudre.\n4. Priorisation au regard de la stratégie.',
      livrables: 'Synthèse des éclairages ; fiche opportunité (problème, publics, enjeux, valeur attendue).',
      criteres: 'Problème avéré et documenté ; publics identifiés ; alignement avec la stratégie d’innovation ; sponsor désigné.',
      decision: 'Comité de portefeuille, sur proposition du pilote.',
    },
    methods: ['Veille et analyse des tendances', 'Entretiens et observation des usages', 'Cartographie des parties intéressées'],
  },
  concepts: {
    f: {
      finalite: 'Disposer d’un ou de plusieurs concepts décrits, assortis d’une proposition de valeur et d’hypothèses critiques.',
      activites: '1. Idéation en groupe pluridisciplinaire (phase divergente).\n2. Sélection sur critères partagés (phase convergente).\n3. Formalisation du concept et de sa proposition de valeur.\n4. Identification des hypothèses critiques.',
      livrables: 'Fiche concept ; proposition de valeur ; liste hiérarchisée des hypothèses critiques.',
      criteres: 'Concept compréhensible par un tiers ; valeur pour le bénéficiaire explicitée ; hypothèses critiques identifiées ; plan de test esquissé.',
      decision: 'Sponsor du projet, après avis de l’équipe Études & Innovation.',
    },
    methods: ['Atelier d’idéation', 'Conception centrée utilisateur', 'Canevas de proposition de valeur', 'Grille de sélection multicritère', 'Fiche concept'],
  },
  validation: {
    f: {
      finalite: 'Réduire l’incertitude : établir, à moindre coût, la désirabilité, la faisabilité et la viabilité du concept.',
      activites: '1. Conception des tests, hypothèse par hypothèse.\n2. Prototypage rapide.\n3. Expérimentation auprès d’un panel de bénéficiaires.\n4. Analyse des enseignements, ajustement ou abandon.',
      livrables: 'Protocole et résultats de test ; prototype ; note de faisabilité ; évaluation ex ante des effets attendus.',
      criteres: 'Hypothèses critiques confirmées ou concept ajusté ; faisabilité établie ; effets attendus estimés ; ressources de développement identifiées.',
      decision: 'Comité de portefeuille : poursuivre, répéter l’étape ou interrompre.',
    },
    methods: ['Test d’hypothèses', 'Maquette ou prototype', 'Expérimentation terrain', 'Étude de faisabilité', 'Évaluation d’impact ex ante'],
  },
  developpement: {
    f: {
      finalite: 'Disposer d’une solution opérationnelle et des conditions de son déploiement.',
      activites: '1. Développement par cycles courts, avec retours réguliers des utilisateurs.\n2. Pilote en conditions réelles.\n3. Préparation du déploiement : organisation, formation, support.\n4. Traitement des risques et des questions de propriété intellectuelle.',
      livrables: 'Solution éprouvée en pilote ; dossier de décision ; plan de déploiement et de conduite du changement.',
      criteres: 'Résultats du pilote conformes aux attendus ; modèle économique soutenable ; équipes d’exploitation prêtes ; risques majeurs traités.',
      decision: 'Direction, sur présentation du dossier de décision.',
    },
    methods: ['Gestion de projet itérative', 'Pilote en conditions réelles', 'Dossier de décision', 'Plan de conduite du changement', 'Analyse des risques'],
  },
  deploiement: {
    f: {
      finalite: 'Mettre la solution à disposition de tous les publics visés, en mesurer l’adoption et la valeur, capitaliser.',
      activites: '1. Généralisation progressive.\n2. Accompagnement des utilisateurs.\n3. Mesure de l’adoption et de la valeur créée.\n4. Retour d’expérience et transfert à l’exploitation.',
      livrables: 'Bilan de déploiement ; tableau de suivi de l’adoption ; retour d’expérience ; évaluation ex post.',
      criteres: 'Taux d’adoption et valeur créée au niveau attendu ; exploitation courante assurée ; enseignements partagés.',
      decision: 'Comité de portefeuille : clôture du projet et versement des enseignements au portefeuille.',
    },
    methods: ['Plan de passage à l’échelle', 'Accompagnement des utilisateurs', 'Mesure de l’adoption', 'Évaluation de la valeur créée', 'Retour d’expérience'],
  },
  evaluation: {
    f: {
      logique: 'Ressources mobilisées → activités conduites → réalisations (ce qui est produit) → résultats (effets directs sur les bénéficiaires) → impacts (effets à plus long terme).',
      questions: 'Le projet répond-il à un besoin avéré ? Les résultats visés sont-ils atteints ? À quel coût ? Quels effets, attendus ou non, au-delà des bénéficiaires directs ?',
      criteres: 'Pertinence, cohérence, efficacité, efficience, impact, durabilité.',
      temps: 'Ex ante à l’étape de validation ; en continu pendant le développement et le pilote ; ex post six à douze mois après le déploiement.',
      methode: 'Indicateurs de réalisation, de résultat et d’impact définis dès la conception ; enquêtes et entretiens auprès des bénéficiaires ; comparaison avec la situation de référence.',
      usage: 'Conclusions présentées au comité de portefeuille et versées à la revue de direction ; enseignements réinvestis dans les projets suivants.',
    },
    methods: [],
  },
}

export const EVAL_FIELDS: { key: string; label: string; hint: string; tip: string }[] = [
  { key: 'logique', label: 'Logique d’intervention', hint: 'Enchaînement ressources, activités, réalisations, résultats, impacts.', tip: 'Logique d’intervention (ou théorie du changement) : enchaînement supposé par lequel les ressources et les activités d’un projet produisent des réalisations, puis des résultats et des impacts. Elle rend explicites les hypothèses à vérifier.' },
  { key: 'questions', label: 'Questions évaluatives', hint: 'Questions auxquelles l’évaluation doit répondre.', tip: 'Questions précises, formulées à l’avance, auxquelles l’évaluation doit répondre. Elles bornent le travail et orientent le choix des indicateurs.' },
  { key: 'criteres', label: 'Critères d’évaluation', hint: 'Pertinence, cohérence, efficacité, efficience, impact, durabilité.', tip: 'Critères usuels de l’évaluation des politiques publiques. Pertinence : réponse à un besoin réel. Cohérence : articulation avec les autres actions. Efficacité : atteinte des objectifs. Efficience : résultats au regard des moyens. Impact : effets plus larges, attendus ou non. Durabilité : maintien des effets dans le temps.' },
  { key: 'temps', label: 'Temps de l’évaluation', hint: 'Ex ante, en continu, ex post.', tip: 'Ex ante : avant la décision, pour estimer les effets attendus. In itinere : pendant la mise en œuvre, pour ajuster. Ex post : après, pour apprécier les effets réels.' },
  { key: 'methode', label: 'Indicateurs et méthodes', hint: 'Indicateurs, sources, modalités de recueil.', tip: 'Indicateurs de réalisation (ce qui est produit), de résultat (effets directs) et d’impact (effets à terme), avec leurs sources et la situation de référence.' },
  { key: 'usage', label: 'Utilisation des conclusions', hint: 'Destinataires, décisions attendues, capitalisation.', tip: 'Instances destinataires et décisions que l’évaluation doit éclairer. Une évaluation vaut par l’usage qui en est fait.' },
]

// ───────── Caractérisation d'une innovation : nature, objet, intensité

export const INNOVATION_AXES: { key: string; label: string; def: string; options: { label: string; def: string }[] }[] = [
  {
    key: 'nature', label: 'Nature', def: 'Ce sur quoi repose la nouveauté.',
    options: [
      { label: 'Technologique', def: 'Repose sur une technologie nouvelle ou sur un usage nouveau d’une technologie existante.' },
      { label: 'D’usage', def: 'Change la manière dont les bénéficiaires utilisent un produit ou un service, sans rupture technologique.' },
      { label: 'Sociale', def: 'Répond à un besoin social mal satisfait, souvent avec les bénéficiaires eux-mêmes.' },
      { label: 'Organisationnelle', def: 'Transforme les méthodes de travail, les processus ou la répartition des responsabilités.' },
      { label: 'De modèle économique', def: 'Modifie la façon de créer, de délivrer ou de financer la valeur.' },
    ],
  },
  {
    key: 'objet', label: 'Objet', def: 'Ce qui est nouveau ou significativement amélioré.',
    options: [
      { label: 'Produit', def: 'Bien matériel ou numérique mis à disposition des bénéficiaires.' },
      { label: 'Service', def: 'Prestation rendue aux bénéficiaires.' },
      { label: 'Procédé', def: 'Manière de produire ou de délivrer un produit ou un service.' },
      { label: 'Organisation', def: 'Structure, pratiques de gestion, relations de travail.' },
      { label: 'Commercialisation', def: 'Manière de faire connaître, de distribuer ou de tarifer l’offre.' },
    ],
  },
  {
    key: 'intensite', label: 'Intensité', def: 'Degré de nouveauté par rapport à l’existant.',
    options: [
      { label: 'Incrémentale', def: 'Amélioration progressive de l’existant ; incertitude faible.' },
      { label: 'Adjacente', def: 'Extension d’un savoir-faire à un nouveau public ou à un nouvel usage ; incertitude moyenne.' },
      { label: 'De rupture', def: 'Proposition sans équivalent, qui modifie les usages ou les règles du secteur ; incertitude forte.' },
    ],
  },
]
