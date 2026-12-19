"""Migration 0031 : index sur intervention_action.intervention_id (INS-01)."""

import importlib.util
from pathlib import Path

import pytest

pytestmark = pytest.mark.integration

_MIGRATION = (
    Path(__file__).resolve().parents[2] / "alembic/versions/0031_index_action_intervention.py"
)
_INDEX = "idx_intervention_action_intervention_id"


def _migration():
    spec = importlib.util.spec_from_file_location("migration_0031", _MIGRATION)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _index(instance):
    return instance.sql(
        "SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname = %s",
        (_INDEX,),
    )


def test_revision_et_parent():
    module = _migration()
    assert module.revision == "0031_index_action_intervention"
    assert module.down_revision == "0030_priorite_demande"


def test_index_pose_sur_intervention_id(instance):
    rows = _index(instance)
    assert len(rows) == 1
    assert "intervention_action" in rows[0][0]
    assert "(intervention_id)" in rows[0][0]


def test_rejouable_et_downgrade(instance):
    module = _migration()
    for statement in module.upgrade_statements():
        instance.sql(statement)
    assert len(_index(instance)) == 1

    for statement in module.downgrade_statements():
        instance.sql(statement)
    assert _index(instance) == []

    for statement in module.upgrade_statements():
        instance.sql(statement)
    assert len(_index(instance)) == 1
