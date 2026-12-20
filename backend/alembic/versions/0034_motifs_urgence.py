"""Motifs de changement d'urgence d'une intervention

Changer la priorité d'une intervention exige un motif choisi dans la fenêtre commune
(décision `intervention_priority_changed`). Cette migration :
- ajoute quatre motifs de catégorie user, entité intervention ;
- ajoute la décision à OTHER (texte obligatoire).
Idempotent.

Effet sur les données : jusqu'à quatre lignes ajoutées dans audit_reason_code ; OTHER reçoit
une décision de plus. Aucune donnée utilisateur modifiée. Retour arrière : le downgrade retire
la décision de OTHER et supprime les motifs seulement si aucun audit_log ne les référence
(clé étrangère audit_log_reason_code_id_fkey : une trace doit garder un motif lisible).

Revision ID: 0034_motifs_urgence
Revises: 0033_motifs_attente_production
Create Date: 2026-12-20
"""

from __future__ import annotations

from typing import Union

from alembic import op

revision: str = "0034_motifs_urgence"
down_revision: Union[str, None] = "0033_motifs_attente_production"
branch_labels: Union[str, tuple[str, ...], None] = None
depends_on: Union[str, tuple[str, ...], None] = None

# (code, libellé, couleur, description) : littéraux fixes, quotes doublées.
_MOTIFS = (
    (
        "PRIORITY_PRODUCTION_IMPACT",
        "Impact sur la production",
        "#dc2626",
        "La production est arrêtée ou ralentie.",
    ),
    (
        "PRIORITY_WORSENED",
        "Situation aggravée",
        "#d97706",
        "La panne ou le risque a empiré.",
    ),
    (
        "PRIORITY_EASED",
        "Situation allégée",
        "#2563eb",
        "La panne ou le risque a diminué.",
    ),
    (
        "PRIORITY_INPUT_ERROR",
        "Erreur de saisie",
        "#6b7280",
        "La priorité d''origine était mal choisie.",
    ),
)

_DECISION = "intervention_priority_changed"
_SEQ = "public.audit_reason_code_id_seq"


def upgrade_statements() -> list[str]:
    """Instructions de upgrade, exposées pour que les tests les rejouent sur une base."""
    statements = []
    for code, label, color, description in _MOTIFS:
        statements.append(
            "INSERT INTO public.audit_reason_code (id, code, label, category, entity_types, "
            "decision_types, color, description, is_active) SELECT "
            "(SELECT COALESCE(MAX(id), 0) + 1 FROM public.audit_reason_code), "
            f"'{code}', '{label}', 'user', '{{intervention}}', "
            f"'{{{_DECISION}}}', '{color}', '{description}', true WHERE NOT EXISTS "
            f"(SELECT 1 FROM public.audit_reason_code WHERE code = '{code}') "
            "ON CONFLICT (code) DO NOTHING"
        )
    statements += [
        "UPDATE public.audit_reason_code SET decision_types = "
        f"array_append(COALESCE(decision_types, '{{}}'), '{_DECISION}') "
        "WHERE code = 'OTHER' AND decision_types IS NOT NULL "
        f"AND NOT ('{_DECISION}' = ANY(decision_types))",
        f"SELECT setval('{_SEQ}', GREATEST((SELECT COALESCE(MAX(id), 1) FROM "
        f"public.audit_reason_code), (SELECT last_value FROM {_SEQ})))",
    ]
    return statements


def downgrade_statements() -> list[str]:
    codes = ", ".join(f"'{motif[0]}'" for motif in _MOTIFS)
    return [
        "UPDATE public.audit_reason_code SET decision_types = "
        f"array_remove(decision_types, '{_DECISION}') WHERE code = 'OTHER' "
        "AND decision_types IS NOT NULL",
        f"DELETE FROM public.audit_reason_code r WHERE r.code IN ({codes}) "
        "AND NOT EXISTS (SELECT 1 FROM public.audit_log l WHERE l.reason_code_id = r.id)",
    ]


def upgrade() -> None:
    for statement in upgrade_statements():
        op.execute(statement)


def downgrade() -> None:
    for statement in downgrade_statements():
        op.execute(statement)
