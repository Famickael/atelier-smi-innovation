/**
 * Questions posées à l'ajout d'une brique, pour décrire comment elle existe dans l'entreprise.
 * Formulations propres à IM Studio. Les réponses sont libres et ne sont pas analysées.
 */
export const QUESTIONS: Record<string, [string, string]> = {
  'contexte-enjeux': ['Quels enjeux externes (marché, financements, réglementation, technologies) et internes (culture, moyens, organisation) favorisent ou freinent votre capacité à innover ?', 'Qui tient cette lecture du contexte à jour, et à quel rythme ?'],
  'espaces-opportunite': ['Sur quels terrains (publics, besoins, usages, financeurs) pensez-vous pouvoir créer de la valeur nouvelle ?', 'Comment ces terrains ont-ils été choisis, et par qui ?'],
  'parties-interessees': ['Qui attend quelque chose de votre innovation (bénéficiaires, clients, financeurs, salariés, partenaires) ?', 'Parmi ces attentes, exprimées ou non, lesquelles votre système prendra-t-il en charge ?'],
  'intention': ['Que doit apporter l’innovation à la raison d’être et au cap de l’entreprise, et avec quelle ambition ?', 'Où cette intention est-elle écrite, et qui l’a validée ?'],
  'perimetre': ['Quelles offres, quelles activités, quelles entités ou fonctions et quels sites le système couvre-t-il ?', 'Qu’avez-vous choisi de laisser en dehors, et pourquoi ?'],
  'veille': ['Quels sujets surveillez-vous, et avec quelles sources ?', 'Comment les enseignements de la veille arrivent-ils jusqu’aux décideurs ?'],
  'innovation-responsable': ['Quels impacts sociaux ou environnementaux regardez-vous avant de lancer une innovation ?', 'À quel moment cette question est-elle posée ?'],
  'engagement-direction': ['Comment la direction montre-t-elle concrètement son soutien à l’innovation ?', 'Comment la direction s’assure-t-elle que le système vise une création de valeur durable, et comment prépare-t-elle les équipes aux changements nécessaires ?'],
  'vision': ['Quelle image de l’entreprise dans cinq à dix ans guide vos choix d’innovation ?', 'Cette vision est-elle connue des équipes ?'],
  'politique': ['Quels engagements la direction a-t-elle pris par écrit sur l’innovation ?', 'Comment cette politique est-elle diffusée et rappelée ?'],
  'strategie': ['Quels objectifs stratégiques visez-vous, sur quels espaces d’opportunité à explorer ou à exploiter, et à quoi renoncez-vous ?', 'Quels moyens prévoit-elle, et quand est-elle revue au vu des résultats ?'],
  'culture': ['Quels comportements favorables à l’innovation observez-vous déjà, et lesquels manquent ?', 'Que se passe-t-il quand une expérimentation échoue ?'],
  'roles': ['Qui veille au bon fonctionnement du système, qui rend compte de ses résultats à la direction, et qui gère portefeuille, initiatives et processus ?', 'Comment ces responsabilités et pouvoirs de décision sont-ils communiqués et compris ?'],
  'gouvernance': ['Quelles instances décident sur l’innovation, et à quelle fréquence se réunissent-elles ?', 'Quelles décisions leur reviennent ?'],
  'reconnaissance': ['Comment valorisez-vous celles et ceux qui contribuent à l’innovation ?', 'Qu’est-ce qui est reconnu : l’idée, l’effort, le résultat ?'],
  'risques-opportunites': ['Qu’est-ce qui peut aider ou empêcher le système d’atteindre ses résultats, et quel niveau de risque acceptez-vous ?', 'Quelles actions avez-vous prévues, et comment jugerez-vous leur efficacité ?'],
  'objectifs': ['Quels objectifs d’innovation vous êtes-vous fixés, et pour quand ?', 'Qui en répond, et avec quels moyens ?'],
  'changements': ['Quand vous modifiez votre organisation de l’innovation (instances, règles, moyens), comment le décidez-vous et le préparez-vous ?', 'Qui valide ces changements ?'],
  'portefeuille': ['Selon quels critères équilibrez-vous vos initiatives (court ou long terme, risque, proximité avec l’existant) ?', 'Selon quels critères une initiative entre, progresse ou sort du portefeuille, et qui arbitre ?'],
  'structures': ['Quelles équipes ou entités portent l’innovation (direction dédiée, laboratoire, relais) ?', 'Comment travaillent-elles avec les opérations courantes ?'],
  'collaboration': ['Dans quel but collaborez-vous, en interne et en externe, et avec qui ?', 'Comment choisissez-vous vos partenaires et réglez-vous la propriété intellectuelle ?'],
  'open-innovation': ['Quels dispositifs ouverts utilisez-vous (appels à projets, start-up, écoles, usagers) ?', 'Qu’en attendez-vous en priorité ?'],
  'intrapreneuriat': ['Un salarié peut-il porter son propre projet, et dans quel cadre ?', 'Quel accompagnement reçoit-il ?'],
  'personnes': ['Qui travaille sur l’innovation, à temps plein ou partiel ?', 'Comment mobilisez-vous des contributeurs au-delà de l’équipe dédiée ?'],
  'temps': ['Quel temps les équipes peuvent-elles réellement consacrer à l’innovation ?', 'Ce temps est-il protégé, et par qui ?'],
  'financement': ['D’où vient l’argent de l’innovation, et comment est-il réparti ?', 'Selon quelles règles une initiative obtient-elle un budget ?'],
  'infrastructures': ['De quels lieux, terrains d’expérimentation (sites pilotes) ou outils numériques disposez-vous pour innover ?', 'Qui y a accès ?'],
  'connaissances': ['Comment conservez-vous ce que vous apprenez d’un projet, y compris d’un échec ?', 'Où une équipe peut-elle retrouver ces enseignements ?'],
  'propriete-intellectuelle': ['Que cherchez-vous à protéger ou à partager (méthodes, contenus, marques, outils numériques), et comment ?', 'Comment vérifiez-vous que vous n’enfreignez pas les droits d’autrui, et qui tient l’inventaire de vos actifs ?'],
  'outils-methodes': ['Quelles méthodes d’innovation utilisez-vous couramment ?', 'Sont-elles partagées, documentées, enseignées ?'],
  'competences': ['Quelles compétences faut-il pour faire tourner votre système ?', 'Comment les développez-vous, et quelles preuves en gardez-vous ?'],
  'communication': ['Que communiquez-vous sur le système, à qui, quand, par quels canaux et par qui ?', 'Que doit savoir chaque salarié sur l’innovation dans l’entreprise ?'],
  'documentation': ['Où les documents du système sont-ils rangés, et qui les tient à jour ?', 'Lesquels existent déjà ?'],
  'pilotage-operationnel': ['Quelles règles communes encadrent la conduite des activités d’innovation ?', 'Quelles traces gardez-vous des décisions prises ?'],
  'initiatives': ['Comment une initiative d’innovation est-elle décrite et cadrée au départ ?', 'Qui décide de son lancement et de son arrêt ?'],
  'processus': ['Quelles étapes une idée suit-elle chez vous, de l’opportunité au déploiement ?', 'Ce parcours est-il le même pour tous les types d’innovation ?'],
  'opportunites': ['D’où tirez-vous vos éclairages sur les besoins, les usages et les tendances (terrain, bénéficiaires, clients, veille) ?', 'Comment en déduisez-vous des opportunités, et comment les hiérarchisez-vous ?'],
  'concepts': ['Comment transformez-vous une opportunité en concept (ateliers, maquettes, récits d’usage) ?', 'Selon quels critères retenez-vous les idées, et quelles hypothèses critiques notez-vous pour chaque concept ?'],
  'validation': ['Comment testez-vous un concept avant d’investir (essai terrain, prototype, pilote) ?', 'Quels critères font passer un concept à l’étape suivante ?'],
  'developpement': ['Comment un concept validé devient-il une solution prête à être généralisée (mode opératoire, formation des équipes, outils) ?', 'Comment préparez-vous les capacités de déploiement et traitez-vous ses risques ?'],
  'deploiement': ['Comment une solution nouvelle est-elle généralisée à l’ensemble des sites et transmise aux équipes en place ?', 'Comment vérifiez-vous qu’elle crée la valeur attendue ?'],
  'indicateurs': ['Que mesurez-vous aujourd’hui sur l’innovation ?', 'Qui regarde ces chiffres, et quelles décisions en découlent ?'],
  'maturite': ['Avez-vous déjà évalué la maturité de votre démarche, et avec quelle grille ?', 'Qu’en est-il ressorti ?'],
  'audit': ['Qui audite le système en interne, et avec quelle indépendance ?', 'À quelle fréquence, et sur quel périmètre ?'],
  'revue-direction': ['À quel rythme la direction examine-t-elle le système, et à partir de quelles informations (résultats, audits, écarts, évolutions du contexte) ?', 'Quelles décisions en sortent, et où sont-elles consignées ?'],
  'amelioration-continue': ['Comment repérez-vous ce qui doit être amélioré dans le système ?', 'Qui suit la mise en œuvre de ces améliorations ?'],
  'non-conformites': ['Que faites-vous quand une règle que vous vous êtes fixée n’est pas appliquée ?', 'Comment en recherchez-vous la cause, et quelle trace gardez-vous des actions menées ?'],
  'certification': ['Visez-vous une certification ISO 56001, et à quelle échéance ?', 'Qu’en attendez-vous : reconnaissance externe, structuration interne ?'],
}

export const GENERIC_QUESTIONS: [string, string] = [
  'À quoi sert cette brique dans votre système ?',
  'Comment fonctionne-t-elle, et qui la fait vivre ?',
]

export const questionsFor = (defId: string | undefined): [string, string] =>
  (defId && QUESTIONS[defId]) || GENERIC_QUESTIONS
