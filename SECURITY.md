# Sécurité et accès

Les codes OTP, sessions et courriels sont gérés par Neon Managed Better Auth. Les vérifications d’identité, de compte actif et de rôle se font côté serveur pour chaque route privée. L’administrateur est désigné par `ADMIN_EMAILS` dans l’environnement serveur, sur une adresse vérifiée ; aucun paramètre du navigateur ne crée ce droit.

Les changements nécessitent une origine autorisée et du JSON. Les demandes de connexion et les écritures disposent de limites persistantes en base. Les accès refusés restent refusés quand un service est absent. Les supports privés ne doivent jamais être copiés dans `apps/web/public` ou `dist`.

Les URL vidéo sont signées après vérification de session et expirent après deux heures pour permettre une séance complète et les changements de position. Une URL valable peut être partagée pendant ce délai : ce mécanisme ne constitue pas un DRM. Le code, les images et les textes affichés dans un navigateur restent observables. Le site protège les secrets et les contrôles côté serveur ; il ne promet pas d’empêcher toute copie.

Les source maps de production sont désactivées. Les en-têtes limitent les sources exécutables, les intégrations et l’encadrement. Les protections WAF/Bot Protection Vercel restent à appliquer au nouveau projet ; elles ne sont pas activées par la seule présence de ce document. Les robots de recherche et les robots d’abus devront être traités selon les routes, sans bloquer tous les utilisateurs légitimes.

## Secrets

Ne jamais versionner `.env`, `.dev.vars`, clés R2, codes reçus, sessions ou export de profils. Les variables sont propres à Preview et Production. La clé R2 doit être limitée au bucket et aux opérations de lecture nécessaires. Les identifiants historiques ne sont pas copiés depuis le trousseau du poste.

## Signalement

Avant ouverture publique, configurer un contact de sécurité de l’éditeur. En attendant, signaler un problème au propriétaire du dépôt, sans publier de secret ou de donnée personnelle dans une issue publique.

## Limites de validation

Les tests locaux couvrent le refus d’accès sans configuration, les mutations d’origine étrangère et les règles de gains. Ils ne remplacent pas un essai réel de connexion Neon, de suspension, de reprise multiappareil et de restauration de la base. Ces contrôles sont obligatoires avant bascule.

Les acc�s agents sont limit�s � overview:read, sans donn�es personnelles, expirent apr�s 30 jours et sont r�vocables par leur propri�taire. La validit� du compte administrateur propri�taire est rev�rifi�e � chaque appel. Aucun acc�s n�est cr�� sans action dans le tableau administrateur.
