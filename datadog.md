---
type: Baseline Guide
title: "Datadog Guidelines (Personal Defaults)"
description: "Cross-cutting Datadog operational, authentication, tagging, and safety defaults where a project has no explicit convention. Takes precedence over specialized Topic Guides."
tags: [datadog, baseline, defaults, pup, ust, safety, conventions]
status: stable
---

# Datadog Guidelines (Personal Defaults)

Cross-cutting defaults for Datadog observability, instrumentation, CLI queries, and cloud/SaaS integrations.

## Precedence & Safety

- **Precedence:** Project-declared Datadog configuration, IaC (`*datadog*.tf`, Helm values, `datadog-ci.json`), and repository conventions take priority, followed by this **Baseline Guide** (`datadog.md`), then the specialized **Topic Guide**.
- **Explicit Confirmation Required:** This guide alone does **not** authorize installing or upgrading Datadog Agents, mutating monitors/integrations/dashboards, rotating keys, or enabling billing-impacting features (such as Data Streams Monitoring, Continuous Profiler, or new log/APM pipelines) without explicit user confirmation.
- **Read-Only First:** Start investigations and diagnostics with read-only commands before proposing changes.

## Authentication & CLI Defaults

- **Prefer `pup` CLI over browser automation:** Use `pup` for Datadog API queries, app URL inspection, traces, logs, monitors, and audit events (`foundations-cli/pup-cli/guide.md`).
- **Auth methods:** Prefer `pup auth login` (OAuth2) for interactive sessions, or standard `DD_API_KEY` + `DD_APP_KEY` + `DD_SITE` environment variables in headless/CI environments.
- **Credential & Region Troubleshooting:** On `401`/`403` errors, missing credentials, or wrong `DD_SITE` region mismatches, route to [account-setup](foundations-cli/account-setup/guide.md) rather than guessing endpoints.
- **Secret Hygiene:** Never echo, log, paste into chat/files, or commit `DD_API_KEY`, `DD_APP_KEY`, OAuth tokens, or webhook secrets.

## Documentation Lookup

- **Lookup Order:** Prefer the `search_datadog_documentation` MCP tool when available, then `docs.datadoghq.com/llms.txt` for curated docs, and `pup docs api` for live API endpoint references ([docs-lookup](foundations-cli/docs-lookup/guide.md)).
- Verify exact CLI flags, Helm keys, and API schemas against current docs rather than guessing from memory.

## Unified Service Tagging (UST) & Cardinality

- **Standard UST Tags:** Preserve and align `env`, `service`, and `version` (`DD_ENV`, `DD_SERVICE`, `DD_VERSION`) across Agent config, APM, logs, metrics, and CI sourcemaps/git tagging.
- **Confirm Target `env`:** Confirm the target `env` tag (e.g., `prod`, `production`, `staging`) from project config or a quick discovery query before running scoped queries—never assume `prod` or `production`.
- **Cardinality Discipline:** Never place unbounded or high-cardinality identifiers (`user_id`, `request_id`, `session_id`, full URLs with query strings, raw UUIDs) into metric tags or indexed trace/span tags.

## Token-Efficient Command Order

Follow a strict discovery-before-execution sequence to avoid wasted calls and empty queries:

1. **Check existing context** — Inspect repo config, manifest files, and prior command output first.
2. **Run a targeted discovery command** — If a service name, `env`, monitor ID, or site is missing, run one lightweight list/search command.
3. **Ask if still ambiguous** — When multiple environments, clusters, or destructive paths exist, ask the user before proceeding.
4. **Execute the target command** — Run the exact scoped query or change once inputs are confirmed.
