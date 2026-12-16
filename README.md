# EI Studio

Outil de travail de l'équipe Études & Innovation pour concevoir et piloter un système de management de l'innovation selon l'ISO 56001:2024. Trois espaces :

1. **Système de management de l'innovation** : les chapitres 4 à 10 et leurs 43 exigences au centre ; à gauche, les éléments du système créés librement (« + Nouvel élément »), rattachés aux exigences ; une fiche par élément (statut Envisagé, En conception, En déploiement, Déployé ; rôles, informations documentées, ressources, surveillance, revue) ; couverture et quatre indicateurs en projection et en réel.
2. **Management de l'innovation** : définition du processus d'innovation, sur les cinq étapes de la partie Réalisation (art. 8.3.2 à 8.3.6) : finalité, activités, livrables, critères de passage, instance de décision, méthodes et outils.
3. **Projets d'innovation** : portefeuille positionné sur les étapes du processus, avec catégorie, niveau de maturité sociétale (SRL, d'après l'échelle d'Innovation Fund Denmark, reformulée) et fiche projet.

Des infobulles donnent définitions et repères au survol. Chaque modification est enregistrée automatiquement (indicateur en haut à droite).

Les exigences et définitions sont des reformulations de travail : elles ne se substituent ni au texte de la norme ni à un audit.

## Développement

```
npm install
npm run dev      # serveur local
npm test         # tests unitaires
npm run build    # dist/index.html, fichier unique
```

Pile : React 18, TypeScript, Vite, build mono-fichier. La page publiée est la branche `gh-pages` (copie de `dist/index.html`).

## Partage en temps réel (facultatif)

Sans configuration, l'outil enregistre sur l'appareil. Pour la connexion et le travail à plusieurs en temps réel :

1. Créer un projet Supabase et y exécuter `supabase/schema.sql`.
2. Dans Authentication, laisser « Confirm email » activé et ajouter l'adresse du site aux URL de redirection.
3. Inscrire la première adresse autorisée dans la table `members` (les suivantes s'ajoutent depuis le menu Compte).
4. Renseigner l'URL et la clé publique du projet dans `src/config.ts`, puis reconstruire.

Voir `docs/REPRISE.md` pour l'état du projet et les décisions.
