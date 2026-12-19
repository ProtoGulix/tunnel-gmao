# INS-06. Montée WeasyPrint 70

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : chore/montee-weasyprint (depuis develop)
- Dépend de : spike 0006 (priorité 2), accord de l'utilisateur du 2026-12-19
- Périmètre d'écriture : backend/requirements.txt, docs

## Critères d'acceptation

- [x] Plus aucun avis connu sur weasyprint (pip-audit)
- [x] Fiche d'intervention de la démonstration rendue en 66 et en 70 dans l'image de l'API : mêmes pages, même texte, images identiques au pixel (pdftoppm)
- [x] Fusion de plusieurs fiches (`Document.copy`) toujours disponible ; check.sh et test-integration.sh verts (804)

## Compte rendu final

WeasyPrint 66.0 → 70.0, aucun changement de code. HTML tiré de la base de démonstration
en lecture seule. NON VÉRIFIÉ : planning PDF de la semaine comparé à l'œil (couvert par les
tests seulement).
