# VIS-11. Fils d'Ariane sans doublon

- Statut : faite (2026-12-02)
- Agent : principal (petite correction)
- Branche : fix/fil-ariane (depuis develop, ADR 0008)
- Dépend de : VIS-01 ; backlog ui-harmonisation P2.13
- Périmètre d'écriture : web/src/components/layout/Breadcrumb.jsx, web/src/components/layout/breadcrumbTrail.js (+ test), docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

Le fil affiche « Accueil > Section > Page ». Deux pages portent le nom de leur section :
`/stock` (« Stock > Stock ») et `/admin` (« Administration > Administration »).

## Critères d'acceptation

- [x] « Accueil > Stock » et « Accueil > Administration » (capture, deux largeurs)
- [x] une sous-page garde sa section : « Accueil > Administration > Plans Préventifs » (capture)
- [x] test `breadcrumbTrail.test.js` (node --test)
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : `breadcrumbTrail(page, sectionLabels)` rend les étapes après « Accueil » et omet la
section quand elle porte le nom de la page ; `Breadcrumb` les affiche, la dernière en gras.
Guide : aucune page ne décrit le fil ; captures reprises à la prochaine version.
Relevé en passant (P1.5) : `/admin/preventive-plans`, « Nouveau plan » et actions de ligne
en couleurs en dur.
