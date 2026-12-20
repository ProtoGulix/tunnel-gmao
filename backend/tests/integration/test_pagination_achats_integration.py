"""Liste des demandes d'achat : pagination, total et tri faits par l'API."""

import secrets

import pytest

pytestmark = pytest.mark.integration


def _creer(client, admin, urgence):
    marque = secrets.token_hex(6)
    r = client.post(
        "/purchase-requests",
        headers=admin.headers,
        json={
            "item_label": f"Pagination {marque}",
            "quantity": 1,
            "urgency": urgence,
            "reason_code": "ROUTINE",
        },
    )
    assert r.status_code in (200, 201), r.text
    corps = r.json()
    return corps.get("data", corps)["id"], marque


def _liste(client, admin, **params):
    r = client.get("/purchase-requests/list", params=params, headers=admin.headers)
    assert r.status_code == 200, r.text
    return r.json()


def test_pagination_total_et_tri(client, admin):
    cree = [_creer(client, admin, u) for u in ("normal", "critical", "high")]
    ids = {i for i, _ in cree}
    tout = _liste(client, admin, limit=1000)
    assert tout["pagination"]["total"] >= 3
    assert ids <= {i["id"] for i in tout["items"]}

    # Deux pages cohérentes avec le total
    p1 = _liste(client, admin, limit=2, skip=0, sort="age_asc")
    p2 = _liste(client, admin, limit=2, skip=2, sort="age_asc")
    assert p1["pagination"]["total"] == tout["pagination"]["total"]
    assert len(p1["items"]) == 2
    assert not {i["id"] for i in p1["items"]} & {i["id"] for i in p2["items"]}

    # Tri par urgence décroissante : critique avant haute avant normale, sur toute la liste
    urgences = [
        i["urgency"] for i in _liste(client, admin, limit=1000, sort="urgency_desc")["items"]
    ]
    rang = {"critical": 3, "high": 2, "normal": 1}
    assert [rang.get(u, 0) for u in urgences] == sorted(
        (rang.get(u, 0) for u in urgences), reverse=True
    )

    assert (
        client.get(
            "/purchase-requests/list", params={"sort": "n_importe_quoi"}, headers=admin.headers
        ).status_code
        == 400
    )
