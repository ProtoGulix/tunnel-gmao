"""Fiche PDF : l'auteur d'un changement de statut garde ses initiales.

Depuis ADR 0029, les triggers écrivent l'auteur dans changed_by et laissent
technician_id vide : la fiche affichait « N/A »."""

import secrets

import pytest

from api.exports.pdf_generator import PDFGenerator
from api.exports.repo import ExportRepository

pytestmark = pytest.mark.integration


def test_statut_ecrit_par_trigger_expose_les_initiales_de_son_auteur(instance, make_user):
    auteur = make_user("TECH")
    instance.sql("UPDATE tunnel_user SET initial = 'ZQ' WHERE id = %s", (auteur.id,))
    machine_id = instance.sql(
        "INSERT INTO machine (code, name) VALUES (%s, 'Presse fiche') RETURNING id",
        (f"FI-{secrets.token_hex(6)}",),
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
        (f"FN-{secrets.token_hex(6)}",),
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


def test_historique_des_statuts_en_libelles_sans_note_automatique(instance, make_user):
    auteur = make_user("TECH")
    machine_id = instance.sql(
        "INSERT INTO machine (code, name) VALUES (%s, 'Presse libellés') RETURNING id",
        (f"FL-{secrets.token_hex(6)}",),
    )[0][0]
    inter_id = instance.insert_intervention(
        "INSERT INTO intervention (title, machine_id, type_inter, tech_id, tech_initials) "
        "VALUES ('Libellés', %s, 'CUR', %s, 'ZS') RETURNING id",
        (machine_id, auteur.id),
    )[0][0]
    instance.sql(
        "INSERT INTO intervention_status_log (id, intervention_id, status_from, status_to, "
        "changed_by, notes) VALUES (gen_random_uuid(), %s, 'ouvert', 'attente_prod', %s, %s)",
        (inter_id, auteur.id, "Accès refusé"),
    )
    instance.sql(
        "INSERT INTO intervention_status_log (id, intervention_id, status_from, status_to, "
        "changed_by, notes) VALUES (gen_random_uuid(), %s, 'attente_prod', 'ouvert', %s, %s)",
        (inter_id, auteur.id, "Changement statut automatique"),
    )

    data = ExportRepository().get_intervention_export_data(str(inter_id))
    motifs = {log["status_to"]: log["reason"] for log in data["status_logs"]}
    libelle = {log["status_to"]: log["status_label"] for log in data["status_logs"]}
    assert motifs["attente_prod"] == "Accès refusé"
    assert motifs["ouvert"] is None
    assert libelle["attente_prod"] != "attente_prod"

    html = PDFGenerator().render_html(data)
    historique = html.split("Historique des statuts")[-1].split("</table>")[0]
    assert "→" not in historique
    assert "None" not in historique
    assert "N/A" not in historique
    assert "Accès refusé" in historique
    assert "automatique" not in historique
    assert 'class="logo" src="data:image/png;base64,' in html  # logo présent
