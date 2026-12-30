# CAP CGE

Plateforme de culture générale et expression pour les étudiants de BTS.

Le projet rassemble les cours, les exercices et le suivi de progression, avec un club facultatif. Le code est organisé pour GitHub, Vercel et Neon. Les vidéos existantes restent dans un stockage privé Cloudflare R2.

> État : refonte en prévisualisation. Le raccordement Neon et la migration des comptes restent nécessaires avant mise en service. Les pages légales demandent les informations de l’éditeur. Aucun paiement n’est activé.

## Organisation

```text
apps/web/            Interface React et TypeScript
api/                 Point d’entrée Vercel
server/              Identité, autorisations, stockage et routes
database/migrations/ Migrations Postgres additives
scripts/             Construction, développement et contrôles
tests/               Tests des règles métier et des accès
docs/                Architecture, exploitation, sources et préservation
legacy/              Sources de production existantes conservées
archive/             Prototype historique, conservé dans Git
content/             Supports privés locaux, exclus de Git
```

## Démarrer

Node.js 22 ou 24 et npm sont nécessaires.

```sh
npm ci
npm run dev
```

Interface : `http://127.0.0.1:18890`. API locale : `127.0.0.1:18891`.

Sans configuration, le catalogue public et les pages de présentation fonctionnent ; les accès privés sont refusés explicitement. Les supports pédagogiques ne sont jamais servis depuis un répertoire public.

Copier `.env.example` vers un fichier local non suivi et renseigner les valeurs sur Vercel pour chaque environnement. La connexion utilise Neon Managed Better Auth et son code envoyé par courriel. Aucune clé ne doit commencer par `VITE_` ou être copiée dans le client.

## Contrôles

```sh
npm run check
npm run content:verify
```

`check` vérifie TypeScript, les règles sensibles et la construction. `content:verify` exige la copie locale privée : 44 cours, 459 passages, 2 159 exercices. La CI publique n’accède pas aux supports.

## Versions

- `main` : référence stable ; publication commerciale seulement après raccordements et réception.
- `preview` : intégration et essais. Les variables et données d’essai doivent être distinctes.
- Une évolution passe par un commit lisible et une demande de fusion. Aucune réécriture forcée d’historique.

L’historique initial est conservé. Le prototype du 15 octobre 2026 est archivé dans `archive/`. Les sources actives récupérées de l’hébergement privé sont préservées dans `legacy/`. Les fichiers sensibles et les profils ne sont pas importés dans le dépôt.

## Documentation

- [Architecture et limites](docs/architecture/DECISIONS.md)
- [Exploitation et mise en service](docs/EXPLOITATION.md)
- [Sécurité](SECURITY.md)
- [Sources officielles](docs/SOURCES_OFFICIELLES.md)
- [Préservation des fichiers](docs/preservation-manifest.json)

## Droits

Le dépôt public contient du code et des métadonnées ; il ne rend pas les cours, PDF, banques de réponses ou vidéos librement réutilisables. L’image de référence est fournie par le commanditaire ; les droits de redistribution doivent être confirmés avant publication commerciale. Les icônes Phosphor sont sous licence MIT ; Manrope sous SIL Open Font License. Le générateur QR historique conserve sa notice MIT.
