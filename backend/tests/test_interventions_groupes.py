"""Groupes de la liste des interventions : règle SQL, filtre, facette et route."""

import pytest
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

from api.errors.handlers import register_error_handlers
from api.interventions import routes as int_routes
from api.interventions.groups import GROUP_CODES, GROUP_SQL, GROUPS
from api.interventions.repo import InterventionRepository


def test_la_regle_nomme_chaque_groupe_dans_l_ordre():
    assert GROUP_CODES == ("actionnable", "bloque", "projet", "archive")
    positions = [GROUP_SQL.index(f"'{c}'") for c in ("archive", "bloque", "projet", "actionnable")]
    assert positions == sorted(positions)
    assert "'PRO', 'PIL', 'MES'" in GROUP_SQL
    assert "'attente_pieces', 'attente_prod'" in GROUP_SQL
    assert "<> 'urgent'" in GROUP_SQL


def test_where_ajoute_le_groupe_en_parametre():
    sql, params = InterventionRepository._where(search="pompe", group="bloque")
    assert GROUP_SQL in sql
    assert params[-1] == "bloque"
    # Sans groupe : aucun filtre de groupe (sert aux facettes)
    sql, params = InterventionRepository._where(search="pompe")
    assert GROUP_SQL not in sql
    assert "bloque" not in params


def test_where_sans_filtre_est_vide():
    assert InterventionRepository._where() == ("", [])


def _client(monkeypatch, vus):
    def get_all(self, **kw):
        vus["get_all"] = kw
        return []

    def count_all(self, **kw):
        vus["count_all"] = kw
        return 0

    def get_facets(self, **kw):
        vus["facets"] = kw
        return [{**g, "count": 0} for g in GROUPS]

    monkeypatch.setattr(InterventionRepository, "get_all", get_all)
    monkeypatch.setattr(InterventionRepository, "count_all", count_all)
    monkeypatch.setattr(InterventionRepository, "get_facets", get_facets)
    monkeypatch.setattr(
        int_routes, "paginated", lambda items, **kw: {"items": items, "facets": kw["facets"]}
    )
    app = FastAPI()

    @app.middleware("http")
    async def _faux_auth(request: Request, call_next):
        request.state.user_id = "u1"
        request.state.role = "TECH"
        return await call_next(request)

    register_error_handlers(app)
    app.include_router(int_routes.router)
    return TestClient(app)


def test_route_transmet_le_groupe_et_renvoie_la_facette(monkeypatch):
    vus: dict = {}
    c = _client(monkeypatch, vus)
    r = c.get("/interventions", params={"group": "projet", "search": "x"})
    assert r.status_code == 200
    assert vus["get_all"]["group"] == "projet" and vus["count_all"]["group"] == "projet"
    # La facette ignore le groupe : elle montre l'effectif de chacun
    assert "group" not in vus["facets"] and vus["facets"]["search"] == "x"
    assert [f["code"] for f in r.json()["facets"]["groupe"]] == list(GROUP_CODES)


def test_route_sans_groupe_et_groupe_inconnu(monkeypatch):
    vus: dict = {}
    c = _client(monkeypatch, vus)
    assert c.get("/interventions").status_code == 200
    assert vus["get_all"]["group"] is None
    assert c.get("/interventions", params={"group": "nimporte"}).status_code in (400, 422)


@pytest.mark.parametrize("group", GROUP_CODES)
def test_chaque_groupe_est_accepte(monkeypatch, group):
    c = _client(monkeypatch, {})
    assert c.get("/interventions", params={"group": group}).status_code == 200
