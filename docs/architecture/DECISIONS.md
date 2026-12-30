# Décisions d’architecture — 30 décembre 2026

## Décisions du commanditaire

GitHub, Vercel et Neon imposés pour la refonte. Préserver tout travail et tout historique. Prévisualisation pour les essais, référence main stable. Code de connexion reçu par courriel. Nouvelle administration pour piloter le site et préparer l’activité. Futurs agents à raccorder explicitement. Aucune contrelecture externe pour cette mission. Travail sur D uniquement.

## Structure retenue

Une application React/Vite, une fonction Vercel et Postgres Neon. Les domaines du moteur actuel sont réutilisés pour conserver les règles validées : deux essais, indices, gains, crédits, classements volontaires et collecte bêta. Les 44 vidéos déjà présentes restent dans R2 privé ; Le contrôle d’accès et la signature sont préparés ; le raccordement vidéo de la nouvelle plateforme reste à terminer. Aucun transfert de 8,86 Go inutile.

`legacy/` contient les sources récupérées. `server/legacy-profile.mjs` adapte l’état à Neon. Les données pédagogiques exactes sont séparées des sources publiques et leur manifeste permet de contrôler la préservation. Le prototype Git historique est déplacé dans `archive/` et reste récupérable à son commit d’origine.

## Pourquoi conserver un adaptateur de stockage

La première migration porte les contrats et règles existants, sans réécrire tous les calculs. Une transaction Postgres avec verrou consultatif conserve les écritures atomiques du pilote. Le contenu applicatif est stocké en JSONB dans `app_kv`, les identités et rôles dans `app_accounts` et les actes administratifs dans `app_audit`.

Ce verrou global convient à un petit pilote, pas à une promesse de montée en charge illimitée. Avant ouverture large : mesurer concurrence et volume, séparer les états par compte, puis produire le classement à partir d’un agrégat. La structure ne doit pas être présentée comme une architecture éprouvée à grande échelle.

## Identité et migration

Un identifiant Neon vérifié correspond à un compte applicatif. Un nouvel inscrit est étudiant. Les profils et progrès Cloudflare ne sont pas migrés automatiquement. Prévoir un export contrôlé, l’association explicite de chaque ancien profil et une comparaison avant toute modification en ligne. Ne jamais associer un compte sur le seul pseudonyme.

## Coûts et capacité

L’offre Hobby Vercel en vigueur réserve son usage au personnel/non commercial. Le compte consulté est Hobby. Aucun changement de formule n’est effectué. Une exploitation commerciale doit disposer de l’offre adéquate. Neon Free et R2 ont des limites ; aucun coût zéro illimité n’est promis. Les appels IA payants ne sont pas activés par cette refonte.

## Administration et agents

Le tableau admin lit les comptes et les services réellement raccordés, permet suspension/réactivation des étudiants et conserve un journal. Les revenus ne sont pas simulés ; aucun service de paiement n’est raccordé. L’espace agents indique l’absence de connexion. Le protocole futur devra prévoir identité dédiée, autorisations limitées et révocation ; aucune clé d’administration universelle n’est créée.

## Graphisme

Référence : image fournie dans le fil. Fond lavande, cadre blanc arrondi, barre violette, cartes denses, trois entrées et panneau de méthode. Manrope remplace une police non identifiable à partir de la seule capture. Les trois illustrations proviennent de la référence et restent soumises à confirmation des droits. Le contenu est adapté aux cours et aux actions du BTS. Sur téléphone, les cartes passent dans un ordre de lecture vertical.

Administration complétée : tâches d’activité persistantes ; création et révocation d’accès agent de lecture globale, expiration à 30 jours, clé affichée une seule fois et empreinte seule stockée. Aucun agent connecté automatiquement.

## Raccordements vérifiés sur preview

Neon est maintenant connecté : projet dédié, branche preview isolée, Auth courriel et six tables applicatives. Les supports privés sont dans un bucket Neon lié à cette branche ; 247 objets, 97 292 477 octets, empreintes et tailles contrôlées. Les PDF sont fournis après contrôle de session par adresse temporaire. Aucun compte réel, progression ni profil de l’ancien site n’a été importé. La branche main Neon reste sans migration applicative. Le relais vidéo Cloudflare distinct n’a pas été créé : le connecteur dispose de la lecture, sa tentative d’écriture répond 403.
