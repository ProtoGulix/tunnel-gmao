# VIS-09. Fiche équipement : champs vides regroupés

- Statut : faite (2026-12-01)
- Agent : principal (petite correction)
- Branche : fix/fiche-equipement-vides (depuis develop, ADR 0008)
- Dépend de : VIS-01 ; backlog ui-harmonisation P2.11 ; design-web 6.5
- Périmètre d'écriture : web/src/components/equipements/EquipementFicheSection.jsx, web/src/components/equipements/EditableProperty.jsx (valeur absente), ficheFields.js et ficheFields.test.js (nouveaux), docs/site/scripts/ecran.mjs (`--clic` répétable), docs/site/responsable/equipements.md, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

Relevé du 2026-12-01 sur « COW – Battiment COWORK » : sept propriétés sur neuf affichent
« Vide », intercalées avec Classe et Statut.

## Critères d'acceptation

- [x] seules les propriétés renseignées s'affichent, dans l'ordre d'origine (capture, deux largeurs)
- [x] avec le droit de modifier : « Compléter la fiche (N) » déplie les champs vides, modifiables, affichés « — » ; « Masquer les champs vides » les replie ; repli au changement d'équipement (capture dépliée par deux `--clic`)
- [x] sans le droit de modifier : champs vides non affichés (lecture du code : `empty` vide si `editable` faux)
- [x] test `ficheFields.test.js` (vide, ordre des remplis, rien de proposé sans droit)
- [x] guide aligné
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : la section décrit ses champs dans `identityFields` et `detailFields` (règle
`complexity`), chacun marqué vide ou non, puis place les remplis et, sur demande, les vides
à la suite. `Ghost` affiche « — » sans opacité en dur. Script de capture : `--clic` peut se
répéter, les clics se font dans l'ordre.

NON VÉRIFIÉ : saisie d'un champ vide (écriture bloquée par le script de capture) et passage
du champ dans le groupe des remplis ; rendu sans droit de modifier (pas de compte sans ce
droit).

Reviewer : APPROUVÉ AVEC RÉSERVES. Traitée : répartition extraite dans `ficheFields.js`,
testée sous `node --test`. Notée au backlog : un champ vidé disparaît après enregistrement
si le groupe des vides est replié. Capture du guide reprise à la prochaine version.
