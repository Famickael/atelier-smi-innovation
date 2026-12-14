# Mémo de reprise · IM Studio

État au 14/12/2026, version 2.0.0 (refonte de l'Atelier SMI 1.0).

## Ce qui existe

- Application mono-page sans serveur (React 18, TypeScript, Vite). `npm run build` produit `dist/index.html`, fichier unique. React Flow a été retiré.
- Quatre vues : Studio, Assistant, Conformité ISO 56001, Présentation.
- Studio : catalogue en onglets verticaux (un par niveau), zone centrale à cinq niveaux servant de zones de dépôt, fiche de brique à droite.
- Phases Design, Build, Run avec bandeau de jauges (conformité, quatre indicateurs). Avancer passe par une revue (`GateModal`), reculer est libre.
- Référentiel : 43 articles et sous-articles, 47 briques avec outils types, effort et impact par brique (`impacts.ts`).
- Persistance : `localStorage` (clé `im-studio:v2`, reprise automatique de `atelier-smi:v1`), export et import JSON, migration des fichiers de la version 1.

## Invariants

- Outil stratégique et macro : on décrit le système, jamais les projets, sprints ou idées. L'outil ne juge pas le contenu saisi.
- Aucun appel réseau, aucune API d'IA.
- Dépôt public : le texte de la norme n'est jamais recopié, uniquement des reformulations. Aucun contenu du jeu « L'Année de l'Innovation® » n'est reproduit ; seuls les quatre indicateurs en sont inspirés, avec des valeurs estimées par IM Studio.
- Une brique du catalogue se range toujours dans son niveau ; seule une brique libre va dans le niveau où elle est déposée.
- Couverture : seules les briques « exigées » comptent ; un article prend le niveau de sa brique exigée la moins avancée.
- Conformité du design = articles couverts par une brique retenue. Conformité réelle = articles dont les briques sont en place.
- Indicateurs : 100 % = toutes les briques exigées. Potentiel = briques retenues ; réalisé = briques en place.
- Charte reprise de Talent Studio : encre #282A32, bleu #4C79AF, vert #669E66, rouge #CC334D, violet #5C4BB9, ambre #C25700, Arial, vouvoiement.

## Batterie de tests

1. `npx tsc --noEmit`
2. `npm test` (21 tests Vitest : référentiel, couverture, assistant, parcours, import et migration, niveaux, indicateurs, revue de design, rendez-vous)
3. `npm run build`
4. Vérification navigateur avec Playwright sur `dist/index.html` : ajout par clic, glisser-déposer, brique libre, revue de design, passage en Build puis en Run, rendez-vous, journal, autres vues, persistance, modèle complet, débordement à 1440, 1024 et 390 px.

## Mise en ligne

GitHub Pages sert la branche `gh-pages`, qui ne contient que `index.html` (copie de `dist/index.html`). Après un build : copier le fichier sur cette branche et pousser.

## Non traité, à arbitrer

- Les valeurs d'effort et d'impact des briques sont une première estimation.
- La refonte 2.0 n'a pas été relue par des agents indépendants (la 1.0 l'avait été).
- Pas d'annulation (Ctrl+Z). Pas de réordonnancement manuel des briques dans un niveau.
- Rôles ARIA `tab` et `radio` sans navigation aux flèches.
- Glisser-déposer non vérifié sous Firefox ni au doigt sur mobile (le clic fonctionne partout).
- Quatre passages de la norme illisibles dans le scan (un alinéa du 8.2, un du 9.1.1, la fin de la note du 4.3.1, quelques lignes du 0.1).

## Pistes

- Aléas à la manière du jeu : simuler un départ, une coupe budgétaire, et voir quelles briques protègent le système.
- Export PowerPoint. Plusieurs systèmes enregistrés (scénarios).
- Mode « preuves » : rattacher à chaque article l'emplacement de l'information documentée.
