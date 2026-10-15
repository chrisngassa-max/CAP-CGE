# CAP CGE — prototype d’interface

Site d’apprentissage asynchrone pour les étudiants de BTS en Culture générale et expression.
**Prototype de démonstration** : contenus fictifs, dictée simulée, aucune donnée transmise.

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir <http://127.0.0.1:5174/>. Le serveur écoute uniquement en local.

Autres commandes : `npm run build` (version de production dans `dist/`), `npm run typecheck`.

## Écrans

| Adresse | Écran |
| --- | --- |
| `#/` | Accueil public |
| `#/cours` | Espace élève : reprendre, progression, sommaire |
| `#/cours/s1` | Section : vidéo, passages, PDF, bouton « Commencer les exercices » |
| `#/cours/s1?passage=s1p2` | Section avec le passage d’un exercice mis en évidence |
| `#/cours/s1/exercice/1` | Exercice (une question à la fois) |
| `#/professeur` | Relecture professeur (démonstration, sans authentification) |

## Organisation du code

```
src/
  styles/tokens.css     variables de design (couleurs vérifiées AA, typographie, espacements)
  styles/base.css       styles de base, focus visible, lien d’évitement
  styles/components.css boutons, badges, champs, en-tête, messages
  styles/pages.css      mise en page de chaque écran
  data/types.ts         modèle de contenu (sections, passages, exercices, propositions)
  data/course.ts        COURS FICTIF de démonstration
  data/proposals.ts     PROPOSITIONS FICTIVES pour la relecture
  lib/api.ts            futurs points de connexion serveur (tout est simulé ici)
  lib/store.ts          sauvegarde locale de la démonstration
  lib/router.ts         navigation par ancre (#/…)
  components/AnswerField.tsx  champ « Écrire / Dicter » et dictée simulée
  pages/…               Accueil, Espace élève, Section, Exercice, Relecture professeur
```

## Système de design

- Fond ivoire `#F7F5EF`, surfaces blanches, vert profond `#174C3C` pour les actions.
- L’ocre sert au texte en `#8A5418` (5,7:1 sur ivoire). `#C98A3A` est réservé à la décoration.
- Titres en Lora, interface en Source Sans 3. Les polices sont incluses dans le projet.
- Boutons de 48 px de haut (44 px minimum), focus visible sur tout l’écran, `prefers-reduced-motion` respecté.
- Un statut est toujours donné par une icône **et** un texte, jamais par la couleur seule.
- Aucun défilement horizontal à 375 px.

## Fonctions simulées

- **Vidéos et PDF** : absents, avec l’état « Support de démonstration non fourni ». Aucun faux lecteur.
- **Dictée** : aucun micro n’est utilisé et aucun audio n’est envoyé. Le texte affiché porte la mention « Transcription simulée — démonstration ».
  Un menu permet d’essayer les états : texte reconnu, absence de parole, erreur.
  Flux : enregistrer ou importer → transcrire → relire et corriger → utiliser ce texte → valider.
  Le texte s’ajoute par défaut ; le remplacement demande un choix explicite.
- **Commentaire audio professeur** : simulé, aucun son capté.
- **Propositions de relecture** : inventées. Elles ne viennent pas du moteur Qwen.

## Futurs points de connexion (`src/lib/api.ts`)

- `POST /api/transcriptions` : envoie **seulement l’audio**, jamais la question, le corrigé ou les éléments attendus.
  La clé OpenAI reste un secret côté serveur. Une transcription ne valide jamais une réponse.
- `GET /api/cours/:id` : export du cours validé par le professeur.
- `POST /api/reponses` : sauvegarde des réponses. Les comptes restent à prévoir.
- `POST /api/relecture/:id` : décision du professeur.

## Limites de sauvegarde

Les réponses et les décisions sont enregistrées dans le `localStorage` **de ce navigateur uniquement**,
sous la clé `capcge-demo-v1`. Il n’y a ni compte, ni sauvegarde entre appareils, ni serveur.

Pour réinitialiser, utiliser le bouton « Réinitialiser la démonstration » en pied de page, ou la console du navigateur :

```js
localStorage.removeItem('capcge-demo-v1'); location.reload();
```

## Avant un usage avec une classe

Il faudra mettre en place les comptes, la sauvegarde serveur des réponses, l’hébergement HTTPS (nécessaire au micro sur mobile),
la gestion des secrets et la durée de conservation des données. Il faudra aussi tester sur de vrais téléphones.
