# Audit & Security

Audit Trail investigations, compliance evidence reporting, AI governance auditing, and Cloud Security Management (CSM) ownership customization. Consult the [Baseline Guide](../datadog.md) for authentication and safety defaults.

## Question-to-Investigation Routing

| Guide | Use when |
|-------|----------|
| [Audit Trail: Security Investigation](security-investigation/guide.md) | "Who changed X?", "What did this user do?", "Show me deletions in the last 24h" |
| [Audit Trail: API Key Compromise Investigation](key-compromise/guide.md) | "Was this API key compromised?", "What did key XYZ do?", "Investigate suspicious key activity" |
| [Audit Trail: Cost / Usage Spike Investigation](cost-spike-investigation/guide.md) | "Why did my bill go up?", "What caused this usage spike?", "Investigate LLM cost increase" |
| [Audit Trail: Compliance Evidence Report](compliance-report/guide.md) | "Generate SOC 2 evidence", "PCI audit log", "User provisioning report for auditor" |
| [Audit Trail: AI Activity Audit](ai-activity-audit/guide.md) | "What did the AI assistant do?", "Audit MCP tool calls", "AI governance report" |

## Topic Guides

- [Datadog Audit Trail Overview](audit-trail-overview/guide.md) — Prerequisites, `pup audit-logs` commands, event schema, Lucene search syntax, retention rules, and troubleshooting. `tags: audit-security, audit, audit-trail, pup, lucene, retention`
- [Audit Trail: Security Investigation](security-investigation/guide.md) — Answer "who did what" security questions from Audit Trail: deletions, config changes, logins, permission changes, and actions by user or IP. `tags: audit-security, audit, security, investigation, logins, rbac`
- [Audit Trail: API Key Compromise Investigation](key-compromise/guide.md) — Reconstruct a potentially compromised Datadog API key's timeline, geo/IP breakdown, endpoints called, anomaly flags, and revocation steps. `tags: audit-security, audit, security, api-key, compromise, incident-response`
- [Audit Trail: Cost / Usage Spike Investigation](cost-spike-investigation/guide.md) — Correlate Usage Metering spikes with preceding Audit Trail configuration changes to identify causal billing changes. `tags: audit-security, audit, cost, usage, spike, finops`
- [Audit Trail: Compliance Evidence Report](compliance-report/guide.md) — Generate auditor-ready SOC 2 and PCI DSS evidence from Audit Trail with retention checks and control-mapped queries. `tags: audit-security, audit, compliance, soc2, pci`
  * Deep references: [control-mapping](compliance-report/references/control-mapping.md)
- [Audit Trail: AI Activity Audit](ai-activity-audit/guide.md) — Audit Datadog MCP calls, MCP-driven resource modifications, and Datadog AI agent activity from Audit Trail. `tags: audit-security, audit, ai, mcp, bits-ai, governance`
- [CSM Ownership Agent: BYOD Preferences Reference Table Setup](csm-ownership-byod/guide.md) — Generate and upload a `k9_ownership_preferences` reference table CSV to customize CSM Ownership Agent resource ownership inference. `tags: audit-security, csm, security, ownership, byod, reference-tables`
  * Deep references: [schema](csm-ownership-byod/references/schema.md)
