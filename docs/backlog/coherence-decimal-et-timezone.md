# Cohérence Decimal et fuseaux horaires

Traité le 2026-12-19 (INS-03) : une seule conversion des Decimal (`api/utils/decimals.py`),
une seule date du jour de l'API, en UTC comme la base (`api/utils/clock.py`, plus aucun
`datetime.now()` sans fuseau ni `date.today()` dans api/).

Reste ouvert, décision de l'utilisateur : la date du jour suit l'UTC, pas le fuseau de
l'usine. Entre minuit et 1 h (2 h l'été) heure française, « aujourd'hui » vaut encore la
veille pour l'API comme pour la base (génération préventive, retards, dates par défaut). Le
corriger demande de fixer le fuseau de l'usine pour l'API et pour la session PostgreSQL.
