"""Fiche PDF : l'auteur d'un changement de statut garde ses initiales.

Depuis ADR 0029, les triggers écrivent l'auteur dans changed_by et laissent
technician_id vide : la fiche affichait « N/A »."""

import secrets

import pytest

from api.exports.repo import ExportRepository

pytestmark = pytest.mark.integration


def test_statut_ecrit_par_trigger_expose_les_initiales_de_son_auteur(instance, make_user):
    auteur = make_user("TECH")
    instance.sql("UPDATE tunnel_user SET initial = 'ZQ' WHERE id = %s", (auteur.id,))
    machine_id = instance.sql(
        "INSERT INTO machine (code, name) VALUES (%s, 'Presse fiche') RETURNING id",
        (f"FI-{secrets.token_hex(3)}",),
    )[0][0]
    inter_id = instance.insert_intervention(
        "INSERT INTO intervention (title, machine_id, type_inter, tech_id, tech_initials) "
        "VALUES ('Fiche', %s, 'CUR', %s, 'ZQ') RETURNING id",
        (machine_id, auteur.id),
    )[0][0]
    instance.sql(
        "INSERT INTO intervention_status_log (id, intervention_id, status_from, status_to, changed_by) "
        "VALUES (gen_random_uuid(), %s, 'ouvert', 'attente_prod', %s)",
        (inter_id, auteur.id),
    )

    logs = ExportRepository().get_intervention_export_data(str(inter_id))["status_logs"]

    assert logs[-1]["technician_id"]["initial"] == "ZQ"


def test_la_note_du_changement_de_statut_est_exposee(instance, make_user):
    auteur = make_user("TECH")
    machine_id = instance.sql(
        "INSERT INTO machine (code, name) VALUES (%s, 'Presse note') RETURNING id",
        (f"FN-{secrets.token_hex(3)}",),
    )[0][0]
    inter_id = instance.insert_intervention(
        "INSERT INTO intervention (title, machine_id, type_inter, tech_id, tech_initials) "
        "VALUES ('Note', %s, 'CUR', %s, 'ZR') RETURNING id",
        (machine_id, auteur.id),
    )[0][0]
    instance.sql(
        "INSERT INTO intervention_status_log (id, intervention_id, status_from, status_to, "
        "changed_by, notes) VALUES (gen_random_uuid(), %s, 'ouvert', 'attente_prod', %s, 'Grève')",
        (inter_id, auteur.id),
    )

    logs = ExportRepository().get_intervention_export_data(str(inter_id))["status_logs"]

    assert logs[-1]["notes"] == "Grève"
