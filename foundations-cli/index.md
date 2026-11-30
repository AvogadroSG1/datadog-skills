# Foundations and CLI

Account authentication, `pup` CLI operations, documentation lookup, and Git metadata tagging for Datadog services. Review the personal [Baseline Guide](../datadog.md) for cross-cutting authentication, tagging, and safety defaults before opening a Topic Guide.

## Topic Guides

- [Create / Connect a Datadog Account](account-setup/guide.md) — Detect, validate, or provision a Datadog API key and application key pair on the right region before any setup or instrumentation. `tags: foundations-cli, account-setup, auth, api-key, app-key, region, oauth`
  * Deep references: [troubleshooting](account-setup/references/troubleshooting.md)
- [pup (Datadog CLI)](pup-cli/guide.md) — Use `pup` for Datadog app URLs and API operations including notebooks, dashboards, metrics, logs, monitors, traces, SLOs, incidents, and audit logs. `tags: foundations-cli, pup, cli, api, oauth, dashboards, notebooks`
- [Datadog Documentation Lookup](docs-lookup/guide.md) — Look up Datadog documentation, limits, and API references using `search_datadog_documentation` MCP, `pup docs api`, or `docs.datadoghq.com/llms.txt`. `tags: foundations-cli, docs, documentation, llms-txt, api-reference`
- [Datadog Git Metadata Tagging](git-tagging/guide.md) — Check and configure `DD_GIT_COMMIT_SHA` and `DD_GIT_REPOSITORY_URL` for a service so traces, errors, and profiles link to source code. `tags: foundations-cli, git-tagging, source-code-integration, apm, tagging`
