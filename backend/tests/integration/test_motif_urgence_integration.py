"""Changer la priorité d'une intervention exige un motif explicite (décision d'audit)."""

import pytest

from tests.integration.etape2_helpers import intervention_liee

pytestmark = pytest.mark.integration


def _put(client, admin, intervention_id, **corps):
    return client.put(f"/interventions/{intervention_id}", headers=admin.headers, json=corps)


def _priorite(instance, intervention_id):
    return instance.sql("SELECT priority FROM intervention WHERE id = %s", (intervention_id,))[0][0]


def test_changer_la_priorite_sans_motif_est_refuse(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    avant = _priorite(instance, intervention_id)
    nouvelle = "urgent" if avant != "urgent" else "normal"
    resp = _put(client, admin, intervention_id, priority=nouvelle)
    assert resp.status_code == 400, resp.text
    motifs = {r["code"] for r in resp.json()["audit"]["reasons"]}
    assert {"PRIORITY_PRODUCTION_IMPACT", "PRIORITY_WORSENED", "OTHER"} <= motifs
    assert _priorite(instance, intervention_id) == avant


def test_avec_motif_la_priorite_change(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    nouvelle = "urgent" if _priorite(instance, intervention_id) != "urgent" else "normal"
    resp = _put(client, admin, intervention_id, priority=nouvelle, reason_code="PRIORITY_WORSENED")
    assert resp.status_code == 200, resp.text
    assert _priorite(instance, intervention_id) == nouvelle


def test_priorite_inchangee_ne_demande_pas_de_motif(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    resp = _put(client, admin, intervention_id, priority=_priorite(instance, intervention_id))
    assert resp.status_code == 200, resp.text
