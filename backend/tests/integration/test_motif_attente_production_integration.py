"""Passer en attente production exige un motif, repris en note du journal (carte ADR 0047)."""

import pytest

from tests.integration.etape2_helpers import intervention_liee

pytestmark = pytest.mark.integration


def _put(client, admin, intervention_id, **extra):
    return client.put(
        f"/interventions/{intervention_id}",
        headers=admin.headers,
        json={"status_actual": "attente_prod", **extra},
    )


def _note(instance, intervention_id):
    lignes = instance.sql(
        "SELECT notes FROM intervention_status_log WHERE intervention_id = %s "
        "AND status_to = 'attente_prod' ORDER BY date DESC",
        (intervention_id,),
    )
    return lignes[0][0]


def test_sans_motif_explicite_le_passage_est_refuse(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    resp = _put(client, admin, intervention_id)
    assert resp.status_code == 400, resp.text
    motifs = {r["code"] for r in resp.json()["audit"]["reasons"]}
    assert {
        "PRODUCTION_TO_RELEASE",
        "PRODUCTION_STOP_TO_PLAN",
        "PRODUCTION_ACCESS_DENIED",
        "OTHER",
    } <= motifs
    statut = instance.sql(
        "SELECT status_actual FROM intervention WHERE id = %s", (intervention_id,)
    )
    assert statut[0][0] != "attente_prod"


def test_avec_motif_la_note_du_journal_porte_le_libelle(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    resp = _put(client, admin, intervention_id, reason_code="PRODUCTION_ACCESS_DENIED")
    assert resp.status_code == 200, resp.text
    assert _note(instance, intervention_id) == "Accès refusé"


def test_autre_exige_un_texte_repris_en_note(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    assert _put(client, admin, intervention_id, reason_code="OTHER").status_code == 400
    resp = _put(client, admin, intervention_id, reason_code="OTHER", reason_text="Grève")
    assert resp.status_code == 200, resp.text
    assert _note(instance, intervention_id) == "Autre raison : Grève"


def test_le_journal_de_statut_exige_aussi_le_motif(client, admin, instance):
    intervention_id, _ = intervention_liee(client, admin, instance)
    statut = instance.sql(
        "SELECT status_actual FROM intervention WHERE id = %s", (intervention_id,)
    )
    corps = {
        "intervention_id": intervention_id,
        "status_from": statut[0][0],
        "status_to": "attente_prod",
        "technician_id": admin.id,
        "date": "2026-12-19T10:00:00",
    }
    refus = client.post("/intervention-status-log", headers=admin.headers, json=corps)
    assert refus.status_code == 400, refus.text
    ok = client.post(
        "/intervention-status-log",
        headers=admin.headers,
        json={**corps, "reason_code": "PRODUCTION_TO_RELEASE"},
    )
    assert ok.status_code == 201, ok.text
    assert ok.json()["notes"] == "Machine à libérer par la production"
