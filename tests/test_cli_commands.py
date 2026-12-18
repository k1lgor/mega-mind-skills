"""CLI command tests for ``mmo``: init, doctor, check, and process entry points."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest
from click.testing import CliRunner

import mega_mind.cli as cli_module
from mega_mind.cli import cli
from mega_mind.installer import install_skills

ROOT = Path(__file__).resolve().parent.parent


def _pyproject_version() -> str:
    text = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    match = re.search(r'(?m)^version\s*=\s*"([^"]+)"', text)
    assert match, "pyproject.toml has no [project] version"
    return match.group(1)


# ---------------------------------------------------------------------------
# mmo init
# ---------------------------------------------------------------------------


def test_init_bare_creates_agent_tree(tmp_path: Path):
    result = CliRunner().invoke(cli, ["init", str(tmp_path)])
    assert result.exit_code == 0, result.output
    assert (tmp_path / ".agent" / "AGENTS.md").exists()
    assert (tmp_path / ".agent" / "shared" / "skills-manifest.json").exists()
    assert (tmp_path / ".agent" / "shared" / "routing.json").exists()
    assert (tmp_path / ".agent" / "hooks" / "hooks.json").exists()
    assert list((tmp_path / ".agent" / "skills").glob("*/SKILL.md"))
    # bare install must not create any platform-specific tree
    for rel in (".github", ".claude", ".opencode", ".codex", ".pi"):
        assert not (tmp_path / rel).exists(), rel


def test_init_refuses_existing_tree_without_force_and_allows_force(tmp_path: Path):
    first = CliRunner().invoke(cli, ["init", str(tmp_path)])
    assert first.exit_code == 0, first.output

    second = CliRunner().invoke(cli, ["init", str(tmp_path)])
    assert second.exit_code == 1
    assert "[ERROR]" in second.output
    assert "already exists" in second.output
    assert "Use --force" in second.output

    forced = CliRunner().invoke(cli, ["init", str(tmp_path), "--force"])
    assert forced.exit_code == 0, forced.output
    assert (tmp_path / ".agent" / "AGENTS.md").exists()


def test_init_claude_flag_installs_only_claude(tmp_path: Path):
    result = CliRunner().invoke(cli, ["init", str(tmp_path), "--claude"])
    assert result.exit_code == 0, result.output
    assert (tmp_path / "CLAUDE.md").exists()
    assert list((tmp_path / ".claude" / "skills").glob("*/SKILL.md"))
    assert (tmp_path / ".claude" / "shared" / "skills-manifest.json").exists()
    assert (tmp_path / ".claude" / "hooks" / "hooks.json").exists()
    # platform flag installs ONLY that platform — .agent/ and others are absent
    assert not (tmp_path / ".agent").exists()
    assert not (tmp_path / ".codex").exists()


def test_init_codex_flag_installs_only_codex(tmp_path: Path):
    result = CliRunner().invoke(cli, ["init", str(tmp_path), "--codex"])
    assert result.exit_code == 0, result.output
    assert (tmp_path / "AGENTS.md").exists()
    assert list((tmp_path / ".codex" / "skills").glob("*/SKILL.md"))
    assert (tmp_path / ".codex" / "shared" / "skills-manifest.json").exists()
    assert (tmp_path / ".codex" / "hooks" / "hooks.json").exists()
    assert not (tmp_path / ".agent").exists()
    assert not (tmp_path / ".claude").exists()


@pytest.mark.parametrize(
    "flag, rel",
    [
        ("--copilot", ".github"),
        ("--claude", ".claude"),
        ("--opencode", ".opencode"),
        ("--codex", ".codex"),
        ("--pi", ".pi"),
    ],
)
def test_init_platform_flag_creates_missing_nested_target(
    tmp_path: Path, flag: str, rel: str
):
    """Each platform flavour must create a not-yet-existing TARGET_DIR itself."""
    target = tmp_path / "new" / "nested"
    assert not target.exists()
    result = CliRunner().invoke(cli, ["init", str(target), flag])
    assert result.exit_code == 0, result.output
    assert len(list((target / rel / "skills").glob("*/SKILL.md"))) == 53
    assert not (target / ".agent").exists()


# ---------------------------------------------------------------------------
# mmo doctor
# ---------------------------------------------------------------------------


def test_doctor_healthy_after_init(tmp_path: Path, monkeypatch):
    result = CliRunner().invoke(cli, ["init", str(tmp_path)])
    assert result.exit_code == 0, result.output

    monkeypatch.setattr(cli_module, "_which", lambda name: "C:/fake/context-mode")
    doctor = CliRunner().invoke(cli, ["doctor", str(tmp_path)])
    assert doctor.exit_code == 0, doctor.output
    assert "environment healthy" in doctor.output
    assert "[FAIL]" not in doctor.output


def test_doctor_reports_missing_context_mode(tmp_path: Path, monkeypatch):
    install_skills(str(tmp_path), force=True)

    monkeypatch.setattr(cli_module, "_which", lambda name: None)
    doctor = CliRunner().invoke(cli, ["doctor", str(tmp_path)])
    assert doctor.exit_code == 1, doctor.output
    assert "context-mode not found on PATH" in doctor.output
    assert "[FAIL]" in doctor.output


def test_doctor_reports_tampered_installed_skill(tmp_path: Path, monkeypatch):
    install_skills(str(tmp_path), force=True)
    target = tmp_path / ".agent" / "skills" / "debugging" / "SKILL.md"
    target.write_text("# tampered", encoding="utf-8", newline="\n")

    monkeypatch.setattr(cli_module, "_which", lambda name: "C:/fake/context-mode")
    doctor = CliRunner().invoke(cli, ["doctor", str(tmp_path)])
    assert doctor.exit_code == 1, doctor.output
    assert "debugging" in doctor.output
    assert "[FAIL]" in doctor.output


# ---------------------------------------------------------------------------
# mmo check / version / module entry point
# ---------------------------------------------------------------------------


def test_mmo_check_help_is_available():
    result = CliRunner().invoke(cli, ["check", "--help"])
    assert result.exit_code == 0, result.output
    assert "Maintainer gate" in result.output


def test_python_m_mega_mind_reports_version():
    version = _pyproject_version()
    env = dict(os.environ)
    env["PYTHONPATH"] = str(ROOT / "src") + os.pathsep + env.get("PYTHONPATH", "")
    result = subprocess.run(
        [sys.executable, "-m", "mega_mind", "--version"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        env=env,
        timeout=120,
    )
    assert result.returncode == 0, result.stderr
    assert version in result.stdout


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------


def test_find_repo_root_from_repo_root_and_outside(tmp_path: Path, monkeypatch):
    monkeypatch.chdir(ROOT)
    assert cli_module._find_repo_root() == ROOT.resolve()

    monkeypatch.chdir(tmp_path)
    assert cli_module._find_repo_root() is None


def test_which_delegates_to_shutil_which(monkeypatch):
    monkeypatch.setattr(
        "shutil.which",
        lambda name: "/usr/bin/context-mode" if name == "context-mode" else None,
    )
    assert cli_module._which("context-mode") == "/usr/bin/context-mode"
    assert cli_module._which("no-such-binary") is None


def test_ensure_utf8_streams_reconfigures_stdout_and_stderr(monkeypatch):
    class FakeStream:
        def __init__(self, exc=None):
            self.calls = []
            self.exc = exc

        def reconfigure(self, **kwargs):
            self.calls.append(kwargs)
            if self.exc is not None:
                raise self.exc

    out, err = FakeStream(), FakeStream()
    monkeypatch.setattr(sys, "stdout", out)
    monkeypatch.setattr(sys, "stderr", err)
    cli_module._ensure_utf8_streams()
    assert out.calls == [{"encoding": "utf-8", "errors": "replace"}]
    assert err.calls == [{"encoding": "utf-8", "errors": "replace"}]


def test_ensure_utf8_streams_skips_missing_reconfigure_and_swallows_errors(monkeypatch):
    class BadStream:
        def reconfigure(self, **kwargs):
            raise ValueError("stream closed")

    # object() has no reconfigure (click's test runner replaces streams like this)
    monkeypatch.setattr(sys, "stdout", object())
    monkeypatch.setattr(sys, "stderr", BadStream())
    cli_module._ensure_utf8_streams()  # must not raise
