"""Index sur intervention_action.intervention_id (INS-01)

La dernière activité d'une intervention (LAST_ACTIVITY_SQL, api/jobs/repo.py) est une
sous-requête corrélée par intervention : sans index, chaque ligne parcourt toute la table
des actions. Les actions d'une intervention sont aussi lues par cette colonne partout.

Effet sur les données : aucune ligne modifiée. Index conditionnel par nom, rejouable.
Retour arrière : le downgrade retire l'index ; aucune donnée touchée.

Revision ID: 0031_index_action_intervention
Revises: 0030_priorite_demande
Create Date: 2026-12-19
"""

from __future__ import annotations

from typing import Union

from alembic import op

revision: str = "0031_index_action_intervention"
down_revision: Union[str, None] = "0030_priorite_demande"
branch_labels: Union[str, tuple[str, ...], None] = None
depends_on: Union[str, tuple[str, ...], None] = None

INDEX = "idx_intervention_action_intervention_id"


def upgrade_statements() -> list[str]:
    """Instructions de upgrade, exposées pour que les tests les rejouent sur une base."""
    return [
        f"CREATE INDEX IF NOT EXISTS {INDEX} "
        "ON public.intervention_action USING btree (intervention_id)"
    ]


def downgrade_statements() -> list[str]:
    return [f"DROP INDEX IF EXISTS public.{INDEX}"]


def upgrade() -> None:
    for statement in upgrade_statements():
        op.execute(statement)


def downgrade() -> None:
    for statement in downgrade_statements():
        op.execute(statement)
