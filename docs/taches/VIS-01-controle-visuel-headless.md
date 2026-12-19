# VIS-01. Contrôle visuel du front web en Chromium headless

- Statut : faite (2026-11-30), une réserve : capture après connexion
- Agent : principal
- Branche : chore/controle-visuel (depuis develop, ADR 0008)
- Dépend de : design-web.md (section 9), backlog ui-harmonisation (P1.2)
- Périmètre d'écriture : docs/site/scripts/ (ecran, garde, chromium partagé), docs/site/package.json, scripts/check.sh, docs/guides/design-web.md, docs/guides/conventions-web.md (renvoi), docs/backlog/, CLAUDE.md (une phrase), .claude/agents/frontend-dev.md, CHANGELOG, ETAT. Exclus : web/, mobile/, backend/, toute dépendance.

## Contexte

Un écran modifié doit être regardé avant de rendre la main (design-web.md 9). Les agents
n'avaient aucun moyen de voir l'écran. `playwright-core` et Chromium headless servent déjà
aux captures du guide : on les réutilise sur le dev (choix de l'utilisateur du 2026-11-30),
qui contient des données réelles, donc en lecture seule imposée par le navigateur.

## Critères d'acceptation

- [ ] `npm run ecran -- /interventions` produit un PNG à 1440 × 900 et un à 1024 × 768 (navigateur et capture prouvés sur la page de connexion ; page connectée en attente des identifiants)
- [x] toute écriture hors connexion et renouvellement du jeton sur l'instance visée est bloquée, service workers bloqués (le front web en enregistre un) : test `ecran-garde.test.mjs` (dans check.sh) et essai réel sur le dev (DELETE coupé dans le navigateur)
- [x] identifiants hors du dépôt (`~/.config/tunnel/ecran.env`, refusé s'il n'est pas en 600)
- [x] design-web.md et le backlog ui-harmonisation dans le dépôt, raccordés à CLAUDE.md, frontend-dev et conventions-web
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié », section interne) à jour

## Compte rendu final

Fait : `docs/site/scripts/ecran.mjs` (connexion, deux largeurs, `--compte`, `--pleine-page`,
`--sortie`, écritures bloquées et erreurs console listées), garde `ecran-garde.mjs` et son
test, recherche de Chromium mise en commun avec `captures.mjs` (`chromium.mjs`). Aucune
dépendance ajoutée.

Vérifié : test de la garde (3 cas) ; essai réel sur `127.0.0.1:8080` sans connexion :
page de connexion capturée et lue, `DELETE /api/interventions/0` bloqué avant le réseau.

NON VÉRIFIÉ : capture d'une page après connexion, les identifiants de dev n'étant pas
encore fournis par l'utilisateur ; front mobile (/m) non couvert ; le travail d'un worktree
n'est visible qu'une fois rapatrié dans la copie principale.

Reviewer : APPROUVÉ AVEC RÉSERVES. Traitées : service workers bloqués (le front web en
enregistre un, `web/src/main.jsx`, leurs requêtes échappaient à la garde) ; écriture permise
seulement vers l'origine visée. Acceptées : WebSocket hors garde (le front n'en ouvre pas
vers l'API) ; connexion et renouvellement du jeton écrivent une trace de connexion.
