"""Motifs d'attente production d'une intervention

Passer une intervention en « attente production » exige un motif choisi dans la fenêtre
commune (décision `intervention_awaiting_production`). Cette migration :
- ajoute trois motifs de catégorie user, entité intervention ;
- ajoute la décision à OTHER (texte obligatoire).
Idempotent.

Effet sur les données : jusqu'à trois lignes ajoutées dans audit_reason_code ; OTHER reçoit
une décision de plus. Aucune donnée utilisateur modifiée. Retour arrière : le downgrade retire
la décision de OTHER et supprime les motifs seulement si aucun audit_log ne les référence
(clé étrangère audit_log_reason_code_id_fkey : une trace doit garder un motif lisible).

Revision ID: 0033_motifs_attente_production
Revises: 0032_intervention_avec_demande
Create Date: 2026-12-19
"""

from __future__ import annotations

from typing import Union

from alembic import op

revision: str = "0033_motifs_attente_production"
down_revision: Union[str, None] = "0032_intervention_avec_demande"
branch_labels: Union[str, tuple[str, ...], None] = None
depends_on: Union[str, tuple[str, ...], None] = None

# (code, libellé, couleur, description) : littéraux fixes, quotes doublées.
_MOTIFS = (
    (
        "PRODUCTION_TO_RELEASE",
        "Machine à libérer par la production",
        "#d97706",
        "La production doit libérer la machine pour poursuivre.",
    ),
    (
        "PRODUCTION_STOP_TO_PLAN",
        "Arrêt de production à planifier",
        "#2563eb",
        "Un arrêt de production est à planifier.",
    ),
    (
        "PRODUCTION_ACCESS_DENIED",
        "Accès refusé",
        "#dc2626",
        "L''accès à la machine est refusé.",
    ),
)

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
            f"'{{intervention_awaiting_production}}', '{color}', '{description}', true WHERE NOT EXISTS "
            f"(SELECT 1 FROM public.audit_reason_code WHERE code = '{code}') "
            "ON CONFLICT (code) DO NOTHING"
        )
    statements += [
        "UPDATE public.audit_reason_code SET decision_types = "
        "array_append(COALESCE(decision_types, '{}'), 'intervention_awaiting_production') "
        "WHERE code = 'OTHER' AND decision_types IS NOT NULL "
        "AND NOT ('intervention_awaiting_production' = ANY(decision_types))",
        # Séquence recalée (nommée explicitement : pas de OWNED BY, voir 0004) sans reculer.
        f"SELECT setval('{_SEQ}', GREATEST((SELECT COALESCE(MAX(id), 1) FROM "
        f"public.audit_reason_code), (SELECT last_value FROM {_SEQ})))",
    ]
    return statements


def downgrade_statements() -> list[str]:
    codes = ", ".join(f"'{motif[0]}'" for motif in _MOTIFS)
    return [
        "UPDATE public.audit_reason_code SET decision_types = "
        "array_remove(decision_types, 'intervention_awaiting_production') WHERE code = 'OTHER' "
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
