# FICHE-04. Auteur et motif des statuts (frise, PDF), motif au changement de priorité

- Statut : faite (2026-12-20), accord de l'utilisateur du 2026-12-20 (« Vas-y pour statuts + urgence »)
- Agent : principal, sans délégation
- Branche : feat/statuts-auteur-motif-urgence (depuis feat/motif-attente-production, PR 38, pour la migration 0033 ; fix/initiales-fiche-pdf, PR 39, fusionnée dedans)
- Périmètre d'écriture : api/intervention_status_log, api/interventions, api/exports (requête), modèle de fiche v9, migration 0034, web (mapper, HistoryItem), docs, CHANGELOG, ETAT.

## Critères d'acceptation

- [x] la frise de l'historique montre l'auteur et le motif de chaque changement de statut
- [x] la fiche PDF montre le motif sous chaque transition
- [x] changer la priorité sans motif : 400 avec les motifs ; avec motif : accepté ; priorité inchangée : sans motif
- [x] motifs en données de référence (migration 0034), fenêtre commune du front, aucun motif codé en dur

## Compte rendu final

Statuts : le journal expose `technician` (pilote déclaré, à défaut `changed_by`) ; le mapper web lisait déjà ce champ que l'API n'envoyait pas. Motif = `notes`, déjà écrit pour l'attente production et les réouvertures.
Priorité : même mécanisme que la réouverture (`ensure_priority_reason`, décision `intervention_priority_changed`) ; quatre motifs ajoutés par la migration 0034, qui suit la 0033 : à fusionner après la PR 38. Le motif est tracé par l'audit (audit_log), pas dans le journal de statut. Non couvert : motif des autres changements de statut (hors attente production et réouverture).
