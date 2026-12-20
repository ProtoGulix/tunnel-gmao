# LIST-01. Groupes de la liste des interventions dans l'API

- Statut : faite
- Agent : principal
- Branche : feat/interventions-groupes-api (depuis develop)
- Dépend de : demandes d'intervention (facettes), composant FacetSelect
- Périmètre d'écriture : backend/api/interventions, tests, web (liste des interventions), docs/api, docs/site, CHANGELOG

## Contexte

Le web chargeait 1000 interventions et calculait les groupes À faire, Bloqué, Projets et À archiver dans le navigateur : règle métier dans le front, compteurs faux au-delà de 1000.

## Critères d'acceptation

- [x] `GET /interventions?group=` filtre par groupe ; sans valeur, groupes empilés dans l'ordre.
- [x] `facets.groupe` : quatre groupes, filtres de la liste sauf le groupe (test d'intégration).
- [x] Le web ne recalcule plus rien : groupes, recherche, tri et pagination viennent de l'API (FacetSelect pour le groupe).
- [x] Doc d'API et CHANGELOG à jour.

## Compte rendu final

Règle dans `groups.py` (SQL). WHERE factorisé (`_where`) entre liste, comptage et facettes. Hook web réécrit (pages de 50, recherche différée, recharge silencieuse). Tests : unitaires et intégration (`test_groupes_interventions_integration.py`).
NON VÉRIFIÉ : rendu à l'écran (aucune capture).
