import type { BlockDef, ToolDef } from './types'
import { IMPACTS } from './impacts'

const t = (id: string, title: string, desc: string): ToolDef => ({ id, title, desc })

/**
 * Bibliothèque des briques du système.
 * « exige » : le sujet fait l'objet d'une exigence de l'ISO 56001:2024.
 * « recommande » : bonne pratique issue des guides de la famille 56000.
 * « facultatif » : dispositif optionnel, selon le contexte de l'entreprise.
 */
const RAW: Omit<BlockDef, 'cost' | 'impact'>[] = [
  // ───────── Contexte
  {
    id: 'contexte-enjeux', domain: 'contexte', level: 'exige', title: 'Contexte et enjeux', clauses: ['4.1'],
    summary: "Ce qui, autour de nous et chez nous, pousse ou freine l'innovation : marché, technologies, réglementation, organisation interne.",
    why: "Sans lecture partagée du contexte, l'innovation part dans toutes les directions.",
    tools: [
      t('pestel', 'Analyse du contexte externe (PESTEL)', 'Tendances politiques, économiques, sociales, technologiques, environnementales et légales qui comptent pour nous.'),
      t('swot', 'Forces et faiblesses pour innover (SWOT)', 'Diagnostic interne : atouts, freins, capacités existantes, opportunités et menaces.'),
      t('enjeux', 'Liste des enjeux prioritaires', 'Les 5 à 10 enjeux retenus, revus chaque année.'),
    ],
  },
  {
    id: 'espaces-opportunite', domain: 'contexte', level: 'exige', title: "Espaces d'opportunité", clauses: ['4.1'],
    summary: 'Les grands territoires où l’entreprise pense pouvoir créer de la valeur nouvelle : un besoin client, une technologie, un marché, un usage.',
    why: 'Ils orientent l’intention, la stratégie et le portefeuille. Sans eux, on collecte des idées sans savoir où chercher.',
    tools: [
      t('carte-espaces', "Carte des espaces d'opportunité", 'Les 3 à 6 territoires retenus, avec pour chacun le potentiel de valeur et les parties intéressées.'),
      t('criteres-espaces', 'Critères de choix des espaces', 'Ce qui fait qu’un territoire est retenu, mis en veille ou écarté.'),
    ],
  },
  {
    id: 'parties-interessees', domain: 'contexte', level: 'exige', title: 'Parties intéressées', clauses: ['4.2'],
    summary: 'Les personnes et organisations concernées par nos innovations, et ce qu’elles en attendent.',
    why: "On innove pour quelqu'un. Savoir pour qui évite de créer des solutions sans demandeur.",
    tools: [
      t('carto-pi', 'Cartographie des parties intéressées', 'Qui est concerné, placé sur une carte influence / intérêt.'),
      t('attentes', 'Tableau des besoins et attentes', 'Pour chaque partie intéressée, ce qu’elle attend du système.'),
    ],
  },
  {
    id: 'intention', domain: 'contexte', level: 'exige', title: "Intention d'innovation", clauses: ['4.3.1'],
    summary: "La raison pour laquelle l'entreprise innove et le niveau d'ambition visé.",
    why: "C'est le point de départ : il donne le sens et sert de filtre à tout le reste.",
    tools: [
      t('note-intention', "Note d'intention", 'Une page : pourquoi nous innovons, pour créer quelle valeur, avec quelle ambition.'),
      t('definition', 'Notre définition de l’innovation', 'Ce que nous appelons innovation, et ce que nous n’appelons pas ainsi.'),
    ],
  },
  {
    id: 'perimetre', domain: 'contexte', level: 'exige', title: "Champ d'application du système", clauses: ['4.3.2', '4.4'],
    summary: 'Ce que le système couvre : quelles offres, quels processus et activités, quelles entités et fonctions, quels sites.',
    why: 'Un périmètre clair évite les malentendus et rend le système auditable.',
    tools: [
      t('fiche-perimetre', 'Fiche de périmètre', 'Offres, processus, entités et sites inclus et exclus.'),
      t('carto-systeme', 'Cartographie du système', 'Les composantes du système et leurs interactions. Le Studio peut en tenir lieu.'),
    ],
  },
  {
    id: 'veille', domain: 'contexte', level: 'recommande', title: 'Veille et intelligence stratégique', clauses: ['4.1', '7.1.6', '8.3.2'], standards: ['ISO 56006'],
    summary: 'Le dispositif qui capte les signaux utiles (marché, technologies, usages) et les transforme en éclairages pour décider.',
    why: 'Elle alimente la stratégie et la détection d’opportunités avec des faits plutôt que des intuitions.',
    tools: [
      t('plan-veille', 'Plan de veille', 'Thèmes surveillés, sources, responsables, rythme.'),
      t('radar', 'Radar de tendances', 'Vue synthétique des tendances classées par proximité et impact.'),
      t('note-veille', 'Format de note de veille', 'Gabarit court pour diffuser un éclairage aux décideurs.'),
    ],
  },
  {
    id: 'innovation-responsable', domain: 'contexte', level: 'facultatif', title: 'Innovation responsable', clauses: ['4.1', '4.2'],
    summary: 'Les engagements sociaux, environnementaux et éthiques que l’innovation doit respecter ou servir.',
    why: 'Relie l’innovation à la raison d’être et à la politique RSE de l’entreprise.',
    tools: [
      t('principes-resp', 'Principes d’innovation responsable', 'Quelques engagements simples appliqués à toute initiative.'),
      t('grille-impact', 'Grille d’impact', 'Questions à se poser sur les effets sociaux et environnementaux.'),
    ],
  },

  // ───────── Leadership
  {
    id: 'engagement-direction', domain: 'leadership', level: 'exige', title: 'Engagement de la direction', clauses: ['5.1.1', '5.1.2', '5.1.3'],
    summary: 'La direction porte le système, lui donne des moyens, vise la création de valeur et accompagne le changement.',
    why: "Sans portage visible de la direction, l'innovation reste une activité annexe.",
    tools: [
      t('sponsor', 'Sponsor au comité de direction', 'Un membre de la direction nommé pour porter le sujet.'),
      t('lettre-engagement', 'Engagements de la direction', 'Les engagements concrets pris par la direction, formulés en quelques lignes.'),
      t('accompagnement-chgt', 'Dispositif de conduite du changement', 'Comment sont accompagnés les changements que l’innovation provoque.'),
    ],
  },
  {
    id: 'vision', domain: 'leadership', level: 'recommande', title: "Vision d'innovation", clauses: [], standards: ['ISO 56002'],
    summary: "L'image du futur souhaité, formulée de façon inspirante, vers laquelle l'innovation doit conduire.",
    why: 'Une vision donne envie et aide chacun à situer sa contribution.',
    tools: [
      t('enonce-vision', 'Énoncé de vision', 'Quelques phrases décrivant le futur visé.'),
    ],
  },
  {
    id: 'politique', domain: 'leadership', level: 'exige', title: "Politique d'innovation", clauses: ['5.2'],
    summary: "Le texte court par lequel la direction s'engage et fixe les principes de l'innovation dans l'entreprise.",
    why: "C'est l'engagement officiel de la direction, visible de tous.",
    tools: [
      t('texte-politique', 'Texte de la politique', 'Une page signée par la direction.'),
      t('diffusion-politique', 'Plan de diffusion', 'Comment la politique est portée à la connaissance de tous.'),
    ],
  },
  {
    id: 'strategie', domain: 'leadership', level: 'exige', title: "Stratégie d'innovation", clauses: ['5.3'],
    summary: "Les choix : où concentrer l'effort d'innovation, pourquoi, et avec quelle répartition entre court et long terme.",
    why: 'Elle relie l’innovation à la stratégie de l’entreprise et justifie les arbitrages de moyens.',
    tools: [
      t('axes', 'Objectifs stratégiques d’innovation', 'Ce que l’innovation doit apporter à l’entreprise, et les espaces d’opportunité à explorer ou à exploiter.'),
      t('horizons', 'Répartition par horizons', "Part de l'effort entre amélioration de l'existant, extensions et paris de rupture."),
      t('feuille-route', 'Feuille de route', 'Les grandes étapes sur 1 à 3 ans.'),
    ],
  },
  {
    id: 'culture', domain: 'leadership', level: 'exige', title: "Culture de l'innovation", clauses: ['5.4'],
    summary: 'Les comportements que l’on encourage : curiosité, coopération, droit à l’essai, apprentissage de l’échec.',
    why: 'Les meilleurs processus échouent dans une culture qui sanctionne la prise de risque.',
    tools: [
      t('diag-culture', 'Diagnostic de culture', 'État des lieux des comportements favorables et des freins.'),
      t('comportements', 'Comportements attendus', 'Les quelques comportements que l’on veut voir, illustrés par des exemples.'),
      t('droit-essai', 'Cadre du droit à l’essai', 'Ce qu’on a le droit de tenter, jusqu’où, et comment on en tire les leçons.'),
    ],
  },
  {
    id: 'roles', domain: 'leadership', level: 'exige', title: 'Rôles et responsabilités', clauses: ['5.5'],
    summary: 'Qui fait quoi dans le système : qui décide, qui anime, qui contribue.',
    why: "Quand personne n'est responsable, rien n'avance.",
    tools: [
      t('responsable-smi', 'Responsable du système', 'La personne qui veille à la conformité du système et rend compte de ses performances à la direction.'),
      t('raci', 'Matrice des responsabilités (RACI)', 'Qui est responsable, qui décide, qui est consulté, qui est informé.'),
      t('droits-decision', 'Droits de décision', 'Qui décide quoi, à quel niveau : lancer, poursuivre, arrêter, financer.'),
      t('fiches-role', 'Fiches de rôle', 'Description courte des rôles clés du système.'),
    ],
  },
  {
    id: 'gouvernance', domain: 'leadership', level: 'recommande', title: 'Gouvernance et instances', clauses: ['5.5', '6.5'],
    summary: "Les instances qui décident et arbitrent (comité d'innovation par exemple) et leur calendrier.",
    why: 'Des décisions prises au bon niveau, au bon rythme, évitent les projets zombies.',
    tools: [
      t('comite', "Comité d'innovation", 'Composition, mandat et fréquence.'),
      t('regles-decision', 'Règles de décision', 'Qui peut lancer, poursuivre ou arrêter, et sur quelle base.'),
      t('calendrier-instances', 'Calendrier des instances', 'Les rendez-vous de l’année.'),
    ],
  },
  {
    id: 'reconnaissance', domain: 'leadership', level: 'facultatif', title: 'Reconnaissance et valorisation', clauses: ['5.4', '7.1.2'],
    summary: 'La façon dont on reconnaît les contributions à l’innovation, y compris les essais non transformés.',
    why: 'Ce qui est reconnu se reproduit.',
    tools: [
      t('dispositif-reco', 'Dispositif de reconnaissance', 'Formes de reconnaissance et critères, par exemple des certificats ou badges pour les contributeurs.'),
    ],
  },

  // ───────── Planification
  {
    id: 'risques-opportunites', domain: 'planification', level: 'exige', title: 'Risques et opportunités du système', clauses: ['6.1'],
    summary: 'Ce qui peut empêcher le système d’atteindre ses résultats, ce qui peut l’aider, et ce que l’on prévoit de faire.',
    why: 'Innover, c’est gérer de l’incertitude : autant la regarder en face.',
    tools: [
      t('registre-ro', 'Registre des risques et opportunités', 'Liste, évaluation et actions prévues.'),
      t('appetence', 'Appétence au risque', 'Le niveau de risque que la direction accepte, par type d’innovation.'),
    ],
  },
  {
    id: 'objectifs', domain: 'planification', level: 'exige', title: "Objectifs d'innovation", clauses: ['6.2'],
    summary: 'Les résultats visés, suivis dans le temps, et le plan pour les atteindre.',
    why: 'Des objectifs rendent l’ambition vérifiable et permettent de rendre des comptes.',
    tools: [
      t('tableau-objectifs', 'Tableau des objectifs', 'Objectif, indicateur, cible, échéance, responsable.'),
      t('plan-action', 'Plan d’action du système', 'Qui fait quoi, quand, avec quels moyens.'),
    ],
  },
  {
    id: 'changements', domain: 'planification', level: 'exige', title: 'Planification des changements', clauses: ['6.3'],
    summary: 'La manière dont on fait évoluer le système lui-même, de façon préparée et non subie.',
    why: 'Un système qui change sans méthode perd sa cohérence.',
    tools: [
      t('procedure-modif', 'Règle de gestion des évolutions', 'Comment une évolution du système est proposée, décidée et mise en œuvre.'),
    ],
  },
  {
    id: 'portefeuille', domain: 'planification', level: 'exige', title: "Portefeuille d'innovations", clauses: ['6.4'],
    summary: "L'ensemble des initiatives d'innovation, vu comme un tout et piloté avec des critères définis : équilibre entre court et long terme, entre risque et bénéfice, entre proche et éloigné de l'existant.",
    why: 'Il permet de choisir, d’arrêter et de répartir les moyens selon la stratégie plutôt qu’au cas par cas.',
    tools: [
      t('criteres-validation', 'Critères de validation des projets', 'Sur quels critères une initiative entre, reste, est renforcée ou sort du portefeuille. La norme demande que ces critères d’évaluation et de priorisation soient définis.'),
      t('equilibre', 'Matrice d’équilibre du portefeuille', 'Répartition cible des moyens : par horizon de temps, par degré de nouveauté, par niveau de risque et par espace d’opportunité.'),
      t('grille-notation', 'Grille de notation pondérée', 'Quelques critères pondérés, par exemple alignement stratégique, valeur attendue, capacité à faire, impact.'),
      t('regles-arbitrage', 'Règles d’arbitrage et d’arrêt', 'Comment on priorise et comment on arrête proprement.'),
      t('revue-portefeuille', 'Revue de portefeuille', 'Rythme, participants, indicateurs regardés et décisions attendues.'),
    ],
  },
  {
    id: 'structures', domain: 'planification', level: 'exige', title: 'Structures organisationnelles', clauses: ['6.5'],
    summary: "L'organisation qui porte l'innovation : équipe dédiée, lab, réseau de correspondants, et son lien avec les métiers.",
    why: 'L’exploration a besoin d’un espace protégé, relié aux activités existantes.',
    tools: [
      t('schema-orga', "Schéma d'organisation", 'Qui porte l’innovation et comment les entités s’articulent.'),
      t('articulation', 'Règles d’articulation avec les métiers', 'Comment une innovation passe de l’équipe dédiée aux opérations.'),
    ],
  },
  {
    id: 'collaboration', domain: 'planification', level: 'exige', title: 'Collaboration et partenariats', clauses: ['6.6'], standards: ['ISO 56003'],
    summary: 'La façon de travailler avec d’autres, en interne entre services et en externe avec clients, startups, écoles, fournisseurs.',
    why: 'Personne n’innove seul : les partenaires apportent compétences, accès et vitesse.',
    tools: [
      t('carto-ecosysteme', 'Cartographie de l’écosystème', 'Partenaires actuels et souhaités, par type d’apport.'),
      t('criteres-partenaires', 'Critères de choix des partenaires', 'Sur quoi on décide de s’associer.'),
      t('cadre-partenariat', 'Cadre type de partenariat', 'Règles du jeu : gouvernance, partage de la valeur, confidentialité.'),
    ],
  },
  {
    id: 'open-innovation', domain: 'planification', level: 'facultatif', title: 'Innovation ouverte', clauses: ['6.6'],
    summary: 'Des dispositifs pour innover avec l’extérieur : appels à startups, challenges, co-conception avec des clients.',
    why: 'Accélère l’accès à des idées et des technologies que l’on n’a pas en interne.',
    tools: [
      t('programme-startups', 'Programme startups', 'Objectifs, modalités et critères de sélection.'),
      t('challenge', "Format de challenge d'innovation", 'Règlement et déroulé type.'),
    ],
  },
  {
    id: 'intrapreneuriat', domain: 'planification', level: 'facultatif', title: 'Intrapreneuriat', clauses: ['5.4', '7.1.2'],
    summary: 'Un dispositif qui permet à des salariés de porter leur propre projet d’innovation.',
    why: 'Révèle des talents et des idées de terrain, et nourrit la culture.',
    tools: [
      t('programme-intra', "Programme d'intrapreneuriat", 'Sélection, temps libéré, accompagnement, sortie.'),
    ],
  },

  // ───────── Support
  {
    id: 'personnes', domain: 'support', level: 'exige', title: 'Ressources humaines', clauses: ['7.1.1', '7.1.2'],
    summary: 'Les personnes mobilisées pour innover : équipe cœur, contributeurs, diversité des profils.',
    why: 'L’innovation repose d’abord sur des personnes disponibles et légitimes.',
    tools: [
      t('plan-mobilisation', 'Plan de mobilisation', 'Qui est mobilisé, à quelle hauteur, sur quoi.'),
      t('reseau', 'Réseau de correspondants', 'Relais innovation dans les entités.'),
      t('incitations', 'Mesures incitatives et reconnaissance', 'Comment la contribution à l’innovation est encouragée et reconnue.'),
      t('propriete-idees', 'Règles de propriété des idées', 'À qui appartiennent les idées et comment les innovateurs sont protégés.'),
    ],
  },
  {
    id: 'temps', domain: 'support', level: 'exige', title: 'Temps dédié', clauses: ['7.1.3'],
    summary: 'Le temps que l’on accorde réellement à l’innovation, en dehors de l’activité courante.',
    why: 'Sans temps protégé, le quotidien l’emporte toujours.',
    tools: [
      t('regle-temps', 'Règle de temps dédié', 'Combien de temps, pour qui, et comment il est protégé.'),
    ],
  },
  {
    id: 'financement', domain: 'support', level: 'exige', title: 'Financement', clauses: ['7.1.1', '7.1.4'],
    summary: "Le budget de l'innovation et la manière de l'attribuer, par étapes, à mesure que l'incertitude baisse.",
    why: 'Financer par paliers limite les pertes et permet de multiplier les essais.',
    tools: [
      t('budget', 'Budget innovation', 'Enveloppe annuelle et répartition par axe ou horizon.'),
      t('principes-financement', 'Principes et critères de financement', 'Équilibre entre horizons, niveaux de risque et types d’innovation, part réservée au non planifié.'),
      t('financement-etapes', 'Règles de financement par étapes', 'Montants maximum par étape et conditions de déblocage.'),
    ],
  },
  {
    id: 'infrastructures', domain: 'support', level: 'exige', title: 'Infrastructure', clauses: ['7.1.5'],
    summary: 'Les lieux, équipements et outils numériques mis à disposition pour innover.',
    why: 'Des moyens matériels simples rendent l’expérimentation possible.',
    tools: [
      t('inventaire-infra', 'Inventaire des moyens', 'Espaces, équipements, plateformes disponibles.'),
    ],
  },
  {
    id: 'connaissances', domain: 'support', level: 'exige', title: 'Gestion des connaissances', clauses: ['7.1.6'],
    summary: 'La façon de garder et de partager ce que l’on apprend, y compris des projets arrêtés.',
    why: 'Évite de refaire les mêmes erreurs et accélère les projets suivants.',
    tools: [
      t('retex', "Format de retour d'expérience", 'Gabarit court rempli à la fin de chaque initiative.'),
      t('base-connaissances', 'Base de connaissances', 'Où sont rangés et retrouvés les apprentissages.'),
    ],
  },
  {
    id: 'propriete-intellectuelle', domain: 'support', level: 'exige', title: 'Propriété intellectuelle', clauses: ['7.1.7'], standards: ['ISO 56005'],
    summary: 'La protection et la valorisation de ce que l’on crée : brevets, marques, secrets, droits d’auteur.',
    why: 'Sécurise la valeur créée et clarifie les règles avec les partenaires.',
    tools: [
      t('strategie-pi', 'Orientations de propriété intellectuelle', 'Ce que l’on protège, comment, et pourquoi.'),
      t('veille-pi', 'Surveillance des droits existants', 'Vérifier que l’on ne porte pas atteinte aux droits de tiers.'),
      t('inventaire-pi', 'Inventaire de la propriété intellectuelle', 'Liste des actifs, de leurs titulaires et date du dernier examen.'),
      t('regles-confidentialite', 'Règles de confidentialité', 'Accords types et réflexes à adopter.'),
    ],
  },
  {
    id: 'outils-methodes', domain: 'support', level: 'exige', title: 'Outils et méthodes', clauses: ['7.1.8'],
    summary: 'La boîte à outils commune : méthodes de conception, d’expérimentation, d’évaluation.',
    why: 'Un langage et des méthodes partagés font gagner du temps et de la qualité.',
    tools: [
      t('boite-outils', 'Boîte à outils innovation', 'Les méthodes retenues, avec quand les utiliser.'),
      t('guide-methodo', 'Guide méthodologique', 'Le mode d’emploi du processus d’innovation.'),
    ],
  },
  {
    id: 'competences', domain: 'support', level: 'exige', title: 'Compétences', clauses: ['7.2'],
    summary: 'Les savoir-faire nécessaires pour innover et la façon de les développer.',
    why: 'Innover s’apprend : sans montée en compétence, le système reste théorique.',
    tools: [
      t('referentiel', 'Référentiel de compétences', 'Les compétences clés par rôle.'),
      t('plan-formation', 'Plan de formation', 'Parcours et publics visés.'),
      t('preuves-competences', 'Preuves de compétences', 'Traces conservées : formations, expériences, évaluations.'),
    ],
  },
  {
    id: 'communication', domain: 'support', level: 'exige', title: 'Sensibilisation et communication', clauses: ['7.3', '7.4'],
    summary: 'Faire connaître la démarche, ses règles et ses résultats, en interne comme en externe.',
    why: 'Un système que personne ne connaît n’est utilisé par personne.',
    tools: [
      t('plan-com', 'Plan de communication', 'Messages, publics, canaux, rythme.'),
      t('kit', 'Kit de sensibilisation', 'Supports simples pour expliquer la démarche.'),
    ],
  },
  {
    id: 'documentation', domain: 'support', level: 'exige', title: 'Documentation du système', clauses: ['7.5'],
    summary: 'Les documents qui décrivent le système et les traces qui prouvent qu’il fonctionne.',
    why: 'Indispensable pour transmettre, auditer et, le cas échéant, certifier.',
    tools: [
      t('liste-docs', 'Liste des informations documentées', 'Quels documents, où, tenus par qui.'),
      t('regles-doc', 'Règles de gestion documentaire', 'Création, validation, mise à jour, conservation.'),
    ],
  },

  // ───────── Opérations
  {
    id: 'pilotage-operationnel', domain: 'operations', level: 'exige', title: 'Pilotage opérationnel', clauses: ['8.1'],
    summary: 'La façon dont on planifie et maîtrise les activités d’innovation au quotidien, avec des critères et des traces.',
    why: 'Donne de la visibilité sans transformer l’innovation en bureaucratie.',
    tools: [
      t('criteres-maitrise', 'Critères de maîtrise', 'Ce qui doit être vrai pour dire qu’une activité est sous contrôle.'),
      t('maitrise-externes', 'Maîtrise des prestataires et des projets collaboratifs', 'Ce que l’on exige et vérifie quand une activité est confiée ou partagée.'),
    ],
  },
  {
    id: 'initiatives', domain: 'operations', level: 'exige', title: "Cadre des initiatives d'innovation", clauses: ['8.2'],
    summary: 'Les règles communes à tout projet d’innovation : comment il est cadré, doté, suivi et décidé.',
    why: 'Un cadre commun rend les projets comparables et les décisions plus rapides.',
    tools: [
      t('fiche-cadrage', 'Fiche de cadrage type', 'Gabarit : objectif, hypothèses, équipe, moyens, jalons.'),
      t('regles-lancement', 'Règles de lancement et de suivi', 'Qui autorise, comment on suit, quand on réexamine.'),
    ],
  },
  {
    id: 'processus', domain: 'operations', level: 'exige', title: "Processus d'innovation", clauses: ['8.3.1'],
    summary: 'Le chemin type, souple et itératif, qui mène d’une opportunité à une solution déployée.',
    why: 'Donne un repère commun tout en laissant de la place aux allers-retours.',
    tools: [
      t('schema-processus', 'Schéma du processus', 'Les cinq étapes génériques adaptées à l’entreprise, les jalons et les allers-retours possibles.'),
      t('criteres-passage', 'Seuils de décision entre étapes', 'Ce qu’il faut avoir appris pour répéter une étape, passer à la suivante ou interrompre.'),
    ],
  },
  {
    id: 'opportunites', domain: 'operations', level: 'exige', title: 'Identifier les opportunités', clauses: ['8.3.2'], standards: ['ISO 56007'],
    summary: 'Repérer les besoins, problèmes et tendances qui méritent que l’on s’y intéresse.',
    why: 'De bonnes innovations partent de bons problèmes.',
    tools: [
      t('collecte', 'Dispositif de collecte', 'Comment remontent idées et opportunités : appel à idées, terrain, clients, veille.'),
      t('qualif-opportunite', 'Grille de qualification', 'Critères pour retenir une opportunité.'),
    ],
  },
  {
    id: 'concepts', domain: 'operations', level: 'exige', title: 'Créer des concepts', clauses: ['8.3.3'],
    summary: 'Imaginer des réponses possibles et les formuler en concepts, avec leurs hypothèses.',
    why: 'Un concept clair permet de discuter d’une idée avant d’y investir.',
    tools: [
      t('gabarit-concept', 'Gabarit de concept', 'Problème, proposition de valeur, hypothèses clés.'),
      t('ateliers', "Formats d'ateliers d'idéation", 'Déroulés types pour produire des concepts.'),
    ],
  },
  {
    id: 'validation', domain: 'operations', level: 'exige', title: 'Valider les concepts', clauses: ['8.3.4'],
    summary: 'Tester rapidement et à petit coût les hypothèses les plus risquées avant d’aller plus loin.',
    why: 'Mieux vaut apprendre tôt, à faible coût, que découvrir l’échec après le lancement.',
    tools: [
      t('protocole-experimentation', "Protocole d'expérimentation", 'Hypothèse, test, critère de succès, décision.'),
      t('criteres-concept', 'Critères de validation d’un concept', 'Désirabilité, faisabilité, viabilité.'),
    ],
  },
  {
    id: 'developpement', domain: 'operations', level: 'exige', title: 'Développer les solutions', clauses: ['8.3.5'],
    summary: 'Transformer un concept validé en solution qui fonctionne, prête à être déployée.',
    why: 'C’est le passage de la preuve à la réalité opérationnelle.',
    tools: [
      t('cadre-pilote', 'Cadre de pilote', 'Conditions d’un pilote : périmètre, durée, mesures.'),
      t('plan-dev', 'Plan de développement type', 'Étapes, ressources, risques.'),
    ],
  },
  {
    id: 'deploiement', domain: 'operations', level: 'exige', title: 'Déployer les solutions', clauses: ['8.3.6'],
    summary: 'Mettre la solution entre les mains des utilisateurs, à l’échelle, et suivre la valeur créée.',
    why: 'Une innovation n’existe que lorsqu’elle est utilisée et qu’elle crée de la valeur.',
    tools: [
      t('plan-deploiement', 'Plan de déploiement type', 'Passage à l’échelle, accompagnement, transfert aux métiers.'),
      t('mesure-valeur', 'Mesure de la valeur créée', 'Comment on constate la valeur après déploiement.'),
    ],
  },

  // ───────── Évaluation
  {
    id: 'indicateurs', domain: 'evaluation', level: 'exige', title: 'Indicateurs et tableau de bord', clauses: ['9.1'], standards: ['ISO 56008', 'ISO/TR 56009'],
    summary: 'Quelques mesures qui disent si le système fonctionne : moyens engagés, activité, résultats, valeur.',
    why: 'Permet de piloter et de rendre compte avec des faits.',
    tools: [
      t('tableau-bord', 'Tableau de bord', 'Une page d’indicateurs suivis en direction : moyens engagés, avancement, réalisations, résultats.'),
      t('fiches-indicateurs', 'Fiches indicateurs', 'Définition, mode de calcul, source, fréquence.'),
    ],
  },
  {
    id: 'maturite', domain: 'evaluation', level: 'recommande', title: 'Évaluation de maturité', clauses: [], standards: ['ISO/TR 56004'],
    summary: 'Un diagnostic périodique du niveau de maturité de l’entreprise en management de l’innovation.',
    why: 'Donne une photographie d’ensemble et des priorités de progrès.',
    tools: [
      t('diag-maturite', 'Diagnostic de maturité', 'Grille ou radar de maturité, participants, fréquence, comparaison avant et après.'),
    ],
  },
  {
    id: 'audit', domain: 'evaluation', level: 'exige', title: 'Audit interne', clauses: ['9.2'],
    summary: 'Une vérification régulière, objective et impartiale, que le système est conforme, appliqué et efficace.',
    why: 'Un regard impartial détecte ce que l’habitude ne voit plus.',
    tools: [
      t('programme-audit', "Programme d'audit", 'Quoi, quand, par qui.'),
      t('grille-audit', "Grille d'audit", 'Questions par article de la norme. Le suivi de couverture d’IM Studio peut servir de base.'),
    ],
  },
  {
    id: 'revue-direction', domain: 'evaluation', level: 'exige', title: 'Revue de direction', clauses: ['9.3'],
    summary: 'Le rendez-vous périodique où la direction examine le système et décide des suites.',
    why: 'C’est là que la direction exerce réellement son pilotage.',
    tools: [
      t('ordre-du-jour', 'Ordre du jour type', 'Les sujets à examiner à chaque revue.'),
      t('releve-decisions', 'Relevé de décisions type', 'Décisions, responsables, échéances.'),
    ],
  },

  // ───────── Amélioration
  {
    id: 'amelioration-continue', domain: 'amelioration', level: 'exige', title: 'Amélioration continue', clauses: ['10.1'],
    summary: 'La boucle par laquelle le système progresse à partir de ce que l’on mesure et de ce que l’on apprend.',
    why: 'Un système d’innovation doit lui-même innover.',
    tools: [
      t('plan-amelioration', "Plan d'amélioration", 'Actions de progrès priorisées.'),
    ],
  },
  {
    id: 'non-conformites', domain: 'amelioration', level: 'exige', title: 'Non-conformités et actions correctives', clauses: ['10.2'],
    summary: 'La façon de traiter les écarts constatés : corriger, comprendre la cause, éviter la répétition.',
    why: 'Transforme les dysfonctionnements en apprentissages.',
    tools: [
      t('registre-nc', 'Registre des écarts et actions', 'Écart, cause, action, vérification.'),
      t('analyse-causes', 'Méthode d’analyse des causes', 'Par exemple un diagramme des causes (Ishikawa) ou les cinq pourquoi.'),
    ],
  },
  {
    id: 'certification', domain: 'amelioration', level: 'facultatif', title: 'Démarche de certification', clauses: [],
    summary: 'Le projet de faire reconnaître le système par un organisme certificateur accrédité.',
    why: 'Un signal externe de sérieux, utile si les clients ou les appels d’offres le valorisent.',
    tools: [
      t('analyse-ecarts', "Analyse d'écarts", 'Écarts entre le système actuel et les exigences. Voir l’onglet Conformité.'),
      t('plan-certification', 'Plan de certification', 'Étapes, calendrier, choix du certificateur.'),
    ],
  },
]

export const BLOCKS: BlockDef[] = RAW.map((b) => ({ ...b, ...IMPACTS[b.id] }))

export const blockById = (id: string | undefined) =>
  id ? BLOCKS.find((b) => b.id === id) : undefined

export const LEVEL_LABEL = {
  exige: 'Exigée ISO 56001',
  recommande: 'Recommandée',
  facultatif: 'Facultative',
} as const

export const STATUS_LABEL = {
  'a-concevoir': 'À construire',
  'en-cours': 'En construction',
  'en-place': 'En place',
} as const

export const HEALTH_LABEL = {
  ok: 'Fonctionne',
  surveiller: 'À surveiller',
  defaut: 'En défaut',
} as const
