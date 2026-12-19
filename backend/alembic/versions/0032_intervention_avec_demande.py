"""Toute intervention créée porte une demande (DIS-01, ADR 0049)

La règle de l'ADR 0025 (une intervention est issue d'une demande) n'était vérifiée que par
l'API. Deux triggers de contrainte différés, vérifiés au commit, la font porter par la base :

- création d'une intervention : au commit, au moins une demande doit la référencer
  (intervention_request.intervention_id). Différé, car le code insère l'intervention avant
  de lier la demande, dans la même transaction ;
- retrait d'un lien (demande détachée, rattachée ailleurs ou supprimée) : l'intervention
  qui avait une demande en garde au moins une. Une intervention supprimée n'est pas
  contrôlée.

Le nombre de demandes n'est pas fixé ici : une seule par intervention reste imposée par
intervention_request_intervention_id_key ; le rattachement de plusieurs demandes (backlog
« rattacher une demande à une intervention existante ») n'aura que celle-là à revoir.

Effet sur les données existantes : aucune ligne modifiée ni contrôlée. Les interventions
anciennes sans demande (antérieures au module des demandes) restent valides : la règle
s'applique à la création (décision de l'utilisateur du 2026-12-19).
Retour arrière : le downgrade retire les triggers et leurs fonctions ; aucune donnée touchée.

Revision ID: 0032_intervention_avec_demande
Revises: 0031_index_action_intervention
Create Date: 2026-12-19
"""

from __future__ import annotations

from typing import Union

from alembic import op

revision: str = "0032_intervention_avec_demande"
down_revision: Union[str, None] = "0031_index_action_intervention"
branch_labels: Union[str, tuple[str, ...], None] = None
depends_on: Union[str, tuple[str, ...], None] = None

ON_CREATE = "trg_intervention_requires_request"
ON_UNLINK = "trg_request_unlink_keeps_one"

# Message repris tel quel par l'API (code SQLSTATE 23514 : contrainte non respectée).
_FN_ON_CREATE = """
CREATE OR REPLACE FUNCTION public.fn_intervention_requires_request()
RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
    -- Supprimée dans la même transaction : rien à contrôler.
    IF NOT EXISTS (SELECT 1 FROM public.intervention WHERE id = NEW.id) THEN
        RETURN NULL;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM public.intervention_request WHERE intervention_id = NEW.id
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = 'check_violation',
            MESSAGE = format('Intervention %s sans demande d''intervention', NEW.id);
    END IF;
    RETURN NULL;
END
$fn$
"""

_FN_ON_UNLINK = """
CREATE OR REPLACE FUNCTION public.fn_request_unlink_keeps_one()
RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
    IF OLD.intervention_id IS NULL THEN
        RETURN NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.intervention WHERE id = OLD.intervention_id) THEN
        RETURN NULL;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM public.intervention_request WHERE intervention_id = OLD.intervention_id
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = 'check_violation',
            MESSAGE = format('Intervention %s sans demande d''intervention', OLD.intervention_id);
    END IF;
    RETURN NULL;
END
$fn$
"""

_TRIGGERS = f"""
DO $trg$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = '{ON_CREATE}' AND tgrelid = 'public.intervention'::regclass
    ) THEN
        CREATE CONSTRAINT TRIGGER {ON_CREATE}
            AFTER INSERT ON public.intervention
            DEFERRABLE INITIALLY DEFERRED
            FOR EACH ROW EXECUTE FUNCTION public.fn_intervention_requires_request();
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = '{ON_UNLINK}' AND tgrelid = 'public.intervention_request'::regclass
    ) THEN
        CREATE CONSTRAINT TRIGGER {ON_UNLINK}
            AFTER UPDATE OF intervention_id OR DELETE ON public.intervention_request
            DEFERRABLE INITIALLY DEFERRED
            FOR EACH ROW EXECUTE FUNCTION public.fn_request_unlink_keeps_one();
    END IF;
END
$trg$
"""


def upgrade_statements() -> list[str]:
    """Instructions de upgrade, exposées pour que les tests les rejouent sur une base."""
    return [_FN_ON_CREATE, _FN_ON_UNLINK, _TRIGGERS]


def downgrade_statements() -> list[str]:
    return [
        f"DROP TRIGGER IF EXISTS {ON_UNLINK} ON public.intervention_request",
        f"DROP TRIGGER IF EXISTS {ON_CREATE} ON public.intervention",
        "DROP FUNCTION IF EXISTS public.fn_request_unlink_keeps_one()",
        "DROP FUNCTION IF EXISTS public.fn_intervention_requires_request()",
    ]


def upgrade() -> None:
    for statement in upgrade_statements():
        op.execute(statement)


def downgrade() -> None:
    for statement in downgrade_statements():
        op.execute(statement)
