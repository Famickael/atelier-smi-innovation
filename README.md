# Atelier SMI

Atelier visuel pour concevoir, piloter et expliquer un **système de management de l'innovation** (SMI), aligné sur la structure de l'ISO 56001:2024.

Outil personnel, de niveau stratégique : on y décrit les briques du système (politique, stratégie, portefeuille, processus, etc.), pas les projets eux-mêmes.

## Ce que fait l'outil

- **Canvas** : bibliothèque de 47 briques à glisser-déposer, marquées exigées par l'ISO 56001, recommandées ou facultatives. Briques libres, liens entre briques, trois modèles de départ.
- **Fiche de brique** : explication en langage simple, articles de la norme concernés avec points de contrôle, avancement, responsable, note libre, éléments (par exemple « Critères de validation des projets »).
- **Assistant** : suggestions d'outils à créer et de briques manquantes, calculées par une base de règles embarquée. Aucun appel à une API. Des boutons préparent un prompt à coller dans Claude pour aller plus loin.
- **Conformité ISO 56001** : couverture des 43 articles et sous-articles 4 à 10, export Markdown, impression.
- **Présentation** : diaporama du SMI construit, en version direction ou grand public, plein écran et impression PDF.

Les données restent dans le navigateur (stockage local) et s'exportent en JSON.

## Développement

```bash
npm install
npm run dev      # serveur local
npm test         # tests unitaires (Vitest)
npm run build    # produit dist/index.html, fichier unique et autonome
```

Pile : React 18, TypeScript, Vite, React Flow (`@xyflow/react`).

- `src/data/clauses.ts` : structure de la norme, attendus et points de contrôle reformulés.
- `src/data/blocks.ts` : bibliothèque des briques et de leurs outils types.
- `src/data/logic.ts` : modèles, couverture, moteur de suggestions, prompts, rapport.
- `src/components/` : vues.

La branche `gh-pages` contient le fichier construit, servi par GitHub Pages.

## Avertissement

Les attendus et points de contrôle sont des reformulations de travail. Ils ne remplacent ni le texte de l'ISO 56001:2024, à se procurer auprès de l'AFNOR ou de l'ISO, ni un audit. Le texte de la norme n'est pas reproduit dans ce dépôt.
