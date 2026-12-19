# INS-04. Audit des dépendances et mises à jour sans risque

- Statut : faite (2026-12-19) ; montées majeures proposées à l'utilisateur
- Agent : principal
- Branche : chore/deps-securite (depuis develop)
- Dépend de : demande de l'utilisateur du 2026-12-19 (« faut-il mettre à jour les dépendances ? »)
- Périmètre d'écriture : backend/requirements.txt, web/package-lock.json, mobile/package-lock.json, docs/spikes/0006-audit-dependances.md

## Critères d'acceptation

- [x] Rapport docs/spikes/0006-audit-dependances.md
- [x] Montées sans changement de version majeure seulement ; aucune dépendance ajoutée
- [x] check.sh vert ; test-integration.sh vert (801 passés)

## Compte rendu final

Voir le spike. Restent les montées majeures (FastAPI et Starlette en tête), à faire sur accord.
