---
name: datadog-skills
description: "Progressively disclosed Datadog observability, instrumentation, and operations knowledge base covering baseline defaults plus 29 topic guides across account/CLI setup, APM/SSI/DSM/profiling, logs and monitors, Browser SDK/RUM, cloud/SaaS integrations, Audit Trail/CSM security, and CI software delivery. Use whenever working with Datadog configs (`datadog*.yaml`, `datadog-ci.json`, `*datadog*.tf`), `pup` CLI, Datadog SDKs (`ddtrace`, `@datadog/browser-*`), or Datadog app URLs and operations. Loads as a lightweight table of contents — open only the matching Category Index and Topic Guide."
paths:
  - "**/datadog*.yaml"
  - "**/datadog*.yml"
  - "**/datadog-ci.json"
  - "**/*datadog*.tf"
  - "**/ddtrace*"
  - "**/@datadog/browser-*"
  - "**/datadog-rum*"
  - "**/datadog-logs*"
---

# Datadog Skills Router

This is a **progressive-disclosure** Datadog knowledge bundle (OKF v0.3, canonical root at [index.md](index.md)). Do **not** load multiple guides upfront — follow the 3-step funnel:

1. **Check precedence first**: Project-declared conventions > [Baseline Guide](datadog.md) (personal defaults) > specialized Topic Guide. Load [datadog.md](datadog.md) for cross-cutting authentication, tagging, safety, and command-order defaults.
2. **Pick 1–2 matching categories below** using the tags and descriptions; ignore unrelated categories.
3. **Open that Category Index**, then read **only** the specific `guide.md` (or deep `references/*.md`) needed for the task.

## Categories

* [Foundations & CLI](foundations-cli/index.md) — Datadog account/API key setup, `pup` CLI workflows, Datadog docs lookup, and Git metadata tagging for source code correlation. `tags: account, auth, pup, cli, docs, git-tagging, ust`
* [APM, SSI, DSM & Profiling](apm-profiling/index.md) — Trace search and service analysis, Kubernetes and Linux Single Step Instrumentation (SSI), service remapping, Data Streams Monitoring (DSM), and Continuous Profiler setup. `tags: apm, traces, ssi, kubernetes, linux, service-remapping, dsm, profiler`
* [Logs & Monitors](logs-monitors/index.md) — Log Explorer search, log aggregation, monitor querying, alert creation, and monitor muting/management via `pup`. `tags: logs, monitors, alerting, downtime, pup`
* [Browser SDK & RUM](browser-sdk/index.md) — Browser SDK v4→v5, v5→v6, and v6→v7 upgrades plus sourcemap upload setup via Datadog build plugins. `tags: browser-sdk, rum, session-replay, sourcemaps, migration`
* [Cloud & SaaS Integrations](integrations/index.md) — Azure and GCP cloud integrations (including Terraform), Slack alert integration, and OpenAI / LLM Observability onboarding. `tags: azure, gcp, terraform, slack, openai, llm-observability`
* [Audit Trail & Security](audit-security/index.md) — Audit Trail querying, security investigations, API/App key compromise triage, cost-spike root cause, compliance reports, AI activity audits, and CSM Ownership BYOD. `tags: audit-trail, security, key-compromise, cost-spike, compliance, ai-audit, csm`
* [Software Delivery & CI](software-delivery/index.md) — Unblocking failing PRs with CI Visibility and triaging, fixing, or quarantining flaky tests. `tags: ci-visibility, software-delivery, unblock-pr, flaky-tests`
