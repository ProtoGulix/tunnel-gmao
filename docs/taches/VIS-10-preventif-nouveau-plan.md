# VIS-10. Préventif : « Nouveau plan » dans l'en-tête de page

- Statut : faite (2026-12-01)
- Agent : principal (petite correction)
- Branche : fix/preventif-nouveau-plan (depuis develop, ADR 0008)
- Dépend de : VIS-01 ; backlog ui-harmonisation P2.12 ; design-web 4.1, 5.1, 6.1
- Périmètre d'écriture : docs/site/scripts/ecran.mjs (`onglet:Nom`), web/src/pages/preventive/PreventivePage.jsx, web/src/components/preventive/PreventivePlansView.jsx, docs/site/responsable/preventif.md, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

« + Nouveau » était un petit bouton en `color="blue"` dans l'en-tête de la liste des plans,
collé à l'interrupteur « Actifs seulement » ; l'en-tête de page n'avait aucune action.
Option B validée par l'utilisateur le 2026-12-01 : l'action passe dans l'en-tête de page,
comme sur les autres pages.

## Critères d'acceptation

- [x] « Nouveau plan » en action pleine de l'en-tête, montrée seulement avec le droit `preventive.createPlan` (même contrôle qu'avant, déplacé dans la page)
- [x] un clic ramène sur l'onglet Plans et ouvre la création, y compris depuis l'Échéancier (capture `--clic "onglet:Échéancier" --clic "Nouveau plan"`)
- [x] la création ne se rouvre pas seule au retour sur l'onglet Plans (capture : Nouveau plan, Annuler, onglet Échéancier, onglet Plans)
- [x] liste : interrupteur seul ; plan sélectionné à l'accent (`--accent-3`, liseré `--accent-9`) ; codes en `Code` (capture, deux largeurs)
- [x] guide aligné
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : la page tient un compteur `createRequest`, incrémenté par le bouton ; la vue des plans
l'écoute et appelle la même ouverture de création qu'avant (`selectPlan(null)`,
`setMode('create')`). Le contrôle de droit passe de la vue à la page (`usePermissions`
retiré de la vue, devenu inutile).

NON VÉRIFIÉ : enregistrement d'un plan (écriture bloquée par le script de capture). Notés au backlog (P1.5) :
formulaire et boutons du détail en couleurs en dur.

Reviewer : BLOQUÉ (2026-12-01) : la vue des plans, démontée hors de son onglet, se remontait
avec un compteur non nul et rouvrait la création à chaque retour sur Plans (défaut vu aussi
par le principal à la capture). Corrigé : la vue appelle `onCreateHandled`, la page remet le
compteur à 0. Les deux parcours sont capturés avec des clics d'onglet précis
(`--clic "onglet:Nom"`, ajouté au script : un simple `--clic "Échéancier"` touchait le
sous-titre de la page).
