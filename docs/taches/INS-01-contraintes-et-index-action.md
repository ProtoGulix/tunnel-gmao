# INS-01. Clés étrangères vérifiées, index sur les actions d'une intervention

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : fix/integrite-securite (depuis develop, ADR 0008)
- Dépend de : backlog point 1 (accord de l'utilisateur du 2026-12-19), ADR 0024
- Périmètre d'écriture : backend/alembic/versions/0031_*, backend/tests, docs/backlog

## Contexte

Le backlog annonçait 19 clés étrangères sur une base neuve contre 92 dans l'ancienne
production, et aucun index sur `intervention_action.intervention_id` (sous-requête de dernière
activité évaluée par intervention).

## Critères d'acceptation

- [x] Comptage des contraintes sur une base neuve (alembic upgrade head) et sur la base de dev, en lecture seule
- [x] Migration 0031 : index conditionnel, rejouable, downgrade sans perte
- [x] test_index_action_intervention_integration.py ; révision de tête mise à jour dans test_bootstrap_integration.py
- [x] scripts/check.sh et scripts/test-integration.sh verts

## Compte rendu final

Clés étrangères : déjà rétablies par la migration 0018 (CONT-01). Base neuve à la révision
0030 : 113 FK, 20 CHECK, 213 index ; base de dev : 113 FK, 20 CHECK. Rien à migrer, fiche
du backlog close. Index : migration 0031 `idx_intervention_action_intervention_id`, sans
donnée modifiée. NON VÉRIFIÉ : gain mesuré sur `GET /interventions` (volume actuel faible).
Dev : la migration se joue au prochain démarrage du conteneur api, pas avant.
