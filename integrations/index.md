# Integrations

Cloud provider and SaaS integration setup guides for Datadog. See the [Baseline Guide](../datadog.md) for cross-cutting Datadog defaults.

## Topic Guides

- [Datadog Azure Integration](azure-integration/guide.md) — Set up the Datadog Azure integration with Terraform (Entra ID app registration, service principal, Monitoring Reader, Microsoft Graph permissions, tenant registration). `tags: integrations, azure, terraform, entra, cloud`
  * Deep references: [terraform](azure-integration/references/terraform.md)
- [Datadog GCP Integration](gcp-integration/guide.md) — Set up the Datadog Google Cloud integration with Terraform (keyless service account impersonation, API enablement, monitoring roles, STS registration). `tags: integrations, gcp, google-cloud, terraform, cloud`
  * Deep references: [terraform](gcp-integration/references/terraform.md)
- [Datadog Slack Integration](slack-integration/guide.md) — Connect a commercial Slack workspace to Datadog via OAuth and add channels for alerts, notifications, and `@Datadog` mentions. `tags: integrations, slack, oauth, notifications, pup`
- [Datadog OpenAI Integration](openai-onboarding/guide.md) — Connect OpenAI to Datadog for organization-wide API usage metrics and Cloud Cost Management (CCM). `tags: integrations, openai, cost, ccm, pup`
