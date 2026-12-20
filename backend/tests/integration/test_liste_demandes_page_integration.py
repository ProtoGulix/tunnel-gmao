"""Liste des demandes : la page (identifiants d'abord, détails ensuite) garde l'ordre du tri."""

import pytest

from tests.integration.etape2_helpers import demande, machine

pytestmark = pytest.mark.integration


def _ids(client, admin, **params):
    r = client.get("/intervention-requests", params=params, headers=admin.headers)
    assert r.status_code == 200, r.text
    return [i["id"] for i in r.json()["items"]]


def test_pages_successives_gardent_l_ordre_du_tri(client, admin, instance):
    m = machine(instance)
    crees = [demande(client, admin, m) for _ in range(3)]
    base = {"machine_id": m, "sort": "recent"}
    tout = _ids(client, admin, **base, limit=10)
    assert tout == list(reversed(crees))  # la plus récente d'abord
    assert _ids(client, admin, **base, limit=2, skip=0) == tout[:2]
    assert _ids(client, admin, **base, limit=2, skip=2) == tout[2:]
    assert _ids(client, admin, **base, limit=2, skip=10) == []
