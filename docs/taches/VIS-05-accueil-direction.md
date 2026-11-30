# VIS-05. Accueil direction au cadre design-web

- Statut : faite (2026-11-30)
- Agent : principal (petite correction)
- Branche : fix/accueil-direction-ui (depuis develop, ADR 0008)
- Dépend de : VIS-01 à VIS-04, ADT-09 ; backlog ui-harmonisation P2.7
- Périmètre d'écriture : web/src/pages/home/TechnicalDirectionHomeView.jsx, web/src/components/home/DecisionRow.jsx, web/src/components/layout/StandardHeaderLayout.jsx (couleur d'une action pleine), docs/guides/design-web.md (5.6), docs/site/responsable/accueil.md, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT. Exclus : vues technicien et acheteur.

## Contexte

Relevé du 2026-11-30 : « Demande d'inter » abrégé, en-tête sans action principale, « En
attente » à l'accent et « Rejeter » en orange. La colonne de boutons, contraire à
design-web 5.6, est un choix de l'utilisateur du même jour (ADT-09) : gardée, le guide est
adapté.

## Critères d'acceptation

- [x] « Demande d'intervention » en bouton plein à l'accent, « Bilan détaillé » en gris (capture 1440 et 1024)
- [x] En attente en `soft gray`, Rejeter en `soft red` (capture)
- [x] design-web 5.6 et guide `responsable/accueil.md` alignés
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : libellé et variante de l'action d'en-tête ; `StandardHeaderLayout` donne l'accent à
une action `solid` sans couleur (seule action `solid` du projet, vérifié par grep) ;
couleurs des boutons de décision. Captures aux deux largeurs conformes.

NON VÉRIFIÉ : clics (Accepter, En attente, Rejeter), bloqués par le script de capture ;
vues technicien et acheteur (pas de compte de ces rôles pour les captures). L'avertissement
React de prop inconnue s'affiche aussi sur cet écran ; composant non identifié (backlog 5c).
