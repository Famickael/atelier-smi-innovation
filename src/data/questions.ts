/**
 * Questions posées à l'ajout d'une brique, pour décrire comment elle existe dans l'entreprise.
 * Formulations propres à IM Studio. Les réponses sont libres et ne sont pas analysées.
 */
export const QUESTIONS: Record<string, [string, string]> = {
  'contexte-enjeux': ['Quels sont les trois à cinq enjeux qui poussent votre entreprise à innover aujourd’hui ?', 'Qui tient cette lecture du contexte à jour, et à quel rythme ?'],
  'espaces-opportunite': ['Sur quels territoires (besoins, publics, usages, technologies) pensez-vous pouvoir créer de la valeur nouvelle ?', 'Comment ces territoires ont-ils été choisis, et par qui ?'],
  'parties-interessees': ['Qui attend quelque chose de votre innovation (clients, financeurs, salariés, partenaires) ?', 'Comment recueillez-vous leurs attentes ?'],
  'intention': ['En une phrase, pourquoi votre entreprise innove-t-elle ?', 'Où cette intention est-elle écrite, et qui l’a validée ?'],
  'perimetre': ['Quelles entités, activités ou types d’innovation le système couvre-t-il ?', 'Qu’avez-vous choisi de laisser en dehors, et pourquoi ?'],
  'veille': ['Quels sujets surveillez-vous, et avec quelles sources ?', 'Comment les enseignements de la veille arrivent-ils jusqu’aux décideurs ?'],
  'innovation-responsable': ['Quels impacts sociaux ou environnementaux regardez-vous avant de lancer une innovation ?', 'À quel moment cette question est-elle posée ?'],
  'engagement-direction': ['Comment la direction montre-t-elle concrètement son soutien à l’innovation ?', 'Qui, à la direction, porte le sujet et en rend compte ?'],
  'vision': ['Quelle image de l’entreprise dans cinq à dix ans guide vos choix d’innovation ?', 'Cette vision est-elle connue des équipes ?'],
  'politique': ['Quels engagements la direction a-t-elle pris par écrit sur l’innovation ?', 'Comment cette politique est-elle diffusée et rappelée ?'],
  'strategie': ['Quelles sont vos priorités d’innovation, et à quoi renoncez-vous ?', 'À quel horizon la stratégie est-elle fixée, et quand est-elle revue ?'],
  'culture': ['Quels comportements favorables à l’innovation observez-vous déjà, et lesquels manquent ?', 'Que se passe-t-il quand une expérimentation échoue ?'],
  'roles': ['Qui fait quoi dans le système : animation, décision, arbitrage ?', 'Ces rôles sont-ils écrits et connus des personnes concernées ?'],
  'gouvernance': ['Quelles instances décident sur l’innovation, et à quelle fréquence se réunissent-elles ?', 'Quelles décisions leur reviennent ?'],
  'reconnaissance': ['Comment valorisez-vous celles et ceux qui contribuent à l’innovation ?', 'Qu’est-ce qui est reconnu : l’idée, l’effort, le résultat ?'],
  'risques-opportunites': ['Qu’est-ce qui pourrait empêcher le système d’innovation de fonctionner ?', 'Quelles actions avez-vous prévues face à ces risques ?'],
  'objectifs': ['Quels objectifs d’innovation vous êtes-vous fixés, et pour quand ?', 'Qui en répond, et avec quels moyens ?'],
  'changements': ['Comment décidez-vous et préparez-vous une modification du système lui-même ?', 'Qui valide ces changements ?'],
  'portefeuille': ['Comment répartissez-vous vos initiatives : par horizon, par risque, par espace d’opportunité ?', 'Qui arbitre le portefeuille, et à quel rythme ?'],
  'structures': ['Quelles équipes ou entités portent l’innovation (direction dédiée, laboratoire, relais) ?', 'Comment travaillent-elles avec les opérations courantes ?'],
  'collaboration': ['Avec quels partenaires internes ou externes innovez-vous ?', 'Comment choisissez-vous et cadrez-vous ces collaborations ?'],
  'open-innovation': ['Quels dispositifs ouverts utilisez-vous (appels à projets, start-up, écoles, usagers) ?', 'Qu’en attendez-vous en priorité ?'],
  'intrapreneuriat': ['Un salarié peut-il porter son propre projet, et dans quel cadre ?', 'Quel accompagnement reçoit-il ?'],
  'personnes': ['Qui travaille sur l’innovation, à temps plein ou partiel ?', 'Comment mobilisez-vous des contributeurs au-delà de l’équipe dédiée ?'],
  'temps': ['Quel temps les équipes peuvent-elles réellement consacrer à l’innovation ?', 'Ce temps est-il protégé, et par qui ?'],
  'financement': ['D’où vient l’argent de l’innovation, et comment est-il réparti ?', 'Selon quelles règles une initiative obtient-elle un budget ?'],
  'infrastructures': ['De quels lieux, équipements ou outils numériques disposez-vous pour innover ?', 'Qui y a accès ?'],
  'connaissances': ['Comment conservez-vous ce que vous apprenez d’un projet, y compris d’un échec ?', 'Où une équipe peut-elle retrouver ces enseignements ?'],
  'propriete-intellectuelle': ['Que protégez-vous (marques, méthodes, contenus, logiciels), et comment ?', 'Quelles règles appliquez-vous avec vos partenaires ?'],
  'outils-methodes': ['Quelles méthodes d’innovation utilisez-vous couramment ?', 'Sont-elles partagées, documentées, enseignées ?'],
  'competences': ['Quelles compétences faut-il pour faire tourner votre système ?', 'Comment les développez-vous ou allez-vous les chercher ?'],
  'communication': ['Comment faites-vous connaître la démarche en interne et en externe ?', 'Que doit savoir chaque salarié sur l’innovation dans l’entreprise ?'],
  'documentation': ['Où les documents du système sont-ils rangés, et qui les tient à jour ?', 'Lesquels existent déjà ?'],
  'pilotage-operationnel': ['Comment planifiez-vous et suivez-vous l’ensemble des activités d’innovation ?', 'Selon quels critères une activité est-elle lancée, poursuivie ou arrêtée ?'],
  'initiatives': ['Comment une initiative d’innovation est-elle décrite et cadrée au départ ?', 'Qui décide de son lancement et de son arrêt ?'],
  'processus': ['Quelles étapes une idée suit-elle chez vous, de l’opportunité au déploiement ?', 'Ce parcours est-il le même pour tous les types d’innovation ?'],
  'opportunites': ['D’où viennent vos idées et opportunités (terrain, clients, veille, appel à idées) ?', 'Comment sont-elles recueillies et triées ?'],
  'concepts': ['Comment transformez-vous une opportunité en concept (ateliers, maquettes, récits d’usage) ?', 'Qui participe à cette étape ?'],
  'validation': ['Comment testez-vous un concept avant d’investir (essai terrain, prototype, pilote) ?', 'Quels critères font passer un concept à l’étape suivante ?'],
  'developpement': ['Comment un concept validé devient-il une solution prête à être déployée ?', 'Qui la développe, et avec quelles ressources ?'],
  'deploiement': ['Comment une solution est-elle généralisée et transmise aux opérations ?', 'Comment vérifiez-vous qu’elle crée la valeur attendue ?'],
  'indicateurs': ['Que mesurez-vous aujourd’hui sur l’innovation ?', 'Qui regarde ces chiffres, et quelles décisions en découlent ?'],
  'maturite': ['Avez-vous déjà évalué la maturité de votre démarche, et avec quelle grille ?', 'Qu’en est-il ressorti ?'],
  'audit': ['Qui pourrait auditer le système en interne, avec quelle indépendance ?', 'À quelle fréquence, et sur quel périmètre ?'],
  'revue-direction': ['La direction examine-t-elle le système à intervalles réguliers ?', 'Quelles décisions sortent de cet examen ?'],
  'amelioration-continue': ['Comment repérez-vous ce qui doit être amélioré dans le système ?', 'Qui suit la mise en œuvre de ces améliorations ?'],
  'non-conformites': ['Que faites-vous quand une règle du système n’est pas respectée ?', 'Comment évitez-vous que l’écart se reproduise ?'],
  'certification': ['Visez-vous une certification ISO 56001, et à quelle échéance ?', 'Qu’en attendez-vous : reconnaissance externe, structuration interne ?'],
}

export const GENERIC_QUESTIONS: [string, string] = [
  'À quoi sert cette brique dans votre système ?',
  'Comment fonctionne-t-elle, et qui la fait vivre ?',
]

export const questionsFor = (defId: string | undefined): [string, string] =>
  (defId && QUESTIONS[defId]) || GENERIC_QUESTIONS
