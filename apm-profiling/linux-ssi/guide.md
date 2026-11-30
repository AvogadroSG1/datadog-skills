---
type: Topic Guide
title: "Linux Host APM Single Step Instrumentation (SSI)"
description: "Workflow router for installing the Datadog Agent with host SSI on Linux VMs/bare-metal via SSH, configuring Unified Service Tags, verifying injection, troubleshooting, and reporting onboarding status."
tags: [apm-profiling, apm, linux, ssi, host, ssh, ld-preload, instrumentation, onboarding]
status: stable
---

# Linux Host APM Single Step Instrumentation (SSI)

> **Precedence:** Project-declared conventions take priority, followed by the personal [Baseline Guide](../../datadog.md), then this Topic Guide.

Use this workflow when installing, instrumenting, onboarding, verifying, or troubleshooting Datadog APM on a single Linux host, VM, EC2 instance, bare-metal server, RHEL/Ubuntu/Debian machine, or systemd service with no Kubernetes orchestrator.

## Anti-Patterns to Avoid

> **Do NOT** install the agent via plain `apt-get install datadog-agent` (or `yum` equivalent) and assume SSI follows — host auto-instrumentation requires the official install script with `DD_APM_INSTRUMENTATION_ENABLED=host`, which installs `datadog-apm-inject`, language libraries under `/opt/datadog-packages/`, and configures `/etc/ld.so.preload`.
>
> **Also avoid:**
> - Assuming existing processes are instrumented after install — `/etc/ld.so.preload` only injects into processes started *after* SSI is armed; services must be restarted (with user confirmation).
> - Leaving manual `ddtrace` / `dd-trace` / OpenTelemetry packages installed — SSI detects existing tracers and silently disables itself.
> - Attempting Linux host SSI on musl/Alpine or statically linked binaries (e.g., Go) — Linux host SSI requires glibc and dynamic linking.

## Stage Sequencing

Open and execute the stage reference matching the current phase — do not proceed from memory:

1. **Install the Datadog Agent with Host SSI** — [agent-install](references/agent-install.md)
   - Validates SSH, architecture/OS support, installs the Agent with `DD_APM_INSTRUMENTATION_ENABLED=host`, verifies Agent health, on-disk `/opt/datadog-packages/datadog-apm-inject`, and hostname registration, and discovers running services that need restarting.
2. **Configure SSI & Unified Service Tags** — [enable-ssi](references/enable-ssi.md)
   - Confirms `/etc/ld.so.preload` and glibc, removes conflicting manual instrumentation if present, adds `DD_SERVICE`/`DD_ENV`/`DD_VERSION` via systemd drop-in (or supervisord/pm2), checks for event-driven services ([enable-dsm](../enable-dsm/guide.md)), restarts the service with confirmation, and checks `/proc/<PID>/maps` and `/proc/<PID>/environ`.
3. **Verify SSI End-to-End** — [verify-ssi](references/verify-ssi.md)
   - Confirms launcher + language library in `/proc/<PID>/maps`, checks `datadog-agent status` APM receiver trace counts, generates test traffic if needed, and verifies the service appears in `pup apm services list`.
4. **Troubleshoot SSI (on any failure)** — [troubleshoot-ssi](references/troubleshoot-ssi.md)
   - `pup`-first triage (`pup apm troubleshooting list`, `pup apm service-library-config get`), hypothesis ranking, SSH investigation (`/etc/ld.so.preload`, `/proc/<PID>/maps`, package directory integrity, glibc/static binary checks), remediation, and re-verification.
5. **Generate Onboarding Summary** — [onboarding-summary](references/onboarding-summary.md)
   - Collects live host and `pup` confirmation data and presents the completion table with direct Datadog UI deep links.

## Related Topic Guides

- Kubernetes cluster (even single-node EKS/GKE/AKS/kind/K3s/minikube) → [k8s-ssi](../k8s-ssi/guide.md)
- Data Streams Monitoring (Kafka, RabbitMQ, SQS, SNS, Kinesis, Pub/Sub) → [enable-dsm](../enable-dsm/guide.md)
- Continuous Profiler setup → [continuous-profiler](../continuous-profiler/guide.md)
- Renaming or collapsing service names → [service-remapping](../service-remapping/guide.md)
