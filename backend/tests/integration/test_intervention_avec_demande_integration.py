"""Toute intervention créée porte une demande, garanti par la base (DIS-01, ADR 0049)."""

import importlib.util
import secrets
from pathlib import Path

import psycopg2
import pytest

from tests.integration.etape2_helpers import machine

pytestmark = pytest.mark.integration

MIGRATION = (
    Path(__file__).resolve().parents[2] / "alembic/versions/0032_intervention_avec_demande.py"
)


def _module():
    spec = importlib.util.spec_from_file_location("m0032", MIGRATION)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _transaction(instance, *statements):
    """Joue les requêtes dans UNE transaction ; renvoie les lignes de la dernière."""
    conn = psycopg2.connect(instance.owner_url)
    try:
        with conn.cursor() as cur:
            rows = []
            for query, params in statements:
                cur.execute(query, params)
                rows = cur.fetchall() if cur.description else []
        conn.commit()
        return rows
    finally:
        conn.close()


def _insert_intervention(machine_id, intervention_id):
    return (
        "INSERT INTO intervention (id, title, machine_id, type_inter, tech_initials) "
        "VALUES (%s, 'DIS', %s, 'CUR', %s)",
        (intervention_id, machine_id, f"D{secrets.token_hex(2).upper()}"),
    )


def _insert_request(machine_id, intervention_id=None):
    return (
        "INSERT INTO intervention_request (code, machine_id, demandeur_nom, description, "
        "statut, intervention_id) VALUES (%s, %s, 'Test', 'DIS', 'acceptee', %s) RETURNING id",
        (f"DI-DIS-{secrets.token_hex(4)}", machine_id, intervention_id),
    )


def _new_id(instance):
    return instance.sql("SELECT gen_random_uuid()::text")[0][0]


def test_intervention_sans_demande_refusee_au_commit(instance):
    m = machine(instance)
    iid = _new_id(instance)
    with pytest.raises(psycopg2.errors.CheckViolation, match="sans demande"):
        _transaction(instance, _insert_intervention(m, iid))
    assert instance.sql("SELECT count(*) FROM intervention WHERE id = %s", (iid,))[0][0] == 0


def test_demande_liee_dans_la_meme_transaction_acceptee(instance):
    m = machine(instance)
    iid = _new_id(instance)
    _transaction(instance, _insert_intervention(m, iid), _insert_request(m, iid))
    assert instance.sql("SELECT count(*) FROM intervention WHERE id = %s", (iid,))[0][0] == 1


def test_retirer_la_derniere_demande_est_refuse(instance):
    m = machine(instance)
    iid = _new_id(instance)
    di = _transaction(instance, _insert_intervention(m, iid), _insert_request(m, iid))[0][0]
    with pytest.raises(psycopg2.errors.CheckViolation):
        instance.sql("UPDATE intervention_request SET intervention_id = NULL WHERE id = %s", (di,))
    with pytest.raises(psycopg2.errors.CheckViolation):
        instance.sql("DELETE FROM intervention_request WHERE id = %s", (di,))
    lien = instance.sql(
        "SELECT intervention_id::text FROM intervention_request WHERE id = %s", (di,)
    )
    assert lien == [(iid,)]


def test_remplacer_la_demande_dans_une_transaction_est_permis(instance):
    m = machine(instance)
    iid = _new_id(instance)
    di = _transaction(instance, _insert_intervention(m, iid), _insert_request(m, iid))[0][0]
    autre = _transaction(instance, _insert_request(m))[0][0]
    _transaction(
        instance,
        ("UPDATE intervention_request SET intervention_id = NULL WHERE id = %s", (di,)),
        ("UPDATE intervention_request SET intervention_id = %s WHERE id = %s", (iid, autre)),
    )
    lien = "SELECT id::text FROM intervention_request WHERE intervention_id = %s"
    assert instance.sql(lien, (iid,)) == [(str(autre),)]


def test_suppression_de_l_intervention_reste_possible(instance):
    m = machine(instance)
    iid = _new_id(instance)
    di = _transaction(instance, _insert_intervention(m, iid), _insert_request(m, iid))[0][0]
    instance.sql("DELETE FROM intervention WHERE id = %s", (iid,))
    assert instance.sql(
        "SELECT intervention_id FROM intervention_request WHERE id = %s", (di,)
    ) == [(None,)]


def test_intervention_ancienne_sans_demande_reste_modifiable(instance):
    m = machine(instance)
    iid = _new_id(instance)
    query, params = _insert_intervention(m, iid)
    instance.sql_without_request_check(query, params)
    instance.sql("UPDATE intervention SET title = 'Ancienne' WHERE id = %s", (iid,))
    assert instance.sql("SELECT title FROM intervention WHERE id = %s", (iid,)) == [("Ancienne",)]


def test_creation_par_l_api_avec_demande_passe(client, admin, instance):
    m = machine(instance)
    resp = client.post(
        "/interventions",
        headers=admin.headers,
        json={
            "machine_id": m,
            "type_inter": "CUR",
            "tech_id": admin.id,
            "request": {"demandeur_nom": "Atelier", "description": "Fuite DIS"},
        },
    )
    assert resp.status_code in (200, 201), resp.text


def test_migration_rejouable_et_retour_arriere(instance):
    module = _module()
    assert module.down_revision == "0031_index_action_intervention"
    for statement in module.upgrade_statements():
        instance.sql(statement)
    noms = ("trg_intervention_requires_request", "trg_request_unlink_keeps_one")
    compte = "SELECT count(*) FROM pg_trigger WHERE tgname = ANY(%s)"
    assert instance.sql(compte, (list(noms),)) == [(2,)]
    try:
        for statement in module.downgrade_statements():
            instance.sql(statement)
        assert instance.sql(compte, (list(noms),)) == [(0,)]
    finally:
        for statement in module.upgrade_statements():
            instance.sql(statement)
    assert instance.sql(compte, (list(noms),)) == [(2,)]
