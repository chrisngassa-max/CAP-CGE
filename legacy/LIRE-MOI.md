# CAP CGE · Hébergement privé

## Accès personnel

Depuis le PC de Christian, ouvrir **Mon-QR-CAP-CGE.cmd**. Le QR qui s’affiche sert une seule fois pendant 30 minutes. Le générer à nouveau remplace le précédent. Sur le téléphone, scanner le code dans le navigateur habituel puis enregistrer [l’adresse permanente](https://cap-cge-prive.ebergement-prive.workers.dev/) comme favori. La session dure au maximum 30 jours. Le PC n’est nécessaire que pour émettre une nouvelle invitation. Déconnexion et suppression des cookies imposent de se réassocier.

Ce QR ouvre le compte professeur. Ne pas le transmettre à un élève. La clé permanente se trouve dans le trousseau Windows du profil qui a réalisé le déploiement. Seule son empreinte est fournie au Worker. Conserver l’accès au compte Cloudflare pour permettre une rotation depuis un nouveau poste. Ne jamais placer le fichier de configuration local, les clés ou les liens privés dans les documents de suivi.

## Comptes étudiants

Depuis le compte professeur, ouvrir [Comptes étudiants](https://cap-cge-prive.ebergement-prive.workers.dev/#etudiants). Pour tester, utiliser Pilote A ou Pilote B. Pour créer un autre compte, choisir un pseudonyme distinct sans nom complet ni e-mail.

1. Cliquer sur **Inviter**. Scanner le QR dans un autre navigateur ou ouvrir le lien copié sur un autre appareil. Chaque invitation est valable 30 minutes et sert une seule fois. La remplacer annule la précédente.
2. Le compte conserve la position vidéo, les essais, les aides, les points et les achats simulés. Jusqu’à cinq sessions de 30 jours partagent la progression du même compte. Pour reconnecter un étudiant, utiliser **Inviter** sur son compte existant.
3. **Suspendre** coupe les sessions et annule le QR en attente. L’étudiant peut encore voir les données déjà chargées. **Réactiver** puis **Inviter** permet de retrouver la progression. **Exporter** télécharge les résultats au format JSON sans identifiant de session. La suppression définitive exige de suspendre le compte puis de saisir son pseudonyme.

Tests du 27 décembre 2026 avec comptes fictifs en local et sur le site hébergé. Création, doublons, QR et lien, refus des accès professeur aux étudiants, cloisonnement des points, des réponses et des fiches, reprise sur un autre appareil, suspension et suppression testés. Un premier chargement distant de la gestion a dépassé le délai. Le scénario complet a réussi au second passage. Aucun test de charge de classe entière ni restauration d’une sauvegarde externe.

## Contenu

- 44 séances, 44 PDF, 2 159 exercices, indices, deux essais, points, accessoires et boutique simulée.
- Les 44 vidéos sont diffusées depuis le stockage R2 privé cap-cge-test depuis le 27 décembre 2026. La première vidéo est inchangée. Les 43 suivantes sont des copies mobiles 720p H.264 à 15 images par seconde, audio AAC mono, index en tête. Les MP4 originaux restent sur le disque D pour le pilote local.
- Nouvelle progression personnelle dans un Durable Object SQLite. Les réponses et points de la démonstration locale restent sur le PC. Le pilote en ligne utilise la recherche par mots dans le cours. L’API DeepSeek du compagnon reste sur le PC.
- Aucun domaine personnalisé ni achat d’abonnement. Vérifier les quotas, la restauration, les droits de diffusion et les conditions de traitement des données avant ouverture à une classe.

## Maintenance

Le code Worker est dans worker.js et sa configuration dans wrangler.jsonc. prepare.py génère les ressources à partir de Pilote-Express et du dossier EC. Les fichiers sous assets/private ne doivent être servis que via les routes autorisées du Worker. Toujours garder run_worker_first actif. Ne pas publier le dossier assets seul.

Préparer avec Python puis vérifier le JS et le parcours Chrome via test.cjs. Le test local emploie une clé fictive de développement. Ne jamais déployer .dev.vars. Le test distant utilise le trousseau de Christian et vérifie que le site refuse la lecture anonyme. Le script acces.py --check crée et consomme une invitation, ce qui invalide toute invitation encore inutilisée. Le lancer avant de générer le QR destiné à Christian.

Le contrôle du 27 décembre figure dans Controle-R2.csv et lectures.log. Les 44 vidéos totalisent 8 860 742 062 octets. Le script verifier-videos.cjs contrôle le début des MP4, compare un segment distant avec chaque nouvelle copie locale puis vérifie la lecture et le saut à 45 minutes dans Chrome mobile simulé. Il bloque les sauvegardes de progression durant le test. La route temporaire d’import a été retirée et sa clé supprimée. Pour maintenir le site, déployer uniquement worker.js avec la configuration normale. Garder le bucket privé.
