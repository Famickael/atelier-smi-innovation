import type { Clause, Domain, DomainId, LevelId } from './types'

/**
 * Structure de l'ISO 56001:2024 (articles 4 à 10).
 * Les intitulés reprennent ceux de la version française. Les attendus et les
 * points de contrôle sont des reformulations libres : ils ne remplacent pas le
 * texte officiel de la norme.
 */

export const DOMAINS: Domain[] = [
  {
    id: 'contexte',
    title: 'Contexte',
    clause: '4',
    color: '#5C4BB9',
    question: 'Dans quel environnement innovons-nous, et pour quoi faire ?',
    plain:
      "Comprendre l'environnement de l'organisme et déterminer ce qu'il attend de l'innovation.",
  },
  {
    id: 'leadership',
    title: 'Leadership',
    clause: '5',
    color: '#7B5EA7',
    question: 'Qui porte l’innovation et dans quelle direction ?',
    plain:
      'La direction fixe les orientations, établit la politique et la stratégie d’innovation et instaure une culture favorable.',
  },
  {
    id: 'planification',
    title: 'Planification',
    clause: '6',
    color: '#3B6392',
    question: 'Quels objectifs, quelles initiatives et quelle organisation ?',
    plain:
      'Traduire les orientations en objectifs, en portefeuilles d’initiatives et en organisation.',
  },
  {
    id: 'support',
    title: 'Support',
    clause: '7',
    color: '#3E733E',
    question: 'Avec quels moyens ?',
    plain:
      'Les ressources nécessaires : personnes, temps, budget, connaissances, outils et méthodes.',
  },
  {
    id: 'operations',
    title: 'Réalisation',
    clause: '8',
    color: '#B04E00',
    question: 'Comment une opportunité devient-elle une solution déployée ?',
    plain:
      "Les processus qui transforment une opportunité en solution créatrice de valeur.",
  },
  {
    id: 'evaluation',
    title: 'Évaluation',
    clause: '9',
    color: '#B02A42',
    question: 'Comment savons-nous que cela fonctionne ?',
    plain: 'Surveiller, mesurer, auditer et conduire la revue de direction.',
  },
  {
    id: 'amelioration',
    title: 'Amélioration',
    clause: '10',
    color: '#A8324A',
    question: 'Comment progressons-nous ?',
    plain: 'Traiter les non-conformités et améliorer le système en continu.',
  },
]

