"""Heure et date du jour de l'API, en UTC comme la base (CURRENT_DATE, now()).

Une seule source : date.today() ou datetime.now() dépendraient du fuseau du processus
et donneraient, juste après minuit, une autre date que la base.
"""

from datetime import date, datetime, timezone


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def today_utc() -> date:
    return now_utc().date()
