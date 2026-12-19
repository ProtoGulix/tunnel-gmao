# DIS-01. Intervention avec demande, garantie par la base

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : claude/project-thread-mkc909 (depuis develop), PR vers develop
- Dépend de : ADR 0049, ADR 0025
- Périmètre d'écriture : backend/alembic/versions/0032_*, backend/tests/ (intégration),
  deploy/demo/load_demo.py, docs (ADR, fiche, ETAT, CHANGELOG) ; aucune route ni écran

## Contexte

Règle posée par l'utilisateur le 2026-12-19 : pas d'intervention sans demande, imposé par la
base. L'API le vérifie déjà (ADR 0025). Existant considéré comme normal : la règle
s'applique à la création.

## Critères d'acceptation

- [x] Intervention insérée sans demande : refusée au commit
  (`test_intervention_sans_demande_refusee_au_commit`)
- [x] Demande liée dans la même transaction : acceptée ; création par l'API inchangée
- [x] Retrait ou suppression de la dernière demande : refusé ; remplacement dans une
  transaction et suppression de l'intervention : permis
- [x] Intervention ancienne sans demande : reste modifiable
- [x] Migration rejouable, retour arrière propre
- [x] check.sh vert ; test-integration.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : migration 0032 (deux triggers de contrainte différés), ADR 0049, 8 tests
d'intégration. Tests existants adaptés : 19 fichiers créent désormais leurs interventions
avec une demande (`Instance.insert_intervention`) ; données anciennes et dérive simulée
(suppression sans issue, réparation des demandes) via `Instance.sql_without_request_check` ;
une assertion de liste élargie à la demande propre de l'intervention (acd01), version
attendue du bootstrap passée à 0032. Chargeur de la démo : `SET CONSTRAINTS ALL IMMEDIATE`
avant de réactiver ses triggers.

Tests : test-integration.sh 812 verts (804 sur develop avant le chantier) ; check.sh vert.
Commandes en échec pendant le travail : premier passage de test-integration.sh avec la
migration seule, 208 échecs et 105 erreurs (tests qui insèrent des interventions sans
demande), corrigés par l'adaptation ci-dessus.

Constat : une demande ne peut déjà être liée qu'à une intervention et une intervention qu'à
une demande (contrainte `intervention_request_intervention_id_key`).

NON VÉRIFIÉ : comptage en production (pas d'accès) ; migration non jouée en dev ni sur la
démo (aucun déploiement).
