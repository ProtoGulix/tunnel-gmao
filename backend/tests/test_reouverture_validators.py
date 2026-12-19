"""Motif exigé pour rouvrir une intervention fermée (ADR 0028) : règles du validator."""

import pytest

from api.errors.exceptions import AuditReasonRequiredError, ValidationError
from api.interventions.validators import (
    ensure_production_wait_reason,
    ensure_reopen_reason,
    is_entering_production_wait,
    is_reopening,
)

MOTIFS = [
    {"code": "ROUTINE", "label": "Routine", "category": "auto", "decision_types": None},
    {"code": "SYSTEM_CASCADE", "label": "Cascade", "category": "system", "decision_types": None},
    {
        "code": "INTERVENTION_REWORK",
        "label": "Travail à reprendre",
        "category": "user",
        "decision_types": ["intervention_reopened"],
    },
    {
        "code": "OTHER",
        "label": "Autre",
        "category": "user",
        "decision_types": ["task_done", "intervention_reopened"],
    },
    {
        "code": "EQUIPMENT_FAILURE",
        "label": "Panne",
        "category": "manual",
        "decision_types": None,
    },
]


@pytest.mark.parametrize(
    ("actuel", "nouveau", "attendu"),
    [
        ("ferme", "ouvert", True),
        ("ferme", "attente_pieces", True),
        ("ferme", "ferme", False),
        ("ouvert", "attente_pieces", False),
        ("ferme", None, False),
    ],
)
def test_seule_la_sortie_de_ferme_est_une_reouverture(actuel, nouveau, attendu):
    assert is_reopening(actuel, nouveau) is attendu


@pytest.mark.parametrize("code", ["ROUTINE", "SYSTEM_CASCADE"])
def test_motif_auto_ou_systeme_redemande_les_seuls_motifs_de_reouverture(code):
    with pytest.raises(AuditReasonRequiredError) as erreur:
        ensure_reopen_reason(code, None, MOTIFS)
    proposes = {r["code"] for r in erreur.value.audit["reasons"]}
    assert proposes == {"INTERVENTION_REWORK", "OTHER"}


def test_motif_inconnu_ou_desactive_refuse():
    # La liste reçue ne contient que les motifs actifs : un motif désactivé y est absent.
    with pytest.raises(ValidationError):
        ensure_reopen_reason("INTERVENTION_CLOSED_BY_MISTAKE", None, MOTIFS)


def test_motif_d_une_autre_decision_refuse():
    with pytest.raises(ValidationError):
        ensure_reopen_reason("EQUIPMENT_FAILURE", None, MOTIFS)


def test_autre_exige_un_texte():
    with pytest.raises(ValidationError):
        ensure_reopen_reason("OTHER", "  ", MOTIFS)
    ensure_reopen_reason("OTHER", "Client a rappelé", MOTIFS)


def test_motif_de_reouverture_accepte():
    ensure_reopen_reason("INTERVENTION_REWORK", None, MOTIFS)


# Passage en attente production : même mécanisme, décision propre
ATTENTE = [
    {"code": "ROUTINE", "label": "Routine", "category": "auto", "decision_types": None},
    {
        "code": "PRODUCTION_ACCESS_DENIED",
        "label": "Accès refusé",
        "category": "user",
        "decision_types": ["intervention_awaiting_production"],
    },
    {
        "code": "OTHER",
        "label": "Autre",
        "category": "user",
        "decision_types": ["intervention_awaiting_production"],
    },
    {
        "code": "INTERVENTION_REWORK",
        "label": "Travail à reprendre",
        "category": "user",
        "decision_types": ["intervention_reopened"],
    },
]


@pytest.mark.parametrize(
    ("actuel", "nouveau", "attendu"),
    [
        ("ouvert", "attente_prod", True),
        ("attente_prod", "attente_prod", False),
        ("ouvert", "attente_pieces", False),
        ("ouvert", None, False),
    ],
)
def test_entree_en_attente_production(actuel, nouveau, attendu):
    assert is_entering_production_wait(actuel, nouveau) is attendu


def test_attente_production_sans_motif_explicite_redemande_les_motifs():
    with pytest.raises(AuditReasonRequiredError) as erreur:
        ensure_production_wait_reason("ROUTINE", None, ATTENTE)
    proposes = {r["code"] for r in erreur.value.audit["reasons"]}
    assert proposes == {"PRODUCTION_ACCESS_DENIED", "OTHER"}


def test_attente_production_refuse_le_motif_d_une_autre_decision():
    with pytest.raises(ValidationError):
        ensure_production_wait_reason("INTERVENTION_REWORK", None, ATTENTE)


def test_attente_production_note_du_journal():
    assert (
        ensure_production_wait_reason("PRODUCTION_ACCESS_DENIED", None, ATTENTE) == "Accès refusé"
    )
    note = ensure_production_wait_reason("OTHER", " Grève ", ATTENTE)
    assert note == "Autre : Grève"
    with pytest.raises(ValidationError):
        ensure_production_wait_reason("OTHER", " ", ATTENTE)
