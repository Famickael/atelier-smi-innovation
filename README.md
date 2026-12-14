# IM Studio

**Innovation Management Studio** : concevoir, construire et faire tourner un **système de management de l'innovation** (SMI), aligné sur la structure de l'ISO 56001:2024.

Outil personnel, de niveau stratégique : on y décrit les briques du système (politique, stratégie, portefeuille, processus, etc.), pas les projets eux-mêmes.

## Ce que fait l'outil

- **Studio** : à gauche, le catalogue des briques qui restent à ajouter, rangé en onglets par niveau. Au centre, votre système : cinq niveaux (cap stratégique, choix et organisation, moyens, de l'idée au déploiement, pilotage et progrès) qui ne contiennent que les briques ajoutées.
- **Questionnaire à l'ajout** : chaque brique piochée ou déposée ouvre quelques questions pour décrire comment elle existe dans l'entreprise (état, deux questions propres à la brique, responsable, échéance, outils déjà en place).
- **Trois états par brique** : à faire, en cours, en run.
- **Indicateurs** (idées, vitesse, valeur, résilience, couverture ISO 56001) : la projection apparaît en hachuré dès l'ajout d'une brique ; le réel passe en couleur quand la brique est en run.
- **Faiblesses du système** : niveaux vides, exigences non couvertes, incohérences entre briques.
- **Couverture ISO 56001** : les 43 articles et sous-articles 4 à 10, export Markdown, impression. C'est un auto-positionnement, pas une déclaration de conformité.
- **Présentation** : diaporama du système par niveau, feuille de route, version direction ou grand public.

Aucun appel à une API ni à une IA. Les données restent dans le navigateur (stockage local) et s'enregistrent dans un fichier.

## Développement

```bash
npm install
npm run dev      # serveur local
npm test         # tests unitaires (Vitest)
npm run build    # produit dist/index.html, fichier unique et autonome
```

Pile : React 18, TypeScript, Vite.

- `src/data/clauses.ts` : structure de la norme, niveaux du système, attendus et points de contrôle reformulés.
- `src/data/blocks.ts` : catalogue des briques et de leurs outils types.
- `src/data/impacts.ts` : effort et contribution de chaque brique aux quatre indicateurs.
- `src/data/questions.ts` : questions posées à l'ajout de chaque brique.
- `src/data/logic.ts` : modèles, couverture, indicateurs, faiblesses, prompts.
- `src/components/` : vues.

La branche `gh-pages` contient le fichier construit, servi par GitHub Pages.

## Avertissements

Les attendus et points de contrôle sont des reformulations de travail. Ils ne remplacent ni le texte de l'ISO 56001:2024, à se procurer auprès de l'AFNOR ou de l'ISO, ni un audit. Le texte de la norme n'est pas reproduit dans ce dépôt.

Les quatre indicateurs s'inspirent du mécanisme du jeu « L'Année de l'Innovation® » (Innovation Way). Les valeurs d'effort et d'impact attribuées aux briques sont des estimations propres à IM Studio ; aucun contenu du jeu n'est reproduit.
