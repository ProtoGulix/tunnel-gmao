# FICHE-03. Initiales des changements de statut absentes de la fiche PDF

- Statut : faite (2026-12-20)
- Agent : principal, sans délégation (petite correction)
- Branche : fix/initiales-fiche-pdf (depuis develop)
- Périmètre d'écriture : backend/api/exports/repo.py, un test d'intégration, CHANGELOG, ETAT, cette fiche.

## Critères d'acceptation

- [x] un changement de statut écrit par trigger (auteur dans `changed_by`, `technician_id` vide) affiche les initiales de son auteur dans la fiche
- [x] test d'intégration en échec avant le correctif, vert après
- [x] scripts/check.sh : partie backend verte

## Compte rendu final

Cause : depuis ADR 0029 (migration 0022), les triggers écrivent l'auteur dans
`intervention_status_log.changed_by` et laissent `technician_id` vide. La requête de la fiche
(`ExportRepository.get_intervention_export_data`) ne lisait que `technician_id` : colonne
« N/A ». Antérieure à la PR 38. Correctif : lecture de `COALESCE(technician_id, changed_by)`.
Test : `tests/integration/test_fiche_initiales_integration.py`.
