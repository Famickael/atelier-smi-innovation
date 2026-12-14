# Mémo de reprise · Atelier SMI

État au 14/12/2026, version 1.0.0.

## Ce qui existe

- Application mono-page sans serveur (React 18, TypeScript, Vite, React Flow 12). `npm run build` produit `dist/index.html`, fichier unique.
- Quatre vues : Canvas, Assistant, Conformité ISO 56001, Présentation.
- Référentiel : 43 articles et sous-articles (4 à 10) avec attendus et points de contrôle reformulés, 47 briques avec outils types, 8 principes, famille ISO 56000.
- Assistant sans API : parcours de déploiement en six étapes, règles de cohérence, outils à créer, briques exigées absentes, prompts à copier.
- Persistance : `localStorage` (clé `atelier-smi:v1`), export et import JSON.

## Invariants

- Outil stratégique et macro : on décrit le système, jamais les projets, sprints ou idées. L'outil ne juge pas le contenu saisi.
- Aucun appel réseau, aucune API d'IA.
- Le texte de la norme n'est jamais recopié : uniquement des reformulations (dépôt public). Les intitulés d'articles suivent la version française.
- Couverture : seules les briques « exigées » comptent ; un article prend le niveau de sa brique exigée la moins avancée ; les autres briques « contribuent ».
- La sélection a une seule source de vérité : `node.selected` de React Flow. Les panneaux hors canvas portent la classe `nokey` pour que Suppr et Retour arrière n'y suppriment rien.

## Batterie de tests

1. `npx tsc --noEmit`
2. `npm test` (16 tests Vitest : cohérence du référentiel, couverture, assistant, parcours, import)
3. `npm run build`
4. Vérification navigateur avec Playwright sur `dist/index.html` : sélection et clavier, modèles et recadrage, recherche, conformité, parcours, débordement des diapositives à 1440 et 1024 px, mobile 390 px.

## Mise en ligne

GitHub Pages sert la branche `gh-pages`, qui ne contient que `index.html` (copie de `dist/index.html`). Après un build : copier le fichier sur cette branche et pousser.

## Revue par agents du 14/12/2026

Trois relectures indépendantes (code, justesse normative contre la norme, parcours utilisateur). Corrigé : suppression accidentelle au clavier, désynchronisation fiche et sélection, import sans confirmation, diapositives tronquées, impression, recadrage, mobile, calcul de couverture, une vingtaine de précisions normatives.

## Non traité, à arbitrer

- Rôles ARIA `tab` et `radio` sans navigation aux flèches (tout reste atteignable avec Tab).
- Pas d'annulation (Ctrl+Z).
- Apostrophes droites et courbes mélangées dans les textes.
- Glisser-déposer depuis la bibliothèque non vérifié sous Firefox (le clic fonctionne).
- Sur mobile, le canvas reste peu confortable : l'outil est pensé pour un écran d'ordinateur.
- Quatre passages de la norme illisibles dans le scan (un alinéa du 8.2, un du 9.1.1, la fin de la note du 4.3.1, quelques lignes du 0.1) : points de contrôle correspondants à relire sur le document papier.

## Pistes

- Export PowerPoint ou image du canvas.
- Plusieurs systèmes enregistrés (scénarios).
- Zones ou couloirs visuels par domaine sur le canvas.
- Mode « preuves » : rattacher à chaque article l'emplacement de l'information documentée.
