# Mémo de reprise, EI Studio (16/12/2026)

## État
- Version 3 : refonte complète demandée après le rejet des versions précédentes (canevas libre, puis catalogue de briques). Nom : EI Studio (Études & Innovation).
- Trois espaces dans `src/App.tsx` : `StudioView` (système), `ProcessView` (processus, art. 8), `ProjectsView` (portefeuille).
- Modèle : `src/data/model.ts` (éléments, couverture, indicateurs, rattachement lexical sans IA), `src/data/process.ts` (étapes, méthodes, catégories, SRL, fiche projet), `src/data/glossary.ts` (définitions des infobulles), `src/data/clauses.ts` (43 exigences reformulées), `src/data/blocks.ts` (catalogue d'exemples).
- Infobulles : attribut `data-tip` + `TipLayer` (une bulle unique en position fixe, bornée à l'écran).
- Enregistrement : `src/storage.ts` (local, clé `ei-studio:v1`, reprise des anciennes clés) et `src/sync.ts` (Supabase, une ligne par élément, réponse, étape, projet ; ne transmet que ce que le poste a modifié ; resynchronisation au retour de connexion ; présence).
- Connexion : `src/components/Login.tsx`, fenêtre au-dessus de l'interface floutée ; inactive tant que `src/config.ts` est vide.

## Vérifié
- `tsc`, 11 tests Vitest, parcours Playwright sur grand écran et mobile (création, rattachement, statuts, infobulles, processus, portefeuille, persistance), aucune erreur console.
- Relecture par deux agents (parcours UI ; métier et code) : corrections intégrées.

## Non vérifié
- Connexion, temps réel à deux et présence : la base Supabase n'est pas créée, le code n'a jamais tourné contre une vraie base.
- Infobulles et glisser-déposer au toucher sur appareil réel ; lecteur d'écran.

## Décisions et limites
- Dépôt public : jamais le texte de la norme, du livre AFNOR ni du jeu ; pas de nom de personne ni d'adresse.
- Mots imposés : projection, réel, résilience ; statuts Envisagé, En conception, En déploiement, Déployé.
- Indicateurs et pondérations : estimations propres à l'outil, sans valeur normative.
- Charte graphique de l'organisme : non publique, non appliquée. Toutes les couleurs passent par les variables de `src/styles.css`.
- Restent ouverts : mot de passe oublié, retrait d'un membre depuis l'interface, historique des modifications, suppression par fenêtre native.
