# INS-05. Montée FastAPI et Starlette

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : chore/montee-fastapi (depuis develop)
- Dépend de : spike 0006 (priorité 1), accord de l'utilisateur du 2026-12-19
- Périmètre d'écriture : backend/requirements.txt, docs

## Critères d'acceptation

- [x] Plus aucun avis connu sur fastapi, starlette, python-multipart, uvicorn (pip-audit)
- [x] check.sh et test-integration.sh verts
- [x] Conteneur construit et essayé : santé, connexion, route protégée (401 sans jeton, 200 avec), /docs fermé, envoi de fichier CSV

## Compte rendu final

FastAPI 0.109.1 → 0.136.3, Starlette 0.35.1 → 1.11.2 (épinglée à part), python-multipart
0.0.9 → 0.0.37, uvicorn 0.27.0 → 0.58.0. FastAPI s'arrête à 0.136.3 : à partir de 0.137, les
routeurs inclus ne sont plus mis à plat dans `app.routes` (`_IncludedRouter`), ce qui casse le
catalogue des droits (`api/endpoints_catalog.py`) et 104 tests ; y passer demande d'adapter le
catalogue à une structure interne de FastAPI, sans gain de sécurité connu. 754 tests unitaires,
804 tests d'intégration verts.
