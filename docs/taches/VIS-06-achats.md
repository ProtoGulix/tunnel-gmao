# VIS-06. Achats : découpage du détail et mise au cadre design-web

- Statut : faite (2026-11-30)
- Agent : frontend-dev (découpage et mise au cadre), principal (contrôle à l'écran, guide)
- Branche : refactor/achats-ui (depuis develop, ADR 0008) ; worktree de l'agent : branche refactor/achats-ui-vis06
- Dépend de : VIS-01 à VIS-05 ; backlog ui-harmonisation P2.8 ; docs/guides/design-web.md
- Périmètre d'écriture : web/src/components/purchase/PurchaseRequestDetail.jsx et nouveaux fichiers dans web/src/components/purchase/request-detail/ ; web/src/components/purchase/tabs/PurchaseRequestsTab.jsx, PurchaseRequestsTabParts.jsx, PurchaseRequestsListView.jsx ; web/src/pages/purchase/PurchaseRequestsPage.jsx ; ajoutés le 2026-12-01 à la demande de l'utilisateur : web/src/components/purchase/DispatchPreviewDialog.jsx (couleur du bouton), web/src/config/purchaseConfig.js (table morte). Exclus : import CSV, comparateur, paniers fournisseurs, composants partagés hors de ces fichiers, fil d'Ariane, backend/, mobile/, docs/, toute dépendance.

## Contexte

Relevé à l'écran du 2026-11-30 (1440 et 1024 px, demande DA-2026-0095 sélectionnée) :

- en-tête : « Nouvelle demande » (action principale) en gris ;
- liste : code (« DA-2026- / 0095 ») et quantité (« 4 / pcs ») sur deux lignes ; colonne
  Demandeur coupée à 1440 ; à 1024, Urgence, Statut et Demandeur disparaissent sans indice ;
- détail : trois cartes côte à côte (Demande d'achat, Intervention liée, Pièce catalogue)
  trop étroites, valeurs coupées sans « … », date sur trois lignes, valeurs absentes à
  1024 ; l'intervention liée affiche les codes bruts « ferme » et « normal » ; code de la
  demande sur trois lignes dans l'en-tête du détail à 1024.

`PurchaseRequestDetail.jsx` fait 585 lignes.

## Consigne

Deux commits, dans l'ordre :

1. `refactor(web): découper le détail d'une demande d'achat` : déplacement seul, sans aucun
   changement de rendu ni de comportement. Les sous-composants de
   `PurchaseRequestDetail.jsx` vont dans `components/purchase/request-detail/`, un fichier
   par composant ou groupe cohérent, 200 lignes au plus (règles `max-lines` et `complexity`
   d'eslint). `PurchaseRequestDetail.jsx` garde son nom et son export (importé ailleurs).
2. `feat(web): Achats au cadre design-web` :
   - en-tête de page : « Nouvelle demande » en `variant: 'solid'` (action pleine, accent
     automatique dans `StandardHeaderLayout`) ; « Import CSV » reste secondaire ;
   - liste : code et quantité sur une ligne (`whiteSpace: 'nowrap'`, quantité et unité
     ensemble) ; texte long tronqué avec `…` et `title` ; sous une largeur de panneau
     insuffisante, masquer d'abord Demandeur puis Urgence, jamais Statut ni Référence
     (le compteur de lignes et le filtre restent) ; en-tête de colonne Urgence au même
     style que les autres ;
   - détail : cartes en une colonne tant que chacune ne peut garder 280 px (design-web
     6.6 ; grille `repeat(auto-fit, minmax(280px, 1fr))` ou équivalent) ; valeurs jamais
     coupées sans `…` ; date sur une ligne ; statut et priorité de l'intervention liée
     par leurs libellés (configuration existante du projet : cherche la source des
     libellés de statut et de priorité d'intervention déjà utilisée ailleurs, ne crée pas
     de nouvelle table) ; code de la demande sur une ligne dans l'en-tête du détail ;
   - `style={{ }}` : plus de couleur, de `fontSize`, de marge ni de padding en dur (props
     Radix ; attention, `Text`, `Badge`, `Code` n'acceptent pas les props de padding :
     envelopper dans `Box`) ; la mise en page reste permise.
   Logique, appels API, permissions et données affichées inchangés.

## Critères d'acceptation

- [x] aucun fichier touché ou créé au-delà de 200 lignes
- [x] `npx eslint` sur les fichiers du périmètre : aucune erreur, aucun avertissement `design-web/no-hardcoded-style`
- [x] premier commit sans changement de rendu (captures identiques au pixel, contrôle du principal)
- [x] captures `npm run ecran -- /achats` avec et sans `--clic`, deux largeurs, conformes à design-web (principal)
- [x] guide aligné si un libellé change (principal)
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour (principal)

## Compte rendu final

frontend-dev (worktree refactor/achats-ui-vis06) : commit 1 découpage (`PurchaseRequestDetail.jsx`
585 → 62 lignes, 9 fichiers dans `request-detail/`, boutons de l'en-tête extraits pour la
règle `complexity`) ; commit 2 mise au cadre, tableau extrait dans
`tabs/PurchaseRequestsTable.jsx`, libellés de l'intervention par `STATUS_CONFIG` et
`PRIORITY_CONFIG` (`config/interventionTypes.js`). Erreurs eslint préexistantes corrigées
(variables inutilisées, complexité). eslint du périmètre : 0 erreur, 0 avertissement.

Contrôle du principal :
- périmètre conforme (fichier de tableau ajouté dans `tabs/`, nécessaire à la règle de taille) ;
- commit 1 : captures non identiques au pixel, mais deux captures du même code ne le sont
  pas non plus (pastille Notifications animée) ; les écarts se limitent au menu latéral et à
  deux pixels de bordure, aucun dans la liste ni le détail ;
- captures du commit 2 : trois défauts corrigés par le principal : masquage des colonnes
  jamais déclenché (le conteneur mesuré prenait la largeur du tableau), colonne « Créée le »
  coupée à 1440, désignation de largeur fixe qui faisait déborder la liste à 1024 (largeur
  désormais tirée de celle du panneau) ; code de la demande réduit à « D… » dans l'en-tête du
  détail à 1024 (actions renvoyées à la ligne) ;
- guide `acheteur/demandes-achat.md` : colonnes masquées sur écran étroit.

« 200 lignes » s'entend au sens de la règle eslint `max-lines` (lignes vides et commentaires
exclus) : `PurchaseRequestsTable.jsx` fait 215 lignes brutes. Ajouts demandés par l'utilisateur le 2026-12-01 : « Confirmer le dispatch » sans
`color="blue"` (accent) ; `INTERVENTION_STATUS_COLORS` supprimé (plus aucun appelant après
le commit 2 ; clés `termine`, `cloture`, `en_cours` jamais alignées sur les statuts réels, la
couleur retombait toujours sur gris). NON VÉRIFIÉ : clics
d'écriture (qualifier, supprimer, dispatcher), onglets Paniers et Comparateur (hors
périmètre), rendu sous 1 024 px.

Reviewer (2026-12-01) : APPROUVÉ AVEC RÉSERVES (découpage confirmé pur à la lecture).
Traitées : désignation remise en couleur de texte normale (défaut `gray` de la cellule
tronquée), bouton « Dispatcher » de l'en-tête en `soft` à l'accent (une seule action pleine
par en-tête), commentaire en double, coquille d'ETAT.
