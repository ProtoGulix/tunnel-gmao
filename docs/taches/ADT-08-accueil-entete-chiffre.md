# ADT-08. Accueil direction : chiffres dans l'en-tête, filtre par site retiré

- Statut : faite
- Agent : agent principal (petite correction)
- Branche : feat/accueil-direction-entete
- Dépend de : ADT-07
- Périmètre d'écriture : web/src/pages/home/TechnicalDirectionHomeView.jsx, web/src/components/home/, web/src/hooks/home/, docs/site/responsable/accueil.md, docs/site/scripts/captures.json, captures de l'accueil, ADR 0047 (note d'affinage), CHANGELOG.md, docs/ETAT.md, cette fiche.

Demande de l'utilisateur du 2026-11-29 : retirer « Tous les sites », qui n'est pas valable, et mettre les chiffres dans l'en-tête de page avec le composant prévu.

## Critères d'acceptation

- [x] plus de sélecteur de site ; les hooks de l'accueil n'envoient plus de site ; fichiers devenus inutiles supprimés
- [x] à qualifier (avec tendance), plus de 90 j (rouge, si non nul), entrées et sorties dans `stats` de PageHeader ; « Bilan détaillé » dans les actions de l'en-tête déplie DemandBilan
- [x] test de `headerStats` ; guide et captures repris et relus ; check.sh vert, docs:build sans lien mort

Relecture : reviewer APPROUVÉ (2026-11-29) ; complément fenêtre et flèche APPROUVÉ AVEC RÉSERVES, réserves traitées.

## Compte rendu

- 2026-11-29, demande de l'utilisateur : le bilan détaillé s'ouvre en fenêtre (DemandBilanModal), plus sous l'en-tête. La tendance passe en flèche à côté du chiffre (le texte cassait la ligne de l'en-tête).

- `headerStats` (decisionQueue.js) remplace BilanLine ; SiteFilter, useSiteOptions, siteOptions, useHomeFilter supprimés. Le paramètre `site_id` reste côté API et client API.
