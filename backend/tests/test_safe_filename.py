"""Nom de fichier assaini dans Content-Disposition (INS-02)."""

import pytest

from api.supplier_orders import routes as so_routes
from api.utils.sanitizer import safe_filename


@pytest.mark.parametrize(
    "brut, attendu",
    [
        ("commande_CMD-1.csv", "commande_CMD-1.csv"),
        ('a"; filename=evil.exe', "a___filename_evil.exe"),
        ("x\r\nSet-Cookie: y", "x__Set-Cookie__y"),
        ("Commande été/2026", "Commande__t__2026"),
        ("../../etc/passwd", "etc_passwd"),
    ],
)
def test_caracteres_hors_liste_remplaces(brut, attendu):
    assert safe_filename(brut) == attendu


def test_vide_donne_le_nom_par_defaut():
    assert safe_filename("", "commande.csv") == "commande.csv"
    assert safe_filename(None) == "export"


def test_longueur_bornee():
    assert len(safe_filename("a" * 500)) == 150


def test_export_csv_nom_de_commande_assaini(monkeypatch):
    class FakeRepo:
        def get_export_data(self, order_id):
            return {"order_number": 'CMD"\r\nX: y', "lines": []}

    monkeypatch.setattr(so_routes, "SupplierOrderRepository", FakeRepo)
    response = so_routes.export_supplier_order_csv("id-1")
    assert (
        response.headers["content-disposition"] == 'attachment; filename="commande_CMD___X__y.csv"'
    )
