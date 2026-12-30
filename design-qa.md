# Contrôle visuel et fonctionnel — 30 décembre 2026

Référence : image fournie de 700 × 524 pixels. Captures du navigateur intégré examinées à 1366 px et sur téléphone. La référence est une maquette de gestion, son contenu est adapté aux cours CAP CGE. Aucune équivalence pixel à pixel n’est annoncée.

## Surfaces vérifiées

- Typographie : Manrope, police libre proche de la géométrie visible. Corps des cartes augmenté pour éviter le texte minuscule de la capture. Police originale non identifiable.
- Disposition : cadre arrondi, rail violet gauche, accueil et trois entrées supérieures, cartes d’aide, méthode, cours, club et chiffres. Sur téléphone, ordre vertical ; menu rétractable.
- Couleurs : lavande #d1d0df, violet #7864e8, blanc et encre #221c3b, accents menthe et rose. Ombres et rayons cohérents.
- Images : les trois dessins supérieurs proviennent de l’image fournie, découpés à l’affichage sans modifier l’original. Résolution limitée par la capture. Les droits restent à confirmer pour une redistribution commerciale.
- Contenu : titres de cours issus du catalogue actif ; 44 séances, 31 de méthode. Aucune mesure de réussite ou recette inventée.

## Résultats observés

Largeurs 320, 390, 768, 1024 et 1440 : aucun débordement horizontal du contenu observé par mesure du DOM. Catalogue : recherche « littéraire », deux résultats ; ajout d’un favori puis filtre, un résultat. Ouverture d’un cours sans compte : page de connexion. Envoi vers exemple fictif avec services absents : erreur explicite, aucun courriel envoyé. Les liens légaux et de confidentialité sont accessibles.

Le menu mobile caché est retiré du parcours accessible. Le lien d’évitement déplace le focus au contenu sans ouvrir une page inexistante. Le mode de contraste forcé et la réduction des mouvements ont des styles dédiés ; aucun audit avec lecteur d’écran ni test de dispositif physique n’est déclaré.

## Limites

Neon est connecté et les supports privés sont transférés. La réception du courriel OTP et les vues authentifiées restent à tester avec une connexion réelle. Les contrôles d’identité réels, la migration des états et la lecture R2 dans la nouvelle plateforme ne sont pas validés. Les pages légales portent explicitement les informations manquantes de l’éditeur. Aucun résultat de conformité réglementaire ou de charge n’est revendiqué.

final result: blocked

Motif : mise en service privée, conformité de publication et validation des parcours authentifiés encore nécessaires. L’interface locale publique a été contrôlée, mais l’ensemble ne peut pas être livré comme terminé à 100 %.

Complément : 235 caractères altérés par un ancien décodage ont été restaurés dans App.tsx ; la documentation d’architecture est normalisée en UTF-8. Vérifier le texte rendu après le déploiement correspondant.
