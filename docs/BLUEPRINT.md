# `datadog-skills` Architecture Blueprint

This document is the canonical engineering blueprint for **`datadog-skills`** — a progressively disclosed Datadog observability, instrumentation, and operations knowledge corpus built on **OKF v0.3** (Open Knowledge Format), integrated across **Claude Code**, **OpenAI Codex**, **Pi**, and **OMP**, and instrumented with a shared local **Usage Log** for evidence-based pruning.

---

## 1. System Overview & Ubiquitous Language

### Why Progressive Disclosure (3-Step Funnel)

Registering 29+ separate Datadog skills at the harness top level bloats every session's system prompt with thousands of tokens of overlapping descriptions and triggers. `datadog-skills` solves this by registering **one** lightweight **Router Skill** (`SKILL.md`) and routing agents through a deterministic 3-step funnel:

1. **Check precedence first** — Project-declared conventions > personal **Baseline Guide** (`datadog.md`) > specialized **Topic Guide**. Load `datadog.md` for cross-cutting authentication, Unified Service Tagging (UST), safety, and command-order defaults.
2. **Pick 1–2 matching categories** from the **Router Skill** or **Root Index** (`index.md`) using inline `` `tags: ...` `` and descriptions; ignore unrelated domains.
3. **Open that Category Index** (`<category>/index.md`), then read **only** the specific **Topic Guide** (`<category>/<topic>/guide.md`) and, if needed, its deep references (`<category>/<topic>/references/*.md`) or helper scripts (`scripts/`).

### Ubiquitous Language

All docs, hooks, extensions, and scripts share the canonical vocabulary defined in [`GLOSSARY.md`](../GLOSSARY.md):

| Canonical Term | Definition | Avoid |
| --- | --- | --- |
| **Router Skill** | The single harness-registered entry skill (`SKILL.md`) that advertises the corpus to an agent and directs it into the index hierarchy. | Root skill, master skill, meta-skill |
| **Root Index** | The top-level table of contents (`index.md`) for the entire knowledge bundle, summarizing each domain category and the baseline precedence rule. | Root TOC, main index, manifest |
| **Category Index** | A mid-layer table of contents (`<category>/index.md`) for one Datadog domain grouping, summarizing its Topic Guides and deep references. | Sub-TOC, group index, section index |
| **Topic Guide** | A focused Datadog subject guide (`<category>/<topic>/guide.md`) together with its supporting `references/`, `scripts/`, and `assets/`. | Topic Skill, sub-skill, leaf skill, module, concept doc |
| **Baseline Guide** | The personal default Datadog operational, authentication, tagging, and safety conventions (`datadog.md`) that apply whenever a project does not declare its own convention. | Style guide, personal rules, defaults file |
| **Trigger Hook** | An optional, deterministic harness hook or extension that detects Datadog work and nudges the agent to consult the Root Index. | Auto-loader, interceptor, pre-hook |
| **Usage Log** | The user-level JSONL event stream (`~/.local/state/datadog-skills/usage.jsonl`) recording when the Trigger Hook fires and which guides or references an agent reads. | Telemetry, metrics file, analytics log |

**Precedence Rule:** `project-declared conventions > Baseline Guide (datadog.md) > Topic Guide`.

### Cross-Harness Architecture

```mermaid
flowchart TB
    subgraph Harnesses["Agent Harnesses"]
        CC["Claude Code<br/>(settings.json / APM)"]
        CX["OpenAI Codex<br/>(hooks.json / APM)"]
        OMP["OMP<br/>(omp plugin / package.json)"]
        PI["Pi<br/>(pi install / package.json)"]
    end

    subgraph Triggers["Deterministic Trigger & Telemetry Layer"]
        PY["hooks/datadog_skills_hook.py<br/>SessionStart / PreToolUse / PostToolUse"]
        TS["extensions/datadog-skills.ts<br/>before_agent_start / tool_call / tool_result"]
    end

    subgraph Funnel["OKF v0.3 Progressive-Disclosure Corpus"]
        RS["Router Skill<br/>SKILL.md"]
        RI["Root Index<br/>index.md"]
        BG["Baseline Guide<br/>datadog.md"]
        CI["Category Index<br/>&lt;category&gt;/index.md"]
        TG["Topic Guide<br/>&lt;category&gt;/&lt;topic&gt;/guide.md"]
        REF["Deep References<br/>references/*.md"]

        RS --> RI
        RI --> BG
        RI --> CI
        CI --> TG
        TG --> REF
    end

    subgraph Analytics["Feedback Loop"]
        LOG["Usage Log<br/>~/.local/state/datadog-skills/usage.jsonl"]
        REP["scripts/usage_report.py<br/>Funnel, Top Guides, 0-Read Audit"]
        LOG --> REP
    end

    CC --> PY
    CX --> PY
    OMP --> TS
    PI --> TS

    PY -- "nudge (additionalContext)" --> RI
    TS -- "nudge (message / additionalContext / steer)" --> RI
    PY -- "append JSONL (claude / codex)" --> LOG
    TS -- "append JSONL (omp / pi)" --> LOG
```

