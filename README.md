# IM Studio

**Innovation Management Studio** : concevoir, construire et faire tourner un **système de management de l'innovation** (SMI), aligné sur la structure de l'ISO 56001:2024.

Outil personnel, de niveau stratégique : on y décrit les briques du système (politique, stratégie, portefeuille, processus, etc.), pas les projets eux-mêmes.

## Ce que fait l'outil

- **Studio** : un catalogue de 47 briques rangé en onglets sur le côté, et une zone centrale à cinq niveaux (cap stratégique, planification, ressources et soutien, réalisation, pilotage et progrès). On pioche une brique, on la dépose : elle se range dans son niveau. Les briques exigées par la norme et non retenues apparaissent en pointillé.
- **Trois phases**, affichées en haut :
  - *Design* : choisir et décrire les briques. La validation ouvre une revue : pourcentage de conformité à l'ISO 56001, faiblesses majeures et mineures, impact attendu sur quatre indicateurs (idées, vitesse, valeur, résilience).
  - *Build* : pour chaque brique, outils à créer, responsable, échéance, avancement.
  - *Run* : état de fonctionnement des briques, rendez-vous récurrents du système, journal d'amélioration.
- **Assistant** : suggestions de briques et d'outils calculées par une base de règles embarquée. Aucun appel à une API. Des boutons préparent un prompt à coller dans Claude.
- **Conformité ISO 56001** : couverture des 43 articles et sous-articles 4 à 10, export Markdown, impression.
- **Présentation** : diaporama du SMI construit, en version direction ou grand public.

Les données restent dans le navigateur (stockage local) et s'exportent en JSON.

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
- `src/data/logic.ts` : modèles, couverture, indicateurs, revue de design, suggestions, prompts.
- `src/components/` : vues.

La branche `gh-pages` contient le fichier construit, servi par GitHub Pages.

## Avertissements

Les attendus et points de contrôle sont des reformulations de travail. Ils ne remplacent ni le texte de l'ISO 56001:2024, à se procurer auprès de l'AFNOR ou de l'ISO, ni un audit. Le texte de la norme n'est pas reproduit dans ce dépôt.

Les quatre indicateurs s'inspirent du mécanisme du jeu « L'Année de l'Innovation® » (Innovation Way). Les valeurs d'effort et d'impact attribuées aux briques sont des estimations propres à IM Studio ; aucun contenu du jeu n'est reproduit.
