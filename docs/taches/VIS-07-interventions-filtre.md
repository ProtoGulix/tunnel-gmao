# VIS-07. Interventions : sélecteur de groupe sans libellé coupé

- Statut : faite (2026-12-01)
- Agent : principal (petite correction)
- Branche : fix/interventions-filtre (depuis develop, ADR 0008)
- Dépend de : VIS-01 ; backlog ui-harmonisation P2.9
- Périmètre d'écriture : web/src/components/interventions/InterventionsTabContent.jsx, docs/site/responsable/interventions-taches.md, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

Cinq segments (« À faire (14) », « Bloqué (12) », « Projets (10) », « À archiver (154) »,
« Tout ») dans un panneau d'environ 400 px : le dernier coupé à 1440, deux et demi visibles
à 1024. `SegmentedControl` ne passe pas à la ligne. Choix validé par l'utilisateur : liste
déroulante, comme le filtre de statut des Achats.

## Critères d'acceptation

- [x] liste déroulante avec les cinq choix et leurs compteurs, rien de coupé (captures 1440 et 1024, menu ouvert par `--clic`)
- [x] groupe « Projets / Support » en violet (design-web 2)
- [x] guide aligné
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : `SegmentedControl` remplacé par `Select` (mêmes valeurs, même état, même compteur) ;
point de couleur du groupe Projets en `violet`. La bordure gauche des lignes suit la
priorité (`PRIORITY_CONFIG`, « normale » en bleu) : configuration commune à tout le front,
laissée en place et notée au backlog (5c).

NON VÉRIFIÉ : vue « Tout » avec ses séparateurs de groupe (pas de capture après choix).