---

## 2. Repository Layout & Category Breakdown

```text
datadog-skills/
├── SKILL.md                             # Single Router Skill (YAML frontmatter + 3-step funnel + 7 categories)
├── index.md                             # OKF v0.3 Root Index (Baseline + 7 Categories)
├── datadog.md                           # Personal Baseline Guide (type: Baseline Guide)
├── GLOSSARY.md                          # Ubiquitous language & avoided synonyms
├── LICENSE                              # MIT license
├── apm.yml                              # APM package manifest (targets: [codex, claude])
├── package.json                         # OMP plugin & Pi package manifest (omp/pi fields)
├── docs/
│   └── BLUEPRINT.md                     # This architecture blueprint
├── hooks/
│   ├── README.md                        # Claude Code & Codex setup docs
│   ├── hooks.json                       # Unified hook manifest (discovered in an APM dependency install)
│   ├── datadog_skills_hook.py           # Stdlib-only Python 3 trigger & Usage Log hook
│   └── examples/
│       ├── claude-settings.json         # Manual Claude Code settings.json snippet
│       └── codex-hooks.json             # Manual Codex hooks.json snippet
├── extensions/
│   ├── README.md                        # OMP & Pi install/setup docs
│   └── datadog-skills.ts                # Zero-dependency TypeScript extension for OMP + Pi
├── scripts/
│   ├── validate_bundle.py               # OKF v0.3 conformance, parity & link integrity validator
│   └── usage_report.py                  # Funnel conversion, top guides & 0-read guide audit
├── tests/
│   └── datadog-skills.extension.test.ts # Bun test suite for OMP & Pi extension helpers + lifecycle
└── <category>/                          # 7 domain categories (29 Topic Guides, 24 refs, 5 scripts, 1 asset)
    ├── index.md                         # Category Index (NO YAML frontmatter per OKF v0.3 §8)
    └── <topic>/
        ├── guide.md                     # Topic Guide (type: Topic Guide)
        ├── references/*.md              # Optional deep reference documents
        ├── scripts/*                    # Optional helper scripts
        └── assets/*                     # Optional supporting assets
```

### Category & Topic Guide Breakdown (7 Categories, 29 Topic Guides)

| Category Directory | Category Index | Topic Guides | Scope |
| --- | --- | ---: | --- |
| `foundations-cli/` | [`foundations-cli/index.md`](../foundations-cli/index.md) | 4 | Account & API key setup, `pup` CLI, docs lookup, Git metadata tagging |
| `apm-profiling/` | [`apm-profiling/index.md`](../apm-profiling/index.md) | 6 | APM traces & service stats, K8s SSI (5 stage refs), Linux SSI (5 stage refs), service remapping, Data Streams Monitoring (DSM), Continuous Profiler (7 language refs) |
| `logs-monitors/` | [`logs-monitors/index.md`](../logs-monitors/index.md) | 2 | Log Explorer search/aggregation, monitor queries/alerts/muting |
| `browser-sdk/` | [`browser-sdk/index.md`](../browser-sdk/index.md) | 4 | Sourcemap upload plugins, Browser SDK v4→v5, v5→v6, and v6→v7 upgrades |
| `integrations/` | [`integrations/index.md`](../integrations/index.md) | 4 | Azure integration (+ Terraform), GCP integration (+ Terraform), Slack integration, OpenAI / LLM Observability onboarding |
| `audit-security/` | [`audit-security/index.md`](../audit-security/index.md) | 7 | Audit Trail overview, security investigation, key compromise triage, cost spike root cause, compliance report, AI activity audit, CSM Ownership BYOD |
| `software-delivery/` | [`software-delivery/index.md`](../software-delivery/index.md) | 2 | Unblocking failing PRs via CI Visibility, triaging/fixing/quarantining flaky tests |

