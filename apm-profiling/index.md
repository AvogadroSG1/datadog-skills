# APM & Continuous Profiling

Datadog APM trace/service queries, Kubernetes and Linux Single Step Instrumentation (SSI), service remapping, Data Streams Monitoring (DSM), and Continuous Profiler setup. Always check the personal [Baseline Guide](../datadog.md) first for precedence and cross-cutting defaults.

## Overlap Disambiguation

When a request could plausibly fit more than one APM guide, use these tiebreakers before opening a guide:

| Hint | Route to |
|---|---|
| Cluster orchestrator mentioned (EKS/GKE/AKS/kind/K3s/minikube) — even if "just one node" | [k8s-ssi](k8s-ssi/guide.md) |
| Single host, VM, or EC2 with no orchestrator | [linux-ssi](linux-ssi/guide.md) |
| "Several services that should be one" | [service-remapping](service-remapping/guide.md) — picks the rule type based on whether the duplicates are real instrumented services or inferred entities (DBs, queues, external APIs) |
| "My service shows under the wrong name" | First check `DD_SERVICE` on the deploy. If correct and the name is still wrong → [service-remapping](service-remapping/guide.md). |
| "Monitor Kafka" / "monitor my queues" | Ask whether they mean broker/cluster health (Kafka Console, an Agent check: https://docs.datadoghq.com/data_streams/kafka/setup/) or message flow between their services ([enable-dsm](enable-dsm/guide.md)) |
| "Reduce APM volume / cost / noise" | No sub-skill yet. Ask whether the user means sampling (fewer ingested traces) or retention filters (less indexed data) before suggesting commands. |

## Topic Guides

- [APM Traces, Services & Performance Analysis](apm-traces/guide.md) — Query Datadog APM services, traces, service maps, key RED metrics, and SLOs using `pup`. `tags: apm-profiling, apm, traces, services, performance, slo, pup`
- [Kubernetes APM Single Step Instrumentation (SSI)](k8s-ssi/guide.md) — Workflow router for installing the Datadog Operator, enabling Kubernetes SSI, verifying injection, troubleshooting failures, and generating an onboarding summary. `tags: apm-profiling, apm, kubernetes, k8s, ssi, operator, instrumentation, onboarding`
  * Deep references: [agent-install](k8s-ssi/references/agent-install.md), [enable-ssi](k8s-ssi/references/enable-ssi.md), [verify-ssi](k8s-ssi/references/verify-ssi.md), [troubleshoot-ssi](k8s-ssi/references/troubleshoot-ssi.md), [onboarding-summary](k8s-ssi/references/onboarding-summary.md)
- [Linux Host APM Single Step Instrumentation (SSI)](linux-ssi/guide.md) — Workflow router for installing the Datadog Agent with host SSI via SSH, configuring Unified Service Tags, verifying injection, troubleshooting, and reporting onboarding status. `tags: apm-profiling, apm, linux, ssi, host, ssh, ld-preload, instrumentation, onboarding`
  * Deep references: [agent-install](linux-ssi/references/agent-install.md), [enable-ssi](linux-ssi/references/enable-ssi.md), [verify-ssi](linux-ssi/references/verify-ssi.md), [troubleshoot-ssi](linux-ssi/references/troubleshoot-ssi.md), [onboarding-summary](linux-ssi/references/onboarding-summary.md)
- [APM Service Remapping](service-remapping/guide.md) — Create and manage APM service remapping rules to rewrite instrumented or inferred service names at ingestion time without redeploying. `tags: apm-profiling, apm, service-remapping, service-naming, inferred-services, peer-service, pup`
- [Enable Data Streams Monitoring (DSM)](enable-dsm/guide.md) — Enable Data Streams Monitoring on APM-instrumented services for end-to-end latency, throughput, and consumer lag across messaging pipelines. `tags: apm-profiling, apm, dsm, data-streams, kafka, rabbitmq, sqs, sns, kinesis, pubsub, queues, event-driven, ssi`
- [Set Up Datadog Continuous Profiler](continuous-profiler/guide.md) — Detect language and deployment target, check Agent/runtime prerequisites, enable Continuous Profiler, and verify profiles arrive. `tags: apm-profiling, profiling, continuous-profiler, performance, cpu, memory, java, python, go, ruby, nodejs, dotnet, php`
  * Deep references: [dotnet](continuous-profiler/references/dotnet.md), [go](continuous-profiler/references/go.md), [java](continuous-profiler/references/java.md), [nodejs](continuous-profiler/references/nodejs.md), [php](continuous-profiler/references/php.md), [python](continuous-profiler/references/python.md), [ruby](continuous-profiler/references/ruby.md)
