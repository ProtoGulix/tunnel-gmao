"""Mot de passe du premier admin fourni par deploy/.env, jamais affiché (INS-02)."""

import pytest

from scripts import bootstrap


def test_absent_donne_none(monkeypatch):
    monkeypatch.delenv("ADMIN_INITIAL_PASSWORD", raising=False)
    assert bootstrap.initial_password_from_env() is None


def test_trop_court_refuse(monkeypatch):
    monkeypatch.setenv("ADMIN_INITIAL_PASSWORD", "court")
    with pytest.raises(bootstrap.BootstrapError):
        bootstrap.initial_password_from_env()


def test_fourni_jamais_affiche(monkeypatch, capsys):
    monkeypatch.setenv("ADMIN_INITIAL_PASSWORD", "Secret-tres-long-42")
    assert bootstrap.initial_password_from_env() == "Secret-tres-long-42"
    bootstrap.announce_admin("a@example.org", None)
    out = capsys.readouterr().out
    assert "Secret-tres-long-42" not in out
    assert "ADMIN_INITIAL_PASSWORD dans deploy/.env" in out
