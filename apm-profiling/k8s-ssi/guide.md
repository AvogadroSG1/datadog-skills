---
type: Topic Guide
title: "Kubernetes APM Single Step Instrumentation (SSI)"
description: "Workflow router for installing the Datadog Agent via Operator, enabling Kubernetes SSI, verifying injection, troubleshooting failures, and generating an onboarding summary."
tags: [apm-profiling, apm, kubernetes, k8s, ssi, operator, instrumentation, onboarding]
status: stable
---

# Kubernetes APM Single Step Instrumentation (SSI)

> **Precedence:** Project-declared conventions take priority, followed by the personal [Baseline Guide](../../datadog.md), then this Topic Guide.

Use this workflow when installing, instrumenting, onboarding, verifying, or troubleshooting Datadog APM on Kubernetes (EKS, GKE, AKS, kind, minikube, K3s, Helm, `DatadogAgent` CR, `kubectl`, pod injection, or init containers).

## Anti-Patterns to Avoid

> **Common wrong approaches that LOOK like they work but silently fail:**
> - `helm install datadog datadog/datadog` — the standard chart does NOT support SSI via `DatadogAgent` CR. Use the Datadog Operator (`datadog/datadog-operator`) as detailed in [agent-install](references/agent-install.md).
> - Adding `ddtrace` imports or `ddtrace-run` to the app — SSI auto-instruments WITHOUT any code changes, and an existing `ddtrace`/`dd-trace`/OpenTelemetry dependency in the manifest causes SSI to silently disable itself.
> - `admission.datadoghq.com/enabled` annotations — that is admission controller config injection, not SSI init container injection.

## Stage Sequencing

Open and execute the stage reference matching the current phase — do not proceed from memory:

1. **Install the Datadog Agent (Operator)** — [agent-install](references/agent-install.md)
   - Run first if no Datadog Agent is deployed on the cluster yet. Installs `datadog-operator`, creates `datadog-secret` imperatively, deploys `DatadogAgent`, and validates the API key.
2. **Enable Kubernetes SSI** — [enable-ssi](references/enable-ssi.md)
   - Checks for and removes conflicting manual instrumentation (`ddtrace`, `dd-trace`, OpenTelemetry), extends the existing `DatadogAgent` manifest with `features.apm.instrumentation`, advises on Unified Service Tags (UST), checks for event-driven services ([enable-dsm](../enable-dsm/guide.md)), and restarts application pods after user confirmation.
3. **Verify SSI End-to-End** — [verify-ssi](references/verify-ssi.md)
   - Confirms `datadog-lib-<language>-init` and `datadog-init-apm-inject` init containers, verifies the service appears in `pup apm services list` with `isTraced: true`, and checks `ddTraceConfigs` propagation if configured.
4. **Troubleshoot SSI (on any failure)** — [troubleshoot-ssi](references/troubleshoot-ssi.md)
   - Structured triage (`pup` + `kubectl` + Admission Controller webhook/namespace-label/annotation checks), hypothesis ranking, targeted remediation, and re-verification.
5. **Generate Onboarding Summary** — [onboarding-summary](references/onboarding-summary.md)
   - Collects live cluster and `pup` confirmation data and presents the completion table with direct Datadog UI deep links.

## Related Topic Guides

- Single host, VM, or EC2 with no orchestrator → [linux-ssi](../linux-ssi/guide.md)
- Data Streams Monitoring (Kafka, RabbitMQ, SQS, SNS, Kinesis, Pub/Sub) → [enable-dsm](../enable-dsm/guide.md)
- Continuous Profiler setup → [continuous-profiler](../continuous-profiler/guide.md)
- Renaming or collapsing service names → [service-remapping](../service-remapping/guide.md)
