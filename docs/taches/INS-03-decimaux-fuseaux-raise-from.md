# INS-03. Décimaux, date du jour en UTC, exceptions chaînées

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : fix/integrite-securite
- Dépend de : backlog coherence-decimal-et-timezone.md, raise-from.md
- Périmètre d'écriture : backend/api, backend/ruff.toml, backend/tests

## Critères d'acceptation

- [x] Une seule conversion Decimal → float (`api/utils/decimals.py`), quatre copies retirées
- [x] Plus de `datetime.now()` sans fuseau ni de `date.today()` dans api/ : `api/utils/clock.py` (UTC, comme la base)
- [x] B904 réactivée dans ruff.toml, 13 `raise` chaînés
- [x] test_clock_et_decimaux.py ; check.sh et test-integration.sh verts

## Compte rendu final

Comportement inchangé dans les conteneurs (API et base en UTC, vérifié : `show timezone` = Etc/UTC) ; `SCHEDULED_JOBS_HOUR` s'entend désormais en UTC (c'était déjà le cas en conteneur). La ligne d'achat (`purchase_requests/repo.py`) convertit tous ses Decimal, plus seulement les trois prix. Relecture : APPROUVÉ AVEC RÉSERVES, réserves traitées ou notées ici ; seul un poste de développement
hors UTC voyait une autre date que la base. Reste ouvert (backlog) : date du jour au fuseau
de l'usine plutôt qu'en UTC, décision de l'utilisateur.
