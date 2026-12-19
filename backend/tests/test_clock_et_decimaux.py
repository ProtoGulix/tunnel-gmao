"""Date du jour en UTC et conversion des Decimal (INS-03)."""

from datetime import timedelta
from decimal import Decimal

from api.utils.clock import now_utc, today_utc
from api.utils.decimals import decimals_to_float


def test_now_utc_porte_le_fuseau_utc():
    assert now_utc().utcoffset() == timedelta(0)


def test_today_utc_est_la_date_utc():
    assert today_utc() == now_utc().date()


def test_decimals_to_float_ne_touche_que_les_decimal():
    row = {"prix": Decimal("12.50"), "quantite": 3, "nom": "Vis", "vide": None}
    assert decimals_to_float(row) == {"prix": 12.5, "quantite": 3, "nom": "Vis", "vide": None}
    assert isinstance(row["prix"], float)
