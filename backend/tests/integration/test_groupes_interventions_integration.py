"""Groupes de la liste des interventions, vraie base : filtre, facettes, empilement."""

import pytest

from tests.integration.etape2_helpers import intervention_liee

pytestmark = [pytest.mark.integration, pytest.mark.usefixtures("cur_sans_constat")]


def _liste(client, admin, **params):
    resp = client.get("/interventions", headers=admin.headers, params={"limit": 1000, **params})
    assert resp.status_code == 200, resp.text
    return resp.json()


def _facettes(corps):
    return {f["code"]: f["count"] for f in corps["facets"]["groupe"]}


def test_groupe_filtre_la_liste_et_les_facettes_les_comptent(client, admin, instance):
    ouverte, _ = intervention_liee(client, admin, instance)
    fermee, _ = intervention_liee(client, admin, instance)
    resp = client.put(
        f"/interventions/{fermee}",
        headers=admin.headers,
        json={"status_actual": "ferme", "reason_code": "ROUTINE"},
    )
    assert resp.status_code == 200, resp.text

    tout = _liste(client, admin)
    ids = {i["id"]: i["list_group"] for i in tout["items"]}
    assert ids[fermee] == "archive" and ids[ouverte] == "actionnable"

    archive = _liste(client, admin, group="archive")
    assert {i["list_group"] for i in archive["items"]} == {"archive"}
    assert fermee in {i["id"] for i in archive["items"]}
    assert ouverte not in {i["id"] for i in archive["items"]}

    # La facette ignore le groupe demandé et somme au total
    assert _facettes(archive) == _facettes(tout)
    assert sum(_facettes(tout).values()) == tout["pagination"]["total"]
    assert _facettes(archive)["archive"] == archive["pagination"]["total"]


def test_groupes_empiles_sans_filtre_et_recherche_limite_les_facettes(client, admin, instance):
    intervention_liee(client, admin, instance)
    rangs = {"actionnable": 0, "bloque": 1, "projet": 2, "archive": 3}
    vus = [rangs[i["list_group"]] for i in _liste(client, admin)["items"]]
    assert vus == sorted(vus)

    rien = _liste(client, admin, search="zzz-introuvable-zzz")
    assert rien["items"] == [] and set(_facettes(rien).values()) == {0}
