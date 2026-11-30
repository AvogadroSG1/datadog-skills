# Trigger & Usage-Logging Hooks

Optional deterministic hooks for **Claude Code** and **OpenAI Codex** backed by one stdlib-only Python 3 script (`datadog_skills_hook.py`).

> **Using OMP or Pi?** See [`extensions/README.md`](../extensions/README.md) for the native TypeScript extension and package install (`omp plugin install` / `pi install`).

## What It Does

1. **`SessionStart`** — Detects Datadog workspaces (`datadog.yaml`, `datadog.yml`, `datadog-ci.json`, `datadog-agent.yaml`, `datadog-values.yaml`, `dd-trace.yaml`, `datadog.tf`, or `datadog[-_.]*.ya?ml` in `cwd` or one level down) at startup/resume/compaction and injects a one-line `additionalContext` nudge pointing to `index.md` and `datadog.md`.
2. **`PreToolUse`** *(optional, useful for polyglot/monorepos)* — Watches file/patch/shell inputs for Datadog config files, Terraform files, SDKs (`ddtrace`, `@datadog/browser-*`), `pup` / `datadog-ci` / `datadog-agent` commands, `DD_*` env vars, or `datadoghq.com` URLs and injects the same nudge **at most once per session**.
3. **`PostToolUse`** *(silent, zero model tokens)* — Logs bundle reads to `~/.local/state/datadog-skills/usage.jsonl` (`hook_nudged`, `router_loaded`, `index_read`, `baseline_read`, `guide_read`, `reference_read`). On Codex, only explicit file-read commands (`cat`, `sed`, `head`, `tail`, `nl`, `bat`, `less`, `more`) are counted; broad searches (`rg`, `grep`, `find`) are excluded.

## Setup

### Automatic via APM (Recommended)

`hooks/hooks.json` is discovered automatically by `apm install`:

- **Claude Code** (`target: claude`): merged into `.claude/settings.json` with script copied to `.claude/hooks/datadog-skills/datadog_skills_hook.py`.
- **Codex** (`target: codex`): merged into `.codex/hooks.json` (when `.codex/` exists) with script copied to `.codex/hooks/datadog-skills/datadog_skills_hook.py`.

### Manual Setup

Replace `/PATH/TO/datadog-skills` with your installed skill path (e.g. `~/.agents/skills/datadog-skills`, `~/.claude/skills/datadog-skills`, or your local checkout):

- **Claude Code**: merge [`examples/claude-settings.json`](examples/claude-settings.json) into `~/.claude/settings.json` (or `.claude/settings.json`).
- **Codex**: merge [`examples/codex-hooks.json`](examples/codex-hooks.json) into `~/.codex/hooks.json` (or `.codex/hooks.json`), then review and trust via `/hooks`.

## Environment Overrides

- `DATADOG_SKILLS_ROOT` — Override the resolved bundle root path (defaults to the parent directory of `hooks/`).
- `DATADOG_SKILLS_LOG_DIR` — Override where `usage.jsonl` is stored (defaults to `~/.local/state/datadog-skills`).

## Viewing the Feedback Report

```sh
python3 /PATH/TO/datadog-skills/scripts/usage_report.py
```
