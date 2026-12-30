# Sources officielles pour la refonte CAP CGE

Vérification du 30 décembre 2026 : **118 pages officielles accessibles sur 121 références contrôlées** (116 par HTTP 200 et 2 par l’outil de navigation web). Les pages indisponibles sont signalées et ne servent pas de preuve de contenu.

Méthode : une requête GET réelle par URL, lecture du titre reçu, contrôle de l’URL finale et du statut. Les réponses sont téléchargées en mémoire et leur empreinte calculée ; il ne s’agit pas d’un audit exhaustif de chaque documentation. Le fichier `sources.json` conserve les éléments de vérification et une empreinte de réponse. Aucun blog utilisé. Les usages indiqués sont des propositions concrètes de réalisation, pas des décisions pédagogiques nouvelles ni une certification de conformité.

Les sources sont celles des éditeurs ou organismes concernés : GitHub, Vercel, Neon, PostgreSQL, W3C, Mozilla, DINUM, OWASP, Union européenne, CNIL, Service Public, Éducation nationale, Creative Commons, Wikimedia, IETF et MCP.

## Points qui conditionnent la réalisation

- **Vercel prioritaire** : décision de Christian. Son forfait gratuit doit être confronté aux conditions d’usage personnel/non commercial ; aucune souscription payante n’est effectuée sur cette base.
- **Neon** : base Postgres et authentification OTP documentées, à vérifier sur le projet réellement connecté, sa région et ses quotas.
- **Protection contre la copie** : conserver secrets, calculs et données privées côté serveur. Les éléments affichés dans un navigateur et les médias consultables restent inspectables et copiables.
- **RGPD et mentions** : renseigner l’identité réelle de l’éditeur, les sous-traitants, finalités et durées effectives avant publication. Ne pas inventer d’identité ni de conformité.
- **Référence graphique fournie** : une image n’établit pas une licence de ses illustrations. Recréer la composition avec actifs originaux ou dûment licenciés et attribués.

## GitHub

### S001 — Comprendre GitHub Flow