export const CLAUSES: Clause[] = [
  // 4 Contexte de l'organisme
  { id: '4.1', domain: 'contexte', title: "Comprendre l'organisme et son contexte",
    expect: "Identifier les enjeux internes et externes qui pèsent sur la capacité à innover, et repérer les espaces d'opportunité.",
    points: ['Enjeux internes et externes identifiés', 'Lien éventuel des enjeux avec le changement climatique examiné', "Espaces d'opportunité de création de valeur repérés"] },
  { id: '4.2', domain: 'contexte', title: 'Comprendre les besoins et attentes des parties intéressées',
    expect: 'Savoir qui est concerné par le système et les espaces d’opportunité, ce que ces acteurs attendent, et ce que le système traitera.',
    points: ['Parties intéressées internes et externes, actuelles et potentielles', 'Besoins, attentes et exigences, actuels et anticipés', 'Choix de ceux que le système prend en charge'] },
  { id: '4.3.1', domain: 'contexte', title: "Intention d'innovation", documented: true,
    expect: "Déterminer en quoi l'innovation sert la finalité et les orientations stratégiques de l'organisme.",
    points: ["Intention formulée à partir des espaces d'opportunité et des attentes des parties intéressées", 'Intention disponible par écrit'] },
  { id: '4.3.2', domain: 'contexte', title: "Champ d'application du système de management de l'innovation", documented: true,
    expect: 'Délimiter ce que couvre le système : offres, processus et opérations, structures et fonctions, implantations.',
    points: ['Périmètres et applicabilité déterminés', "Cohérence avec le contexte, les attentes et l'intention", "Champ d'application disponible par écrit"] },
  { id: '4.4', domain: 'contexte', title: "Système de management de l'innovation",
    expect: 'Établir, faire fonctionner, tenir à jour et améliorer le système, avec ses processus et leurs interactions.',
    points: ['Processus et éléments du système identifiés', 'Interactions entre eux déterminées'] },
  // 5 Leadership
  { id: '5.1.1', domain: 'leadership', title: 'Leadership et engagement : généralités',
    expect: "La direction assume la responsabilité de l'efficacité et de l'efficience du système, lui donne des moyens, l'intègre aux processus métier et soutient les personnes.",
    points: ['Responsabilité du système assumée par la direction', 'Intention, politique, stratégie et objectifs établis et cohérents avec la stratégie générale', 'Exigences du système intégrées aux processus métier', 'Ressources disponibles', 'Communication sur l’importance du management de l’innovation et du respect des exigences', 'Résultats attendus du système effectivement atteints', 'Soutien aux personnes et aux leaders à tous les niveaux', 'Amélioration continue encouragée'] },
  { id: '5.1.2', domain: 'leadership', title: 'Focalisation sur la création de valeur',
    expect: "La direction veille à ce que la finalité reste la création de valeur durable, financière ou non, et que les processus sachent créer de la valeur dans l'incertitude.",
    points: ['Finalité de création de valeur durable affirmée', "Processus d'innovation adaptés à l'incertitude en place"] },
  { id: '5.1.3', domain: 'leadership', title: 'Conduite du changement',
    expect: "La direction détermine les changements nécessaires à la réussite de l'innovation, les explique et prépare les personnes.",
    points: ['Besoins de changement et d’adaptation déterminés', 'Sensibilisation et communication sur ces besoins', 'Personnes impliquées et préparées'] },
  { id: '5.2', domain: 'leadership', title: "Politique d'innovation", documented: true,
    expect: "Établir une politique qui engage la direction, encadre la stratégie et les objectifs, puis la faire connaître.",
    points: ["Engagement en faveur des activités d'innovation", 'Cadre pour la stratégie et les objectifs', 'Adaptée à la finalité de l’organisme', 'Engagement de conformité et d’amélioration continue', 'Politique écrite, communiquée et comprise', 'Disponible pour les parties intéressées, selon le cas'] },
  { id: '5.3', domain: 'leadership', title: "Stratégie d'innovation", documented: true,
    expect: "Établir une ou plusieurs stratégies qui disent la finalité, les objectifs stratégiques, les espaces d'opportunité visés et les moyens.",
    points: ['Finalité, objectifs stratégiques et manière de les atteindre', 'Support et affectation des ressources prévus', "Fondée sur l'intention, alignée sur la politique", "Espaces d'opportunité à explorer et à exploiter", 'Cadre pour les objectifs, les portefeuilles et les indicateurs', 'Compatible avec le cap général de l’organisme et cohérente d’une entité à l’autre', 'Flexible, suivie et révisée selon les performances', 'Écrite, communiquée, comprise et appliquée', 'Disponible pour les parties intéressées, selon le cas'] },
  { id: '5.4', domain: 'leadership', title: "Culture de l'innovation",
    expect: "Déterminer et promouvoir la culture nécessaire : analyser l'existant, montrer l'exemple, encourager l'ouverture, l'expérimentation et l'apprentissage.",
    points: ['Culture actuelle analysée', 'Exemplarité des leaders', 'Coexistence de la créativité et de l’efficacité opérationnelle', 'Ouverture au changement, à la prise de risque et à la collaboration', 'Exploration, expérimentation et remise en question des postulats', 'Diversité des points de vue', "Retour d'expérience et apprentissage continu"] },
  { id: '5.5', domain: 'leadership', title: "Rôles, responsabilités et autorités au sein de l'organisme",
    expect: 'Attribuer, communiquer et faire comprendre qui est responsable de quoi dans le système.',
    points: ['Responsable de la conformité du système', 'Responsable du compte rendu des résultats à la direction', 'Responsables des portefeuilles, structures, collaboration, initiatives et processus', 'Prise de décision clarifiée à tous les niveaux'] },
  // 6 Planification
  { id: '6.1', domain: 'planification', title: 'Actions pour traiter les risques et les opportunités',
    expect: "Déterminer les risques et opportunités du système, le niveau de risque accepté, et planifier les actions.",
    points: ['Risques et opportunités déterminés à partir du contexte, des attentes et de la stratégie', 'Niveau et type de risques acceptés', 'Actions planifiées et intégrées aux processus', "Évaluation de l'efficacité des actions"] },
  { id: '6.2', domain: 'planification', title: "Objectifs d'innovation et planification pour les atteindre", documented: true,
    expect: "Fixer des objectifs cohérents avec la politique et la stratégie, mesurables si possible, suivis, et planifier comment les atteindre.",
    points: ['Objectifs aux fonctions et niveaux pertinents', 'Mesurables si possible, surveillés, mis à jour', 'Communiqués, compris et disponibles par écrit', 'Plan : quoi, ressources, qui, quand', 'Évaluation et, si besoin, protection des résultats ; manière de créer de la valeur'] },
  { id: '6.3', domain: 'planification', title: 'Planification des changements',
    expect: 'Réaliser de façon planifiée les changements apportés au système.',
    points: ['Changements du système décidés et conduits de façon planifiée'] },
  { id: '6.4', domain: 'planification', title: "Portefeuille d'innovations",
    expect: "Tenir un ou plusieurs portefeuilles d'initiatives alignés sur la stratégie, avec des critères définis pour évaluer et prioriser.",
    points: ['Portefeuilles alignés sur la stratégie et les objectifs', 'Règles explicites pour juger, faire progresser et hiérarchiser le portefeuille comme chacune de ses initiatives', 'Articulation avec les autres portefeuilles'] },
  { id: '6.5', domain: 'planification', title: 'Structures organisationnelles',
    expect: "Mettre en place des structures adaptables, alignées sur la stratégie, en examinant le besoin de structures dédiées à l'innovation.",
    points: ['Structures adaptables et appropriées', 'Alignées sur la stratégie et les objectifs', 'Besoin de structures dédiées examiné'] },
  { id: '6.6', domain: 'planification', title: 'Collaboration',
    expect: 'Établir une approche de la collaboration interne et externe : finalité, objectifs, compétences, propriété intellectuelle, confiance.',
    points: ['Finalité et objectifs de la collaboration', 'Alignement sur la stratégie et les objectifs', 'Prise en compte de la propriété intellectuelle', 'Approche communiquée et comprise'] },
  // 7 Support
  { id: '7.1.1', domain: 'support', title: 'Ressources : généralités',
    expect: "Déterminer et fournir les ressources du système, de façon flexible, en les protégeant par rapport aux autres activités.",
    points: ['Ressources déterminées selon la stratégie et les objectifs', 'Arbitrage interne, externe ou collaboration', "Ressources d'innovation sécurisées et différenciées"] },
  { id: '7.1.2', domain: 'support', title: 'Ressources humaines',
    expect: 'Mettre à disposition les personnes nécessaires et réfléchir à leur développement, à la reconnaissance et à la diversité.',
    points: ['Développement des personnes', 'Mesures incitatives et reconnaissance', 'Diversité des individus et des équipes', 'Protection des innovateurs', 'Règles de propriété des idées'] },
  { id: '7.1.3', domain: 'support', title: 'Temps',
    expect: "Allouer et protéger du temps pour les activités d'innovation et de formation.",
    points: ['Temps alloué, selon le cas', 'Temps protégé'] },
  { id: '7.1.4', domain: 'support', title: 'Finances',
    expect: "Déterminer, fournir et suivre les ressources financières, avec des principes et critères de financement adaptés à l'incertitude.",
    points: ['Opportunités et risques financiers des activités d’innovation examinés', 'Principes et critères de financement des activités et des portefeuilles', 'Ressources financières dédiées et protégées', 'Financement flexible, y compris pour le non planifié', 'Suivi des ressources financières'] },
  { id: '7.1.5', domain: 'support', title: 'Infrastructure',
    expect: "Fournir et maintenir l'infrastructure nécessaire, physique ou virtuelle, séparée ou partagée.",
    points: ['Infrastructure déterminée, fournie et maintenue', 'Choix entre infrastructure séparée ou partagée', 'Évaluation régulière, y compris des évolutions technologiques'] },
  { id: '7.1.6', domain: 'support', title: 'Connaissances',
    expect: 'Établir une approche de gestion des connaissances : les recueillir, les partager, exploiter les succès comme les échecs.',
    points: ['Connaissances identifiées, recueillies, partagées et utilisées', 'Enseignements des succès et des échecs exploités', 'Acquisition de connaissances dans de nouveaux domaines', 'Niveau de confidentialité défini'] },
  { id: '7.1.7', domain: 'support', title: 'Propriété intellectuelle',
    expect: 'Établir une approche de gestion de la propriété intellectuelle : surveiller, protéger, attribuer, inventorier.',
    points: ['Veille sur la propriété intellectuelle existante pour éviter les violations', 'Actifs à protéger identifiés', 'Appartenance des droits clarifiée', 'Inventaire tenu et réexaminé'] },
  { id: '7.1.8', domain: 'support', title: 'Outils et méthodes',
    expect: "Fournir et maintenir des outils et méthodes adaptés aux différents types d'innovation, avec la formation associée.",
    points: ["Outils et méthodes adaptés aux types d'innovation", 'Sensibilisation et formation à leur usage'] },
  { id: '7.2', domain: 'support', title: 'Compétences', documented: true,
    expect: 'Déterminer les compétences nécessaires, s’assurer qu’elles sont présentes, les développer et conserver les informations documentées appropriées.',
    points: ['Compétences nécessaires déterminées', 'Actions pour les acquérir, avec évaluation de leur efficacité', 'Preuves des compétences conservées'] },
  { id: '7.3', domain: 'support', title: 'Sensibilisation',
    expect: "Faire en sorte que chacun connaisse l'intention, la politique, la stratégie, les objectifs, la définition de l'innovation et sa propre contribution.",
    points: ['Intention, politique, stratégie et objectifs connus', "Définition de l'innovation partagée", 'Importance des activités d’innovation comprise', 'Contribution de chacun comprise', 'Conséquences d’un non-respect des exigences du système connues'] },
  { id: '7.4', domain: 'support', title: 'Communication',
    expect: 'Décider quoi communiquer sur le système, quand, à qui, comment et par qui.',
    points: ['Sujets, moments, publics, canaux et émetteurs définis'] },
  { id: '7.5', domain: 'support', title: 'Informations documentées', documented: true,
    expect: 'Créer, identifier, approuver, tenir à jour et maîtriser les documents et enregistrements du système.',
    points: ['Informations exigées par la norme et celles jugées nécessaires', 'Identification, format, revue et approbation', 'Accès, conservation, protection et gestion des versions', 'Documents d’origine externe identifiés et maîtrisés'] },
  // 8 Réalisation
  { id: '8.1', domain: 'operations', title: 'Planification et maîtrise', documented: true,
    expect: 'Planifier et maîtriser initiatives, processus et portefeuilles selon des critères établis, y compris ce qui est confié à l’extérieur.',
    points: ['Critères de gestion des initiatives, processus et portefeuilles', 'Mise en œuvre maîtrisée selon ces critères', 'Informations documentées conservées pour démontrer la maîtrise', 'Changements prévus maîtrisés, effets des changements imprévus examinés', 'Prestataires externes et initiatives collaboratives maîtrisés'] },
  { id: '8.2', domain: 'operations', title: "Initiatives d'innovation",
    expect: "Gérer chaque initiative : champ, objectifs, alignement, indicateurs, décisions et rôles, ressources, collaboration, apprentissages.",
    points: ['Champ, objectifs et résultats escomptés', 'Alignement sur la stratégie et les portefeuilles', 'Indicateurs', 'Processus de décision et rôles', 'Ressources et effectifs', 'Collaboration interne et externe', 'Propriété intellectuelle et exigences légales', 'Capitalisation des succès et des échecs'] },
  { id: '8.3.1', domain: 'operations', title: "Processus d'innovation : généralités",
    expect: "Établir des processus flexibles qui s'inspirent, en les adaptant, des cinq processus génériques, avec si besoin des seuils de décision pour répéter, continuer ou arrêter.",
    points: ['Processus flexibles et adaptables à chaque initiative', 'Cinq processus génériques pris en compte', 'Réduction de l’incertitude recherchée', 'Seuils décisionnels : répéter, poursuivre ou interrompre', 'Articulation avec les autres processus de l’organisme', 'Révision régulière des processus', 'Lien avec le portefeuille', 'Propriété intellectuelle prise en compte : éviter les violations, protéger'] },
  { id: '8.3.2', domain: 'operations', title: 'Identifier les opportunités',
    expect: "Acquérir et partager des éclairages (insights), puis identifier, définir et prioriser les opportunités de création de valeur.",
    points: ['Acquisition, analyse et partage des insights', 'Opportunités identifiées, définies et priorisées'] },
  { id: '8.3.3', domain: 'operations', title: 'Créer des concepts',
    expect: 'Générer et sélectionner des idées selon des critères établis, puis les développer en concepts et propositions de valeur.',
    points: ['Idées générées, évaluées et sélectionnées sur critères', 'Concepts décrits et priorisés', 'Concepts assortis de leurs hypothèses critiques'] },
  { id: '8.3.4', domain: 'operations', title: 'Valider les concepts',
    expect: 'Tester les incertitudes et postulats critiques, ajuster ou interrompre les concepts, évaluer faisabilité et impact.',
    points: ['Postulats critiques identifiés, priorisés et testés', 'Concepts ajustés, repensés ou interrompus selon les enseignements', 'Faisabilité et impact potentiel évalués', 'Priorités revues dans le portefeuille'] },
  { id: '8.3.5', domain: 'operations', title: 'Développer des solutions',
    expect: 'Transformer les concepts validés en solutions opérationnelles et préparer les capacités de déploiement.',
    points: ['Solutions et modèles de création de valeur développés', 'Capacités de déploiement préparées', 'Risques de déploiement traités'] },
  { id: '8.3.6', domain: 'operations', title: 'Déployer des solutions',
    expect: "Fournir la solution, la soutenir, évaluer son adoption et la valeur créée, et en tirer de nouvelles connaissances.",
    points: ['Plans de production, de distribution et de passage à l’échelle', 'Promotion et support de la solution', "Évaluation de l'adoption et de l'impact", 'Conséquences pour la propriété intellectuelle examinées', 'Nouvelles connaissances et opportunités captées', 'Priorités revues dans le portefeuille'] },
  // 9 Évaluation
  { id: '9.1', domain: 'evaluation', title: 'Mesure, analyse et évaluation', documented: true,
    expect: "Décider quoi mesurer, avec quels indicateurs, quand et comment, puis analyser et évaluer l'efficacité du système.",
    points: ['Objets de mesure et indicateurs déterminés', 'Méthodes et calendrier de mesure et d’analyse', 'Résultats et efficacité du système évalués', 'Preuves des résultats conservées'] },
  { id: '9.2', domain: 'evaluation', title: 'Audit interne', documented: true,
    expect: 'Conduire des audits internes planifiés, objectifs et impartiaux, et en rendre compte.',
    points: ['Audits vérifiant la conformité aux exigences de la norme et à celles de l’organisme, ainsi que l’application effective du système', "Programme d'audit : fréquence, méthodes, responsabilités, planification et suivi, selon l’importance des processus et les audits précédents", 'Objectifs, critères et champ de chaque audit', 'Auditeurs objectifs et impartiaux', 'Résultats communiqués aux managers concernés', 'Preuves du programme et des résultats'] },
  { id: '9.3', domain: 'evaluation', title: 'Revue de direction', documented: true,
    expect: 'Faire examiner le système par la direction à intervalles planifiés, à partir d’éléments d’entrée définis, avec des décisions tracées.',
    points: ['Revue à intervalles planifiés', 'Entrées : suites des revues précédentes ; évolutions du contexte, des espaces d’opportunité, des attentes, de l’intention et du périmètre', 'Entrées : performances (contribution à la stratégie, objectifs, leçons des succès et des échecs, écarts, mesures, audits)', 'Entrées : adéquation de la politique, de la stratégie, des objectifs, des indicateurs et des moyens ; efficacité des actions sur les risques et opportunités ; initiatives d’amélioration', "Sorties : décisions d'amélioration et de changement", 'Preuves des résultats conservées'] },
  // 10 Amélioration
  { id: '10.1', domain: 'amelioration', title: 'Amélioration continue',
    expect: 'Faire progresser le système sans relâche : il doit rester pertinent, adapté, efficace et économe en moyens.',
    points: ['Démarche d’amélioration continue du système'] },
  { id: '10.2', domain: 'amelioration', title: 'Non-conformité et action corrective', documented: true,
    expect: 'Réagir aux non-conformités, en rechercher les causes, agir, vérifier l’efficacité et conserver les informations documentées.',
    points: ['Réaction, correction et traitement des conséquences', 'Analyse des causes et recherche d’écarts similaires', 'Actions correctives et vérification de leur efficacité', 'Preuves conservées'] },
]


