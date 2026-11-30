# Datadog Skills

A progressively disclosed Datadog observability, instrumentation, and operations knowledge corpus for AI coding agents, structured so agents load only the narrow guidance relevant to the current task.

## Language

**Router Skill**:
The single harness-registered entry skill that advertises the corpus to an agent and directs it into the index hierarchy.
_Avoid_: Root skill, master skill, meta-skill

**Root Index**:
The top-level table of contents for the entire knowledge bundle, summarizing each domain category and the baseline precedence rule.
_Avoid_: Root TOC, main index, manifest

**Category Index**:
A mid-layer table of contents for one Datadog domain grouping, summarizing its topic guides and deep references so an agent can choose what to load next.
_Avoid_: Sub-TOC, group index, section index

**Topic Guide**:
A focused Datadog subject guide together with its supporting deep references, scripts, and assets.
_Avoid_: Topic Skill, sub-skill, leaf skill, module, concept doc

**Baseline Guide**:
The personal default Datadog operational, authentication, tagging, and safety conventions that apply whenever a project does not declare its own convention, taking precedence over specialized Topic Guides.
_Avoid_: Style guide, personal rules, defaults file

**Trigger Hook**:
An optional, deterministic harness hook that detects Datadog work and nudges the agent to consult the Root Index.
_Avoid_: Auto-loader, interceptor, pre-hook

**Usage Log**:
The user-level event stream recording when the Trigger Hook fires and which guides or references an agent reads, used to identify unused or overused guidance.
_Avoid_: Telemetry, metrics file, analytics log
