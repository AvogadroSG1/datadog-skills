---
okf_version: "0.3"
title: "Datadog Skills Knowledge Bundle"
description: "Progressively disclosed Datadog observability, instrumentation, and operations guidance: personal baseline defaults plus 29 topic guides organized into 7 domains. Open only the category and guide relevant to the current Datadog task."
license: MIT
---

# Baseline

* [Datadog Guidelines (Personal Defaults)](datadog.md) — Cross-cutting Datadog operational, authentication, tagging, and safety defaults. **Precedence:** project-declared conventions → [Baseline Guide](datadog.md) → specialized Topic Guide. `tags: baseline, defaults, pup, ust, safety, conventions`

# Categories

Open **only** the category that matches your current task; ignore the rest.

* [Foundations & CLI](foundations-cli/index.md) — Datadog account/API key setup, `pup` CLI workflows, Datadog docs lookup, and Git metadata tagging for source code correlation. `tags: account, auth, pup, cli, docs, git-tagging, ust`
* [APM, SSI, DSM & Profiling](apm-profiling/index.md) — Trace search and service analysis, Kubernetes and Linux Single Step Instrumentation (SSI), service remapping, Data Streams Monitoring (DSM), and Continuous Profiler setup. `tags: apm, traces, ssi, kubernetes, linux, service-remapping, dsm, profiler`
* [Logs & Monitors](logs-monitors/index.md) — Log Explorer search, log aggregation, monitor querying, alert creation, and monitor muting/management via `pup`. `tags: logs, monitors, alerting, downtime, pup`
* [Browser SDK & RUM](browser-sdk/index.md) — Browser SDK v4→v5, v5→v6, and v6→v7 upgrades plus sourcemap upload setup via Datadog build plugins. `tags: browser-sdk, rum, session-replay, sourcemaps, migration`
* [Cloud & SaaS Integrations](integrations/index.md) — Azure and GCP cloud integrations (including Terraform), Slack alert integration, and OpenAI / LLM Observability onboarding. `tags: azure, gcp, terraform, slack, openai, llm-observability`
* [Audit Trail & Security](audit-security/index.md) — Audit Trail querying, security investigations, API/App key compromise triage, cost-spike root cause, compliance reports, AI activity audits, and CSM Ownership BYOD. `tags: audit-trail, security, key-compromise, cost-spike, compliance, ai-audit, csm`
* [Software Delivery & CI](software-delivery/index.md) — Unblocking failing PRs with CI Visibility and triaging, fixing, or quarantining flaky tests. `tags: ci-visibility, software-delivery, unblock-pr, flaky-tests`