export const FAMILY: { ref: string; title: string; use: string }[] = [
  { ref: 'ISO 56000:2025', title: 'Principes essentiels et vocabulaire', use: 'Le langage commun et les 8 principes.' },
  { ref: 'ISO 56001:2024', title: 'Système de management de l’innovation, exigences', use: 'La seule norme d’exigences de la série, donc la seule certifiable. Le suivi de couverture s’appuie sur sa structure.' },
  { ref: 'ISO 56002:2019', title: 'Système de management de l’innovation, recommandations', use: 'Le guide de bonnes pratiques, plus large que la 56001. En cours de révision.' },
  { ref: 'ISO 56003:2019', title: 'Outils et méthodes pour les partenariats', use: 'Choisir ses partenaires et cadrer la collaboration.' },
  { ref: 'ISO/TR 56004:2019', title: 'Évaluation du management de l’innovation', use: 'Conduire un diagnostic de maturité.' },
  { ref: 'ISO 56005:2020', title: 'Management de la propriété intellectuelle', use: 'Relier propriété intellectuelle et stratégie.' },
  { ref: 'ISO 56006:2021', title: 'Management de l’intelligence stratégique', use: 'Organiser la veille et son usage dans les décisions.' },
  { ref: 'ISO 56007:2023', title: 'Management des opportunités et des idées', use: 'Organiser la collecte et la maturation des idées.' },
  { ref: 'ISO 56008:2024', title: 'Mesures des opérations d’innovation', use: 'Choisir et utiliser des indicateurs à l’échelle d’une initiative.' },
  { ref: 'ISO/TR 56009:2025', title: 'Exemples de mise en œuvre des mesures', use: 'S’inspirer de cas concrets d’indicateurs.' },
  { ref: 'ISO/TS 56010:2023', title: 'Exemples illustratifs de l’ISO 56000', use: 'Comprendre les concepts par l’exemple.' },
]

