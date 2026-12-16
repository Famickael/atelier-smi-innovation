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

## Lot du 16/12/2026 (soir) : parenté avec Sismo

- En-tête repris de Sismo : bloc de marque marine qui déborde, logo « ei studio » (double losange jaune, `src/components/Logo.tsx`), trois onglets en pilule avec compteurs et bouton « ? ». L'intitulé du système n'est plus affiché sous le titre (la donnée `name` est conservée).
- Défilement de Sismo placé sur le côté (`src/components/SideScroll.tsx`) : piste fine, curseur marine que l'on fait glisser, deux flèches rondes ; barre native masquée. Sur téléphone, défilement natif.
- Fiche en fenêtre unique (`src/components/Fenetre.tsx`) : barre de titre marine avec étiquettes, quatre coins de 16 px, Échap ferme. Une seule fenêtre à la fois, ni réduction ni dock. L'élément sélectionné porte un liseré jaune de 3 px.
- Projection des indicateurs en aplat lavande (plus de hachures, conformément à la charte).
- Maquettes Figma : fichier « EI Studio » (pages Logo et Écrans, variables de couleur), dans l'espace Figma du propriétaire.
- Vérifié : types, 11 tests, parcours navigateur 1440 et 390 px, 0 erreur console. Non vérifié : lien publié, tactile réel, lecteur d'écran, tout ce qui touche à la base partagée.

## Lot du 17/12/2026 : survols, indicateurs, partage, questions

- Bulles : délai de 1,2 s au survol (immédiat au clavier et au toucher), sans répétition du libellé survolé (`sansTitre` dans `Tip.tsx`), titre jaune facultatif (`data-tip-title`).
- Indicateurs : cinq pictos colorés avec le réel en %, dans l'en-tête, sur les trois onglets, explication au survol. Sur l'espace Système, le détail (barres, réel et projection) est en relief au bas de l'écran.
- Favicon, icônes d'application, manifeste et image de partage dans `public/` (générés par script à partir du symbole ; l'adresse de l'image de partage dans `index.html` est à mettre à jour si le dépôt est renommé).
- Police de titre Montserrat embarquée (`src/assets`, licence OFL).
- Nouvel élément : après la saisie libre, questions facultatives (statut, responsabilité, ressources, documentation, mesure, revue ; chapitre concerné si aucun rattachement n'est reconnu). Le rattachement proposé reste un lexique, sans IA.