- Source : [GitHub flow - GitHub Docs](https://docs.github.com/en/get-started/using-github/github-flow)
- Usage concret : Travailler par branches courtes et demandes de fusion avant publication.
- Vérification : accessible ; HTTP 200.

### S002 — Branches protégées

- Source : [About protected branches - GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- Usage concret : Protéger main selon les possibilités du forfait ; vérifier les limites des dépôts privés.
- Vérification : accessible ; HTTP 200.

### S003 — Rulesets

- Source : [About rulesets - GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- Usage concret : Documenter les règles de fusion et contrôles obligatoires disponibles.
- Vérification : accessible ; HTTP 200.

### S004 — Git ignore

- Source : [Ignoring files - GitHub Docs](https://docs.github.com/en/get-started/git-basics/ignoring-files)
- Usage concret : Exclure secrets, caches, exports utilisateurs et données privées.
- Vérification : accessible ; HTTP 200.

### S005 — Supprimer une donnée sensible

- Source : [Removing sensitive data from a repository - GitHub Docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- Usage concret : Prévoir rotation d’un secret exposé et intervention contrôlée sur historique.
- Vérification : accessible ; HTTP 200.

### S006 — Authentification renforcée

- Source : [About two-factor authentication - GitHub Docs](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-two-factor-authentication)
- Usage concret : Protéger le compte propriétaire du dépôt.
- Vérification : accessible ; HTTP 200.

### S007 — Secrets Actions

- Source : [Using secrets in GitHub Actions - GitHub Docs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
- Usage concret : Injecter les accès de déploiement sans les écrire dans Git.
- Vérification : accessible ; HTTP 200.

### S008 — Permissions GITHUB_TOKEN

- Source : [Use GITHUB_TOKEN for authentication in workflows - GitHub Docs](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token)
- Usage concret : Limiter les autorisations des tâches automatiques.
- Vérification : accessible ; HTTP 200.

### S009 — Événements Actions

- Source : [Events that trigger workflows - GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
- Usage concret : Déclencher les contrôles sur pull request et les builds pertinents.
- Vérification : accessible ; HTTP 200.

### S010 — Dépendances verrouillées

- Source : [Dependency graph - GitHub Docs](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph)
- Usage concret : Tracer les dépendances et la chaîne logicielle.
- Vérification : accessible ; HTTP 200.

### S011 — Dependabot

- Source : [Dependabot options reference - GitHub Docs](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference)
- Usage concret : Préparer des mises à jour régulières vérifiées.
- Vérification : accessible ; HTTP 200.

### S012 — CODEOWNERS

- Source : [About code owners - GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
- Usage concret : Rendre explicites les responsables du code et des contenus.
- Vérification : accessible ; HTTP 200.

## Vercel

### S013 — Connexion Git

- Source : [Deploying Git Repositories with Vercel | Vercel Documentation](https://vercel.com/docs/git)
- Usage concret : Relier main à la production et les autres branches aux aperçus.
- Vérification : accessible ; HTTP 200.

### S014 — Environnement Preview

- Source : [Environments | Vercel Documentation](https://vercel.com/docs/deployments/environments)
- Usage concret : Séparer les ressources, configurations et données de test.
- Vérification : accessible ; HTTP 200.

### S015 — Variables d’environnement

- Source : [Environment variables | Vercel Documentation](https://vercel.com/docs/environment-variables)
- Usage concret : Garder les clés côté serveur et distinguer preview et production.
- Vérification : accessible ; HTTP 200.

### S016 — Déploiements

- Source : [Vercel Deployments | Vercel Documentation](https://vercel.com/docs/deployments)
- Usage concret : Tracer chaque version publiée et son code source.
- Vérification : accessible ; HTTP 200.

### S017 — Protection des déploiements

- Source : [Deployment Protection on Vercel | Vercel Documentation](https://vercel.com/docs/deployment-protection)
- Usage concret : Restreindre les prévisualisations selon le forfait disponible.
- Vérification : accessible ; HTTP 200.

### S018 — Pare-feu

- Source : [Vercel WAF | Vercel Documentation](https://vercel.com/docs/vercel-firewall/vercel-waf)
- Usage concret : Filtrer les requêtes avant l’application.
- Vérification : accessible ; HTTP 200.

### S019 — Règles gérées WAF

- Source : [WAF Managed Rulesets | Vercel Documentation](https://vercel.com/docs/vercel-firewall/vercel-waf/managed-rulesets)
- Usage concret : Activer protections bots et robots IA après contrôle des effets.
- Vérification : accessible ; HTTP 200.

### S020 — Bot Management

- Source : [Bot Management | Vercel Documentation](https://vercel.com/docs/bot-management)
- Usage concret : Distinguer automatisations utiles et collecte indésirable.
- Vérification : accessible ; HTTP 200.

### S021 — BotID

- Source : [BotID: Invisible CAPTCHA for Forms and APIs | Vercel Documentation](https://vercel.com/docs/botid)
- Usage concret : Évaluer la protection des formulaires sensibles selon quota et compatibilité.
- Vérification : accessible ; HTTP 200.

### S022 — Limitation de débit

- Source : [WAF Rate Limiting | Vercel Documentation](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
- Usage concret : Limiter envoi OTP, tentatives et appels coûteux.
- Vérification : accessible ; HTTP 200.

### S023 — En-têtes HTTP

- Source : [System Headers | Vercel Documentation](https://vercel.com/docs/headers)
- Usage concret : Définir protections navigateur et politique de mise en cache.
- Vérification : accessible ; HTTP 200.

### S024 — Fonctions

- Source : [Vercel Functions | Vercel Documentation](https://vercel.com/docs/functions)
- Usage concret : Isoler traitement serveur et accès à Neon.
- Vérification : accessible ; HTTP 200.

### S025 — Observabilité

- Source : [Vercel Observability | Vercel Documentation](https://vercel.com/docs/observability)
- Usage concret : Remonter erreurs et consommation sans exposer de données personnelles.
- Vérification : accessible ; HTTP 200.

### S026 — Retour arrière

- Source : [Performing an Instant Rollback on a Deployment | Vercel Documentation](https://vercel.com/docs/instant-rollback)
- Usage concret : Préparer un retour à une version connue si la publication échoue.
- Vérification : accessible ; HTTP 200.

### S027 — Hobby

- Source : [Vercel Hobby Plan | Vercel Documentation](https://vercel.com/docs/plans/hobby)
- Usage concret : Vérifier les ressources et conditions avant toute promesse de gratuité.
- Vérification : accessible ; HTTP 200.

### S028 — Conditions du service

- Source : [Terms of Service | Vercel](https://vercel.com/legal/terms)
- Usage concret : Vérifier l’admissibilité du forfait à l’activité commerciale.
- Vérification : accessible ; HTTP 200.

### S029 — Tarifs

- Source : [Vercel Pricing: Hobby, Pro, and Enterprise plans](https://vercel.com/pricing)
- Usage concret : Présenter le coût réel avant abonnement ou montée de forfait.
- Vérification : accessible ; HTTP 200.

## Neon

### S030 — Vue d’ensemble

- Source : [Neon documentation - Neon Docs](https://neon.com/docs)
- Usage concret : Comprendre le service Postgres choisi et ses composants.
- Vérification : accessible ; HTTP 200.

### S031 — Forfaits

- Source : [Neon plans - Neon Docs](https://neon.com/docs/introduction/plans)
- Usage concret : Dimensionner la phase gratuite avec limites documentées.
- Vérification : accessible ; HTTP 200.

### S032 — Tarifs

- Source : [Neon Pricing: 100 Free Projects and Monthly Backend Cost Examples](https://neon.com/pricing)
- Usage concret : Suivre les coûts de calcul, stockage et trafic.
- Vérification : accessible ; HTTP 200.

### S033 — Connexion Postgres

- Source : [Connect from any application - Neon Docs](https://neon.com/docs/connect/connect-from-any-app)
- Usage concret : Configurer une connexion serveur chiffrée.
- Vérification : accessible ; HTTP 200.

### S034 — Pilote serverless

- Source : [Neon serverless driver - Neon Docs](https://neon.com/docs/serverless/serverless-driver)
- Usage concret : Utiliser le pilote adapté aux fonctions Vercel.
- Vérification : accessible ; HTTP 200.

### S035 — Connection pooling

- Source : [Connection pooling - Neon Docs](https://neon.com/docs/connect/connection-pooling)
- Usage concret : Éviter l’épuisement des connexions en environnement serverless.
- Vérification : accessible ; HTTP 200.

### S036 — Branches de base

- Source : [Branching - Neon Docs](https://neon.com/docs/introduction/branching)
- Usage concret : Séparer essais et production ; éviter copie de données personnelles.
- Vérification : accessible ; HTTP 200.

### S037 — Intégration Vercel

- Source : [Integrating Neon with Vercel - Neon Docs](https://neon.com/docs/guides/vercel-overview)
- Usage concret : Relier les environnements Vercel et Neon.
- Vérification : accessible ; HTTP 200.

### S038 — Better Auth géré

- Source : [Managed Better Auth - Neon Docs](https://neon.com/docs/auth/overview)
- Usage concret : Évaluer l’authentification avec stockage des sessions.
- Vérification : accessible ; HTTP 200.

### S039 — OTP courriel

- Source : [Email OTP - Neon Docs](https://neon.com/docs/auth/guides/plugins/email-otp)
- Usage concret : Réaliser la connexion demandée par code à usage unique envoyé par courriel.
- Vérification : accessible ; HTTP 200.

### S040 — Sécurité

- Source : [Security overview - Neon Docs](https://neon.com/docs/security/security-overview)
- Usage concret : Définir les responsabilités de sécurité et accès à la base.
- Vérification : accessible ; HTTP 200.

### S041 — Restauration

- Source : [Instant restore - Neon Docs](https://neon.com/docs/postgres/backup-restore/branch-restore)
- Usage concret : Préparer restauration et rétention compatibles avec le forfait.
- Vérification : accessible ; HTTP 200.

### S042 — Régions

- Source : [Regions - Neon Docs](https://neon.com/docs/introduction/regions)
- Usage concret : Choisir une région pertinente pour les utilisateurs et le traitement.
- Vérification : accessible ; HTTP 200.

## PostgreSQL

### S043 — Transactions

- Source : [PostgreSQL: Documentation: 19: 3.4. Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
- Usage concret : Protéger achats, crédits et gains contre les mises à jour partielles.
- Vérification : accessible ; HTTP 200.

### S044 — Contraintes

- Source : [PostgreSQL: Documentation: 19: 5.5. Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
- Usage concret : Garantir identifiants uniques et relations cohérentes.
- Vérification : accessible ; HTTP 200.

### S045 — Privilèges

- Source : [PostgreSQL: Documentation: 19: 5.9. Privileges](https://www.postgresql.org/docs/current/ddl-priv.html)
- Usage concret : Limiter les droits du compte applicatif.
- Vérification : accessible ; HTTP 200.

### S046 — Row security

- Source : [PostgreSQL: Documentation: 19: 5.10. Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- Usage concret : Évaluer le cloisonnement des comptes au niveau des lignes.
- Vérification : accessible ; HTTP 200.

### S047 — Sauvegardes

- Source : [PostgreSQL: Documentation: 19: Chapter 25. Backup and Restore](https://www.postgresql.org/docs/current/backup.html)
- Usage concret : Documenter une sauvegarde et un essai de restauration.
- Vérification : accessible ; HTTP 200.

## Accessibilité

### S048 — WCAG 2.2

- Source : [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- Usage concret : Prendre WCAG 2.2 comme référentiel d’accessibilité de conception.
- Vérification : accessible ; HTTP 200.

### S049 — Comprendre le reflow

- Source : [Understanding Success Criterion 1.4.10: Reflow | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- Usage concret : Éviter le défilement horizontal du contenu à faible largeur.
- Vérification : accessible ; HTTP 200.

### S050 — Contraste minimum

- Source : [Understanding Success Criterion 1.4.3: Contrast (Minimum) | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- Usage concret : Vérifier couleurs texte et fond de la référence graphique.
- Vérification : accessible ; HTTP 200.

### S051 — Focus non masqué

- Source : [Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum) | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- Usage concret : Empêcher les barres et volets de cacher les contrôles focalisés.
- Vérification : accessible ; HTTP 200.

### S052 — Taille des cibles

- Source : [Understanding Success Criterion 2.5.8: Target Size (Minimum) | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Usage concret : Prévoir des boutons utilisables au toucher.
- Vérification : accessible ; HTTP 200.

### S053 — Clavier

- Source : [Understanding Success Criterion 2.1.1: Keyboard | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
- Usage concret : Rendre chaque parcours utilisable sans souris.
- Vérification : accessible ; HTTP 200.

### S054 — Authentification accessible

- Source : [Understanding Success Criterion 3.3.8: Accessible Authentication (Minimum) | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- Usage concret : Permettre copier-coller du code et outils d’assistance.
- Vérification : accessible ; HTTP 200.

### S055 — Messages d’état

- Source : [Understanding Success Criterion 4.1.3: Status Messages | WAI | W3C](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- Usage concret : Annoncer chargement et erreurs sans déplacer inutilement le focus.
- Vérification : accessible ; HTTP 200.

### S056 — Modales

- Source : [Dialog (Modal) Pattern | APG | WAI | W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- Usage concret : Gérer le focus des volets bloquants et sa restitution.
- Vérification : accessible ; HTTP 200.

### S057 — Onglets

- Source : [Tabs Pattern | APG | WAI | W3C](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- Usage concret : Construire navigation d’onglets avec sémantique et clavier.
- Vérification : accessible ; HTTP 200.

### S058 — Formulaires

- Source : [Forms Tutorial | Web Accessibility Initiative (WAI) | W3C](https://www.w3.org/WAI/tutorials/forms/)
- Usage concret : Afficher labels, instructions et erreurs compréhensibles.
- Vérification : accessible ; HTTP 200.

### S059 — Images

- Source : [Images Tutorial | Web Accessibility Initiative (WAI) | W3C](https://www.w3.org/WAI/tutorials/images/)
- Usage concret : Distinguer images utiles et décoratives et fournir alternatives.
- Vérification : accessible ; HTTP 200.

### S060 — Vidéo et audio

- Source : [Making Audio and Video Media Accessible | Web Accessibility Initiative (WAI) | W3C](https://www.w3.org/WAI/media/av/)
- Usage concret : Prévoir sous-titres, transcription et commandes accessibles.
- Vérification : accessible ; HTTP 200.

### S061 — RGAA

- Source : [Critères et tests - RGAA](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/)
- Usage concret : Comparer les parcours aux critères officiels français applicables.
- Vérification : accessible ; HTTP 200.

## Navigateur

### S062 — Responsive

- Source : [Responsive web design - Learn web development | MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)
- Usage concret : Adapter disposition et typographie aux largeurs réelles.
- Vérification : accessible ; HTTP 200.

### S063 — Media queries

- Source : [Using media queries - CSS | MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using)
- Usage concret : Définir les changements de composition sans dépendre des marques d’appareil.
- Vérification : accessible ; HTTP 200.

### S064 — Viewport

- Source : [<meta name="viewport"> HTML attribute value - HTML | MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)
- Usage concret : Conserver échelle correcte et zoom utilisateur.
- Vérification : accessible ; HTTP 200.

### S065 — Réduction des mouvements

- Source : [prefers-reduced-motion CSS media feature - CSS | MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
- Usage concret : Réduire les animations selon la préférence utilisateur.
- Vérification : accessible ; HTTP 200.

### S066 — Contraste forcé

- Source : [forced-colors CSS media feature - CSS | MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors)
- Usage concret : Préserver le sens et les bordures en contraste élevé.
- Vérification : accessible ; HTTP 200.

### S067 — Cookies

- Source : [Using HTTP cookies - HTTP | MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- Usage concret : Configurer cookies de session sécurisés côté serveur.
- Vérification : accessible ; HTTP 200.

### S068 — CSP

- Source : [Content Security Policy (CSP) - HTTP | MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- Usage concret : Limiter l’exécution de scripts et les sources de contenus.
- Vérification : accessible ; HTTP 200.

### S069 — Cache-Control

- Source : [Cache-Control header - HTTP | MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
- Usage concret : Éviter le cache public des données et pages privées.
- Vérification : accessible ; HTTP 200.

### S070 — Autocomplétion OTP

- Source : [autocomplete HTML attribute - HTML | MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete)
- Usage concret : Utiliser one-time-code et permettre l’aide à la saisie.
- Vérification : accessible ; HTTP 200.

### S071 — Page Visibility

- Source : [Page Visibility API - Web APIs | MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
- Usage concret : Évaluer le temps d’activité sans confondre onglet masqué et apprentissage.
- Vérification : accessible ; HTTP 200.

### S072 — Lecture partielle vidéo

- Source : [HTTP range requests - HTTP | MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests)
- Usage concret : Préserver le déplacement dans les vidéos sans transfert complet.
- Vérification : accessible ; HTTP 200.

### S073 — Stockage local

- Source : [Web Storage API - Web APIs | MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
- Usage concret : Traiter les indisponibilités et éviter stockage des secrets dans localStorage.
- Vérification : accessible ; HTTP 200.

## Sécurité

### S074 — OWASP ASVS

- Source : [Overview | OWASP Application Security Verification Standard](https://asvs.owasp.org/)
- Usage concret : Définir une base de vérification des contrôles de sécurité.
- Vérification : accessible ; HTTP 200.

### S075 — Authentification

- Source : [Authentication - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- Usage concret : Prévoir messages non révélateurs et protections contre les abus.
- Vérification : accessible ; HTTP 200.

### S076 — Sessions

- Source : [Session Management - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- Usage concret : Limiter durée de session et gérer révocation et cookies.
- Vérification : accessible ; HTTP 200.

### S077 — Autorisation

- Source : [Authorization - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- Usage concret : Vérifier rôle et compte côté serveur pour chaque action.
- Vérification : accessible ; HTTP 200.

### S078 — CSRF

- Source : [Cross-Site Request Forgery Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- Usage concret : Protéger les actions authentifiées contre demandes étrangères.
- Vérification : accessible ; HTTP 200.

### S079 — XSS

- Source : [Cross Site Scripting Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- Usage concret : Échapper les contenus et limiter HTML arbitraire.
- Vérification : accessible ; HTTP 200.

### S080 — Injection SQL

- Source : [SQL Injection Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- Usage concret : Employer des paramètres SQL et aucune concaténation de saisies.
- Vérification : accessible ; HTTP 200.

### S081 — Gestion des secrets

- Source : [Secrets Management - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- Usage concret : Garder clés et identifiants hors du dépôt et du navigateur.
- Vérification : accessible ; HTTP 200.

### S082 — API REST

- Source : [REST Security - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- Usage concret : Valider méthodes, types, taille et droit d’accès aux endpoints.
- Vérification : accessible ; HTTP 200.

### S083 — Journalisation

- Source : [Logging - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- Usage concret : Tracer les actions sensibles sans enregistrer OTP, sessions ou données excessives.
- Vérification : accessible ; HTTP 200.

### S084 — Téléchargement de fichiers

- Source : [File Upload - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- Usage concret : Encadrer formats, taille et contrôle d’accès des pièces importées.
- Vérification : accessible ; HTTP 200.

### S085 — Content Security Policy

- Source : [Content Security Policy - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- Usage concret : Préparer une politique CSP testée plutôt qu’un en-tête décoratif.
- Vérification : accessible ; HTTP 200.

### S086 — Protection vie privée

- Source : [User Privacy Protection - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html)
- Usage concret : Réduire les données collectées et protéger leur transport.
- Vérification : accessible ; HTTP 200.

### S087 — Validation des entrées

- Source : [Input Validation - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- Usage concret : Valider les formats et bornes des entrées utilisateur.
- Vérification : accessible ; HTTP 200.

### S088 — Threat modeling

- Source : [Threat Modeling | OWASP Foundation](https://community.owasp.org/Threat_Modeling)
- Usage concret : Décrire risques prioritaires OTP, médias, données et administration.
- Vérification : accessible ; HTTP 200.

## RGPD et droit

### S089 — RGPD texte officiel

- Source : [RGPD texte officiel](https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX%3A32016R0679)
- Usage concret : Identifier principes, droits, bases légales et sous-traitance dans le texte officiel.
- Vérification : a_controler ; HTTP 202.
- Limite : page non exploitée comme preuve de contenu.

### S090 — Guide du développeur CNIL

- Source : [Guide RGPD du développeur | CNIL](https://www.cnil.fr/fr/technologies/guide-rgpd-du-developpeur)
- Usage concret : Intégrer protection des données dès les étapes de développement.
- Vérification : accessible ; HTTP 200.

### S091 — Principes clés CNIL

- Source : [Les six grands principes du RGPD | CNIL](https://www.cnil.fr/fr/comprendre-le-rgpd/les-six-grands-principes-du-rgpd)
- Usage concret : Définir finalités, minimisation et conservation.
- Vérification : accessible ; HTTP 200.

### S092 — Informer les personnes

- Source : [Conformité RGPD : comment informer les personnes et assurer la transparence ? | CNIL](https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence)
- Usage concret : Rédiger une information claire adaptée aux parcours réels.
- Vérification : accessible ; HTTP 200.

### S093 — Registre de traitements

- Source : [Le registre des activités de traitement | CNIL](https://www.cnil.fr/fr/RGPD-le-registre-des-activites-de-traitement)
- Usage concret : Documenter comptes, progression, support et gestion commerciale.
- Vérification : accessible ; HTTP 200.

### S094 — Sécurité données personnelles

- Source : [Guide de la sécurité des données personnelles | CNIL](https://www.cnil.fr/fr/guide-de-la-securite-des-donnees-personnelles)
- Usage concret : Choisir mesures proportionnées et conserver les preuves utiles.
- Vérification : accessible ; HTTP 200.

### S095 — Cookies et traceurs

- Source : [Site web, cookies et autres traceurs | CNIL](https://www.cnil.fr/fr/cookies-et-autres-traceurs)
- Usage concret : Évaluer chaque traceur et distinguer cookies nécessaires et optionnels.
- Vérification : accessible ; HTTP 200.

### S096 — Durées de conservation

- Source : [Les durées de conservation des données | CNIL](https://www.cnil.fr/fr/passer-laction/les-durees-de-conservation-des-donnees)
- Usage concret : Définir une durée et un mécanisme d’effacement par usage.
- Vérification : accessible ; HTTP 200.

### S097 — Droits des personnes

- Source : [Les droits pour maîtriser vos données personnelles | CNIL](https://www.cnil.fr/fr/mes-demarches/les-droits-pour-maitriser-vos-donnees-personnelles)
- Usage concret : Préparer accès, rectification et suppression selon les droits applicables.
- Vérification : accessible ; HTTP 200.

### S098 — Sous-traitant

- Source : [Travailler avec un sous-traitant | CNIL](https://www.cnil.fr/fr/sous-traitant)
- Usage concret : Évaluer contrats et instructions aux hébergeurs et fournisseurs.
- Vérification : accessible ; HTTP 200.

### S099 — Violation de données

- Source : [Notifier une violation de données personnelles | CNIL](https://www.cnil.fr/fr/services-en-ligne/notifier-une-violation-de-donnees-personnelles)
- Usage concret : Préparer une procédure d’incident et évaluer les notifications nécessaires.
- Vérification : accessible ; HTTP 200.

### S100 — Mentions obligatoires site

- Source : [Mentions obligatoires sur le site internet d'une entreprise | Service Public Entreprendre](https://entreprendre.service-public.gouv.fr/vosdroits/F37351)
- Usage concret : Identifier les mentions correspondant à l’identité et au statut de l’éditeur.
- Vérification : accessible ; HTTP 200.

### S101 — Conditions générales de vente

- Source : [Conditions générales de vente (CGV) | Service Public Entreprendre](https://entreprendre.service-public.gouv.fr/vosdroits/F33527)
- Usage concret : Préparer les conditions si des ventes sont ouvertes ; aucun modèle inventé ne vaut validation.
- Vérification : accessible ; HTTP 200.

## Pédagogie

### S102 — BTS sur Éduscol

- Source : [BTS sur Éduscol](https://eduscol.education.fr/713/brevet-de-technicien-superieur-bts)
- Usage concret : Situer les ressources dans le cadre officiel du diplôme.
- Vérification : inaccessible_http ; HTTP 403.
- Limite : page non exploitée comme preuve de contenu.

### S103 — Thème officiel CGE session 2027

- Source : [Thème officiel CGE session 2027](https://www.education.gouv.fr/bo/2026/Hebdo17/ESRS2608144N)
- Usage concret : Distinguer méthode générale et thème annuel ; ne pas modifier le catalogue sans décision pédagogique.
- Vérification : accessible par outil web ; HTTP direct 403.
- Preuve : Page officielle ouverte et lue par outil de navigation web le 30/12/2026 : NOR ESRS2608144N, titre et annexe Le vrai du faux. La requête HTTP directe reste refusée.

### S104 — Thème officiel CGE session 2026

- Source : [Thème officiel CGE session 2026](https://www.education.gouv.fr/bo/2025/Hebdo24/MENS2508196N)
- Usage concret : Conserver les ressources 2026 comme archives de session et éviter de les présenter comme thème 2027.
- Vérification : accessible par outil web ; HTTP direct 403.
- Preuve : Page officielle ouverte et lue par outil de navigation web le 30/12/2026 : NOR MENS2508196N, titre et annexe Les animaux et nous. La requête HTTP directe reste refusée.

### S105 — Définition officielle CGE 2023

- Source : [Définition officielle CGE 2023](https://www.legifrance.gouv.fr/eli/arrete/2023/7/13/ESRS2318552A/jo/texte)
- Usage concret : Vérifier la définition de l’épreuve dans le texte officiel applicable, pas dans les seuls corrigés de cours.
- Vérification : inaccessible_http ; HTTP 403.
- Limite : page non exploitée comme preuve de contenu.

## Médias et droits

### S106 — Creative Commons licences

- Source : [Sharing Openly, Sharing Globally - Creative Commons](https://creativecommons.org/cc-licenses/)
- Usage concret : Vérifier la licence de chaque ressource réutilisée et ses conditions.
- Vérification : accessible ; HTTP 200.

### S107 — CC BY 4.0

- Source : [Deed - Attribution 4.0 International - Creative Commons](https://creativecommons.org/licenses/by/4.0/)
- Usage concret : Conserver attribution, licence et indication des adaptations.
- Vérification : accessible ; HTTP 200.

### S108 — CC BY-SA 4.0

- Source : [Deed - Attribution-ShareAlike 4.0 International - Creative Commons](https://creativecommons.org/licenses/by-sa/4.0/)
- Usage concret : Identifier les obligations de partage à l’identique pour les adaptations.
- Vérification : accessible ; HTTP 200.

### S109 — Wikimedia réutilisation

- Source : [Commons:Reusing content outside Wikimedia - Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)
- Usage concret : Contrôler la notice originale de chaque fichier avant réutilisation.
- Vérification : accessible ; HTTP 200.

### S110 — Google Fonts licences

- Source : [Google Fonts](https://fonts.google.com/faq)
- Usage concret : Vérifier licences et choix de polices ; privilégier hébergement local si pertinent.
- Vérification : accessible ; HTTP 200.

### S111 — Phosphor licence

- Source : [core/LICENSE at main · phosphor-icons/core · GitHub](https://github.com/phosphor-icons/core/blob/main/LICENSE)
- Usage concret : Vérifier la licence de la bibliothèque d’icônes avant intégration.
- Vérification : accessible ; HTTP 200.

### S112 — R2 tarifs

- Source : [Pricing · Cloudflare R2 docs](https://developers.cloudflare.com/r2/pricing/)
- Usage concret : Garder les vidéos hors du dépôt et estimer stockage et opérations.
- Vérification : accessible ; HTTP 200.

### S113 — R2 URL présignées

- Source : [Presigned URLs · Cloudflare R2 docs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)
- Usage concret : Contrôler la durée des accès aux médias privés ; un lien accessible reste copiable.
- Vérification : accessible ; HTTP 200.

### S114 — R2 CORS

- Source : [Configure CORS · Cloudflare R2 docs](https://developers.cloudflare.com/r2/buckets/cors/)
- Usage concret : Limiter les origines et méthodes des accès directs au stockage.
- Vérification : accessible ; HTTP 200.

## Agents et administration

### S115 — OAuth sécurité RFC

- Source : [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)
- Usage concret : Prévoir des accès agent révocables et limités plutôt que partager un compte administrateur.
- Vérification : accessible ; HTTP 200.

### S116 — OAuth scopes RFC

- Source : [OAuth scopes RFC](https://www.rfc-editor.org/rfc/rfc6749.html)
- Usage concret : Définir des périmètres d’autorisation explicites.
- Vérification : accessible ; HTTP 200.

### S117 — HTTP API problèmes RFC

- Source : [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
- Usage concret : Renvoyer des erreurs structurées et compréhensibles aux interfaces et agents.
- Vérification : accessible ; HTTP 200.

### S118 — OpenAPI

- Source : [OpenAPI Specification v3.2.1](https://spec.openapis.org/oas/latest.html)
- Usage concret : Documenter les opérations administratives et contrats API.
- Vérification : accessible ; HTTP 200.

### S119 — MCP autorisation

- Source : [Authorization - Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- Usage concret : Préparer une connexion future d’agents avec autorisation côté serveur.
- Vérification : accessible ; HTTP 200.

### S120 — MCP sécurité

- Source : [Security Best Practices - Model Context Protocol](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- Usage concret : Évaluer risques de délégation et redirection ; ne pas activer un agent sans périmètre défini.
- Vérification : accessible ; HTTP 200.


### S121 — Texte du RGPD publié par la CNIL

- Source : [Le règlement général sur la protection des données](https://www.cnil.fr/fr/reglement-europeen-protection-donnees)
- Usage concret : consulter le texte officiel publié par l’autorité française quand EUR-Lex présente un contrôle robot.
- Vérification : accessible ; HTTP 200.

## Limites générales

- Les conditions et tarifs peuvent évoluer ; vérifier les comptes et forfaits lors du raccordement réel.
- Les dispositions légales dépendent du statut de l’entreprise, du public, des ventes et des traitements réels. Cette bibliographie permet de préparer le dossier et de repérer les obligations ; elle ne remplace pas une validation adaptée.
- Les fiches méthodologiques et corrigés déjà validés par Christian restent la référence pédagogique du projet ; aucune substitution automatique depuis ces pages.
- Les opérations d’administration doivent être authentifiées, autorisées, journalisées et réversibles quand elles le permettent. Préparer les agents avec des droits limités et révocables.
- Une page HTTP accessible ne prouve pas qu’une fonctionnalité est activée dans le compte ni que le code du site l’utilise correctement.
