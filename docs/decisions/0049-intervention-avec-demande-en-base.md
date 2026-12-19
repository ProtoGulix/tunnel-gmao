# 0049. Intervention avec demande, garantie par la base

- Statut : accepté (2026-12-19)
- Date : 2026-12-19
- Affine : ADR 0025 (création en une transaction), ADR 0019 (interventions d'avant la séparation)

## Contexte

Une intervention vient toujours d'une demande (ADR 0019, 0025). Seule l'API le vérifiait :
un INSERT direct, un script ou une future route pouvait créer une intervention sans demande.
Le lien est porté par la demande (`intervention_request.intervention_id`, unique), et le
code insère l'intervention avant de lier la demande, dans la même transaction.

Constat du 2026-12-19, en lecture seule : base de dev (copie de la production) 194
interventions sans demande sur 416, toutes signalées avant mai 2026 ; démo 0 sur 178 ; le
préventif crée toujours sa demande.

## Décision

Décision de l'utilisateur du 2026-12-19 : la base impose la règle à la création, pour
toute installation ; l'existant est considéré comme normal.

1. Trigger de contrainte différé sur `intervention` (après INSERT), vérifié au commit :
   au moins une demande référence l'intervention, sinon erreur `check_violation`.
2. Trigger de contrainte différé sur `intervention_request` (UPDATE de `intervention_id`,
   DELETE) : une intervention qui perd sa demande doit en garder une. Une intervention
   supprimée n'est pas contrôlée.
3. Aucune ligne existante n'est contrôlée ni modifiée (migration 0032) : les interventions
   anciennes sans demande restent valides et modifiables.

## Alternatives écartées

- Colonne `intervention.request_id NOT NULL` : inverse le lien dans tout le code et oblige
  à traiter les 194 interventions anciennes avant de poser la contrainte.
- Créer une demande « reprise de l'historique » pour chaque intervention ancienne : la règle
  serait vraie partout, mais au prix de demandes que personne n'a faites (CLAUDE.md 2.4).

## Conséquences

- Une création qui contourne l'API sans demande échoue au commit ; par l'API, la règle est
  déjà vérifiée avant (message métier inchangé).
- Le chargeur de la démo vérifie les contrôles différés avant de réactiver ses triggers.
- Les tests d'intégration créent leurs interventions avec une demande
  (`Instance.insert_intervention`) ; les données anciennes et les dérives simulées passent
  par `Instance.sql_without_request_check`.
- Une intervention garde une seule demande (`intervention_request_intervention_id_key`) :
  rattacher une demande à une intervention déjà ouverte est écarté (décision de l'utilisateur
  du 2026-12-19, fiche backlog close).
