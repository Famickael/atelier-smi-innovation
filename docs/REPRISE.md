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

## Lot du 17/12 (nuit)
- Onglet Système : bloc « Principes » (8 principes reformulés, à cocher ; `principles` dans le modèle, transmis dans la ligne `meta`), panneau gauche « Éléments du système » retiré, bloc « Éléments à rattacher » en tête quand un élément n'a aucune exigence, pastilles d'éléments déplaçables par glisser-déposer.
- Barres flottantes fixes sur fond marine (`Dock`) : indicateurs réel et projection plus « Nouvel élément » (Système), indicateurs du portefeuille avec pictos plus « Nouvelle innovation » (Innovation).
- En-tête : indicateur Principes, nombre de projets en cours (décalé), onglets à égale distance du titre et des indicateurs, « X utilisateurs » à côté de l'enregistrement. Titre de l'onglet du navigateur : « EI Studio · Démarche Innovation ».
- Visite guidée (`Visite.tsx`, modèle Sismo) : proposition à la première ouverture, 10 étapes sur l'outil et sur la thématique, relance depuis la fenêtre du « ? ». Clé locale `ei-studio:visite`.
- Vocabulaire : « performances » et « surveillance » retirés. Mention de bas de page de l'onglet Management retirée. Note et bouton « Appliquer le processus type » sur une ligne.
- Essais : ne pas poser la clé de visite par `addInitScript` (avec une page `file://`, le stockage local est alors perdu au rechargement, de façon intermittente) ; fermer la proposition par un clic.
- Supabase : l'organisation « EI Team » n'est pas visible par le connecteur ; rien n'a été créé.

## Base partagée et notifications (17/12 matin)
- Projet Supabase `ei-studio` (organisation « EI Team », forfait gratuit, eu-west-3), URL et clé publique dans `src/config.ts`. Schéma appliqué (`supabase/schema.sql`).
- Notifications système, outil fermé compris : `public/sw.js`, `src/push.ts`, bouton dans le menu Compte, fonction `notify` (`supabase/functions/notify`), table `push_subs`. Événements signalés : nouvel élément, élément déployé, nouvelle innovation (détectés dans `Sync.push`). La clé privée de signature n'est que dans la base (`private.push_keys`).
- Non essayé contre la base réelle depuis la session (hôte non joignable, et la connexion appartient à l'utilisateur) : connexion, temps réel, présence, envoi d'une notification.
- La version raccordée exige une connexion : ne publier sur `gh-pages` qu'une fois les adresses inscrites dans `members`.
- Connexion par identifiant (17/12) : aucune adresse de messagerie n'est demandée. L'identifiant est complété par un domaine technique (`ID_DOMAIN` dans `src/config.ts`) pour le service de connexion ; la table `members` contient ces identifiants complétés. « Confirm email » doit être désactivé côté Supabase, aucun courriel ne pouvant être reçu.

## Lot du 17/12 (soir) : Studio ouvert à tous
- Nom : « Studio » (ex « EI Studio »). Les clés locales `ei-studio:*`, le nom du paquet et les fichiers d'image gardent l'ancien nom pour ne perdre aucune donnée.
- Accès sans connexion : arrivée sur l'onglet Innovation (portefeuille), en lecture seule (`readOnly` dans `ProjectsView`, fiche `ProjectRead`). Lecture par `loadPublicProjects` (`src/sync.ts`), relue au retour sur l'onglet du navigateur ; pas de temps réel pour un visiteur.
- Onglets Système et Management : cadenas pour un visiteur ; le clic ouvre la fenêtre de connexion sur fond flouté (`Login`, refermable : croix, Échap, clic hors fenêtre, « Revenir au portefeuille »). Après connexion, l'espace demandé s'ouvre. Adresse directe `#systeme` sans session : portefeuille + fenêtre de connexion.
- En-tête visiteur : seul l'indicateur Projets en cours et un bouton « Connexion » ; visite guidée réduite à ce qui est ouvert.
- Base : politique `items_public_projects` (lecture anonyme des lignes `pj:` seulement), en fin de `supabase/schema.sql`. Tant qu'elle n'est pas appliquée, le portefeuille public s'affiche vide.
- Vérifié : types, 11 tests, parcours navigateur 1440 et 390 px contre une base simulée. Non vérifié : base réelle (hôte bloqué depuis la session).