export const clauseById = (id: string) => CLAUSES.find((c) => c.id === id)
export const domainById = (id: string) => DOMAINS.find((d) => d.id === id)!

/** Les niveaux du système, du cap stratégique au pilotage. */
export const LEVELS: { id: LevelId; title: string; question: string; domains: DomainId[]; color: string }[] = [
  { id: 'strategique', title: 'Cap stratégique', question: 'Pourquoi innover, pour qui et vers où ?', domains: ['contexte', 'leadership'], color: '#5C4BB9' },
  { id: 'tactique', title: 'Choix et organisation', question: 'Quels objectifs, quels paris, quelle organisation ?', domains: ['planification'], color: '#3B6392' },
  { id: 'ressources', title: 'Moyens', question: 'Avec quels moyens ?', domains: ['support'], color: '#3E733E' },
  { id: 'operationnel', title: 'De l’idée au déploiement', question: 'Comment une opportunité devient-elle de la valeur ?', domains: ['operations'], color: '#B04E00' },
  { id: 'pilotage', title: 'Pilotage et progrès', question: 'Comment savoir que cela fonctionne, et progresser ?', domains: ['evaluation', 'amelioration'], color: '#B02A42' },
]

export const levelOfDomain = (d: DomainId) => LEVELS.find((l) => l.domains.includes(d))!

