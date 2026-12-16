# Mémo de reprise · IM Studio

État au 14/12/2026, version 2.1.

## Historique des partis pris

- 1.0 « Atelier SMI » : canevas libre (React Flow). Rejeté : on ne voyait pas ce qui était ou non dans le système.
- 2.0 : catalogue latéral, zone centrale à niveaux, phases Design, Build, Run avec revue de passage, onglet Assistant. Rejeté : phases et assistant jugés inutiles, briques manquantes affichées au centre jugées redondantes avec le catalogue.
- 2.1 (actuelle) : pas de phases, pas d'assistant. Le centre ne contient que les briques ajoutées, le catalogue que celles qui restent. Un questionnaire s'ouvre à chaque ajout. Chaque brique est à faire, en cours ou en run. Indicateurs : projection hachurée, réel en couleur.

## Ce qui existe

- Application mono-page sans serveur (React 18, TypeScript, Vite). `npm run build` produit `dist/index.html`, fichier unique.
- Trois vues : Studio, Couverture ISO 56001, Présentation. Bandeau d'indicateurs permanent, fenêtre « Faiblesses du système ».
- Référentiel : 43 articles, 47 briques avec outils types, deux questions par brique (`questions.ts`), effort et impact par brique (`impacts.ts`).
- Persistance : `localStorage` (clé `im-studio:v2`), fichier JSON, reprise des fichiers de la version 1. Les champs `phase`, `rituals`, `journal`, `health` restent dans le format mais n'ont plus d'écran.

## Invariants

- Outil stratégique et macro : on décrit le système, jamais les projets. L'outil ne juge pas le contenu saisi. Aucun appel réseau.
- Dépôt public : aucun texte de la norme, aucun contenu du jeu « L'Année de l'Innovation® », aucun nom de personne ou d'entreprise.
- Une brique du catalogue se range toujours dans son niveau ; une brique libre dans le niveau où elle est déposée.
- Couverture : seules les briques exigées comptent ; un article prend l'état de sa brique exigée la moins avancée ; il n'est « en run » que si toutes les briques exigées qui le portent sont présentes. Ajouter une brique ne fait donc jamais reculer le réel.
- Le mot « conformité » n'est pas employé pour le pourcentage : c'est une couverture déclarative.
- Indicateurs : 100 % = toutes les briques exigées. Projection = briques ajoutées ; réel = briques en run.
- Vocabulaire voulu par l'utilisateur : « en run », « projection », « réel ».
- Charte reprise de Talent Studio, vouvoiement.

## Batterie de tests

1. `npx tsc --noEmit`
2. `npm test` (24 tests Vitest)
3. `npm run build`
4. Parcours Playwright sur `dist/index.html` : ajout par clic et par glisser, questionnaire, annulation, passage en run, fiche, brique libre, faiblesses, autres vues, persistance, modèle complet, clavier (focus piégé, Échap), débordement des diapositives, largeurs 1440, 1024 et 390 px.

## Relecture par trois agents (14/12/2026)

Designer UI/UX, responsable innovation, spécialiste ISO 56001. Appliqué : reformulation d'environ 25 questions, règle du réel qui ne recule plus, « couverture » à la place de « conformité » avec avertissement, exigences absentes classées majeures, dix règles de cohérence ajoutées, intitulés de trois niveaux, présentation par niveaux avec feuille de route, projection hachurée, focus piégé et Échap, retours après action, ajustement de onze valeurs d'impact.

Écarté ou laissé à arbitrer :
- Renommer « en run », « résilience », « projection » (ce sont les mots de l'utilisateur).
- Plafonner à « en cours » un article à information documentée sans outil coché.
- Article 4.4 évalué sur le système entier.
- Repli du bandeau d'indicateurs sur mobile ; fiche qui recouvre le centre à 1024 px.
- Calendrier des instances et vue par semestre.
- Limiter le questionnaire à l'état et au responsable.

## Passe de design (16/12/2026)

Appliquée avec les skills installés (critique de design et audit d'accessibilité du plugin Design d'Anthropic, skill personnel « site propre »). La charte existante prime ; seuls les contrôles ont été appliqués.

- Toutes les couleurs passent par des variables dans `:root` de `src/styles.css` ; 87 règles mortes retirées.
- Contrastes AA mesurés sur six écrans (script Playwright) : aucun échec restant. Bleu d'action assombri (#3B6392), vert, ambre et rouge de texte assombris.
- Texte de 12 px au minimum, corps à 15 px, champs à 16 px sur mobile. Écart assumé au socle (16 px) : surface dense de type « agir ».
- Une seule famille d'icônes en SVG (`components/Icon.tsx`) ; plus d'emoji ni de caractère en guise d'icône.
- Plus de barre colorée sur un seul côté des blocs arrondis : bordure complète et en-tête teinté.
- Clavier : flèches dans les onglets et les groupes de choix, titre de page pour lecteurs d'écran, cibles de 44 px sur mobile, `prefers-reduced-motion`.

## Mise en ligne

GitHub Pages sert la branche `gh-pages`, qui ne contient que `index.html` (copie de `dist/index.html`).

## Non vérifié

- Glisser-déposer sous Firefox et au doigt ; lecteur d'écran ; impression.
- Quatre passages de la norme illisibles dans le scan (un alinéa du 8.2, un du 9.1.1, la fin de la note du 4.3.1, quelques lignes du 0.1).