---

## 3. OKF v0.3 Format Specification & Validation (`scripts/validate_bundle.py`)

[`scripts/validate_bundle.py`](../scripts/validate_bundle.py) is a stdlib-only Python 3 script that enforces **6 checks** and exits non-zero on any violation:

1. **Single `SKILL.md` check**: Scans `ROOT.rglob("SKILL.md")` (excluding hidden paths and `apm_modules/`) and asserts strictly `["SKILL.md"]`.
2. **Root Index frontmatter**: Asserts `index.md` has `okf_version: "0.3"` plus non-empty `title` and `description`.
3. **Router Skill frontmatter & category parity**: Asserts `SKILL.md` has `name: datadog-skills` and non-empty `description`, and that category index links in `SKILL.md` match `index.md` and `EXPECTED_CATEGORIES` in identical order.
4. **Baseline Guide frontmatter**: Asserts `datadog.md` has `type: Baseline Guide`.
5. **Category Indexes & Topic Guides**: Asserts every `<category>/index.md` has **no** YAML frontmatter (OKF v0.3 §8), links every `<topic>/guide.md` in its category, every `guide.md` has `type: Topic Guide` + `title`/`description`/`tags`/`status`, and total Topic Guide count equals `29`.
6. **Link integrity & zero upstream refs**: Asserts every relative Markdown link across the bundle resolves to an existing file, and zero leftover `.claude/skills/dd-` or `agent-skills-main/` strings remain in any bundle text file.

---

## 4. Multi-Harness Integration & Trigger Detection

`datadog-skills` ships two zero-external-dependency integrations sharing identical Datadog workspace detection, polyglot fallback rules, bash read-command filters, and JSONL Usage Log schema:

- **Claude Code & OpenAI Codex**: [`hooks/datadog_skills_hook.py`](../hooks/datadog_skills_hook.py) + [`hooks/hooks.json`](../hooks/hooks.json) (discovered in an APM dependency install; see [`hooks/README.md`](../hooks/README.md) for install commands) + [`apm.yml`](../apm.yml).
- **OMP & Pi**: [`extensions/datadog-skills.ts`](../extensions/datadog-skills.ts) + [`package.json`](../package.json).

### Trigger Markers

- **Workspace detection** (`cwd` or one level down in a non-hidden subdirectory): `datadog-ci.json`, `datadog.yaml`, `datadog.yml`, `datadog-agent.yaml`, `datadog-values.yaml`, `dd-trace.yaml`, `datadog.tf`, or `^datadog[-_.].*\.ya?ml$`.
- **Polyglot file-path matchers**: `datadog-ci.json`, `datadog*.ya?ml`, `*datadog*.tf`, `*ddtrace*`, `*datadog-(rum|logs|agent)*`.
- **Polyglot command/patch/input matchers**: `pup`, `datadog-ci`, `datadog-agent`, `ddtrace`, `DD_(API_KEY|APP_KEY|SITE|SERVICE|ENV|VERSION|TRACE_|PROFILING_|DATA_STREAMS_|GIT_)*`, `docs.datadoghq.com`, `app.datadoghq.com`, `@datadog/browser-`, `datadog_integration_`, `datadog_monitor`, `datadog.ya?ml`, `datadog-ci.json`.

### Environment Overrides

- `DATADOG_SKILLS_ROOT`: Override the resolved bundle root path.
- `DATADOG_SKILLS_LOG_DIR`: Override where `usage.jsonl` is stored (default `~/.local/state/datadog-skills`).

---

## 5. Usage Log & Analytics (`scripts/usage_report.py`)

Both hooks and extensions append silent JSONL records (`ts`, `harness`, `session_id`, `project`, `event`, `target`) to `~/.local/state/datadog-skills/usage.jsonl` across 6 funnel stages: `hook_nudged`, `router_loaded`, `index_read`, `baseline_read`, `guide_read`, and `reference_read`. Broad search commands (`rg`, `grep`, `find`, `ls`, etc.) are excluded so searching the bundle never inflates read counts.

---

## 6. Verification Commands

Run all three checks from the repository root:

```sh
# 1. OKF v0.3 bundle conformance, link integrity & parity
python3 scripts/validate_bundle.py

# 2. OMP & Pi extension unit + lifecycle tests
bun test tests/datadog-skills.extension.test.ts

# 3. Usage report (works with --log <path> for isolated smoke tests)
python3 scripts/usage_report.py
```