/** Les cinq processus génériques, dans l'ordre, de l'intention à la valeur. */
export const PROCESS_CHAIN = ['opportunites', 'concepts', 'validation', 'developpement', 'deploiement']

/**
 * Principes du management de l'innovation (famille ISO 56000), reformulés.
 * Ils ne sont pas des exigences : l'organisme confirme simplement qu'il les respecte.
 */
export const PRINCIPLES: { id: string; title: string; desc: string }[] = [
  { id: 'valeur', title: 'Création de valeur', desc: 'L’innovation a pour finalité de créer de la valeur, financière ou non, pour les parties intéressées.' },
  { id: 'dirigeants', title: 'Dirigeants tournés vers l’avenir', desc: 'À tous les niveaux, les dirigeants portent une vision, encouragent la curiosité et engagent les équipes.' },
  { id: 'orientation', title: 'Orientation stratégique', desc: 'Les activités d’innovation suivent une direction partagée, cohérente avec la stratégie de l’organisme.' },
  { id: 'culture', title: 'Culture', desc: 'Les valeurs et les comportements partagés font coexister la créativité et la rigueur d’exécution.' },
  { id: 'enseignements', title: 'Exploitation des enseignements', desc: 'Des sources variées, internes et externes, servent à comprendre les besoins, exprimés ou non.' },
  { id: 'incertitude', title: 'Maîtrise de l’incertitude', desc: 'Incertitudes et risques sont évalués, puis réduits par l’expérimentation et l’apprentissage progressif.' },
  { id: 'adaptabilite', title: 'Adaptabilité', desc: 'Structures, processus et compétences s’ajustent aux évolutions du contexte.' },
  { id: 'systemique', title: 'Approche systémique', desc: 'Les éléments du système sont interdépendants : ils sont pilotés, évalués et améliorés comme un ensemble.' },
]
