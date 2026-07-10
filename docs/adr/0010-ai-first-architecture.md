# ADR-0010: AI-First Architecture

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | architecture, ai, design-principle, hermes, agents, content-pipeline, ai-first |

---

## Context

Padhaku-Core was conceived as an AI-powered educational platform from its inception. The core value proposition — generating personalised, curriculum-aligned practice questions, notes, quizzes, and study plans at scale — is only possible through AI. This is not a traditional CRUD application with an AI feature added on top; AI is the product.

Many platforms in the education technology space have attempted to "add AI" to existing architectures — bolting a ChatGPT integration onto a question bank, or appending an AI tutor chatbot to a course portal. This approach consistently produces fragile, disconnected AI experiences: the AI doesn't understand the product's data model, the content it generates doesn't integrate cleanly into the platform's storage or UI, and every AI feature requires custom integration plumbing.

The Padhaku-Core team identified this as an architectural anti-pattern early. The decision was made to treat AI as a foundational architectural concern from day one, not a feature to be integrated later.

---

## Problem Statement

The team needed an architectural philosophy that:

- **Makes AI a first-class citizen** — AI capabilities must be designed into the core data model, storage strategy, and API contracts, not added as peripherals
- **Enables AI agents to operate autonomously** — agents must have direct, typed access to the platform's data and services; they should not depend on scraping UIs or parsing HTML
- **Scales AI content generation** — the platform must generate millions of questions, notes, and assessments reliably; AI pipelines must be as robust as any other production service
- **Maintains human oversight** — AI-generated content must pass through validation and review workflows; the architecture must support human-in-the-loop quality gates
- **Keeps AI observable** — all AI operations must be traceable; token usage, latency, output quality, and failure rates must be measurable
- **Allows AI model evolution** — the underlying LLM models will change over time; the architecture must not be tightly coupled to any specific model or version

---

## Decision

**We will adopt AI-First Architecture as a foundational principle of Padhaku-Core: AI capabilities are designed into the core platform, not bolted on.**

AI-First Architecture is not a specific technology choice — it is a set of design principles that govern how every part of the platform is built:

### Principle 1: Hermes as the Central Orchestrator
All AI operations flow through the Hermes agent framework (see [ADR-0007](0007-hermes-agent.md)). There are no ad-hoc LLM API calls scattered through Worker business logic. Every AI capability is a named, typed, documented Hermes agent with defined inputs, outputs, retry behaviour, and execution traces.

### Principle 2: AI-Native Data Models
The D1 schema is designed with AI workflows in mind from the start. Tables include fields for:
- `ai_generated: boolean` — distinguishes AI-generated from human-authored content
- `ai_model: string` — records which model version generated a piece of content
- `ai_confidence: number` — stores the agent's self-assessed quality score
- `validation_status: enum` — tracks the content through AI generation → validation → human review → published workflow
- `prompt_version: string` — records which prompt template produced this content, enabling quality regression analysis

### Principle 3: AI-Accessible APIs
All platform APIs (per ADR-0008) are designed to be consumed by both human-facing clients and Hermes agents. There are no UI-only endpoints or form-submission-only patterns. Every capability exposed to a user is also accessible to an agent via a typed API.

### Principle 4: Content Pipeline as Core Infrastructure
The AI content generation pipeline (Hermes → Gemini → Validate → Publish) is treated with the same engineering rigour as any other production service — it has its own monitoring, alerting, CI tests, and documentation. It is not a script that runs "sometimes."

### Principle 5: Observable AI Operations
All Hermes agent executions write structured traces to D1 (`agent_executions` table). Token usage per agent call is recorded. Quality scores from the ValidatorAgent are stored alongside content. This data powers:
- Cost monitoring dashboards (spend per content type)
- Quality trend analysis (average validator score over time)
- Model comparison reports (gemini-flash vs. gemini-pro quality differential)
- Failure analysis (most common agent failure modes)

### Principle 6: Human-in-the-Loop as a First-Class State
The content lifecycle includes a mandatory human review state for high-stakes content (exam questions, answer explanations). The data model, API, and admin UI are designed for this workflow from the start — it is not a post-hoc approval checkbox.

### Principle 7: LLM Provider Abstraction
All Hermes agents interact with the LLM through a `HermesLLMProvider` interface, not directly with the Gemini SDK. This decouples agent logic from provider specifics, enabling future model upgrades, A/B testing between models, and fallback to secondary providers without changing agent implementations.

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **Traditional CRUD with AI add-ons** | Simpler initial architecture, familiar patterns, AI can be added incrementally | AI features feel disconnected from the core product; tight integration requires retrofitting the data model; AI operations are opaque and unobservable; each new AI feature requires custom integration work |
| **AI as a separate microservice** | Clear separation of concerns, independently deployable, polyglot possible | Network boundary between AI service and platform increases latency and failure surface; agents don't have direct access to platform data; two deployment pipelines to maintain; coordination overhead |
| **Buy an AI platform (e.g., AI21 Studio, Cohere Platform)** | Reduced development effort, managed AI infrastructure | Generic platforms don't understand Padhaku's data model or educational context; limited customisation; vendor lock-in; less control over quality, cost, and observability |
| **No AI strategy (manual content creation)** | Zero AI risk, full human control over content quality | Does not scale — manual content creation cannot produce the volume of personalised content the platform requires; core value proposition is lost |

---

## Consequences

### Positive

- **Coherent AI experiences** — because AI is built into the data model and API from the start, AI-generated content integrates naturally with the platform's UI, search, analytics, and student progress tracking
- **Scalable content generation** — the content pipeline can generate thousands of questions per hour by running Hermes pipelines in parallel via Cloudflare Queues; there is no human bottleneck in the generation phase
- **Observable AI economics** — token usage per agent, per content type, and per model is tracked in D1; cost per generated question and cost per validated note are computable metrics that drive optimisation decisions
- **Future-proof model evolution** — the `HermesLLMProvider` abstraction means upgrading from `gemini-1.5-pro` to `gemini-2.0-pro` (or switching to Claude) requires changing the provider implementation, not every agent
- **AI agents as first-class developers** — because the platform is well-documented (ADR-0009) and has typed APIs (ADR-0008), Hermes agents and external AI coding assistants can generate accurate code for the platform; AI assists in its own development
- **Quality compounding** — the ValidatorAgent's scores and human reviewer decisions are stored in D1; over time, this data trains better quality heuristics and informs prompt refinement

### Negative

- **Increased upfront complexity** — AI-First Architecture requires thinking about agent interfaces, content lifecycles, and observability from the very beginning of feature design; it is more complex than building a simple CRUD endpoint
- **Dependency on Gemini availability** — if the Gemini API is unavailable, AI content generation pipelines halt; fallback strategies and queue-based retries are required
- **Prompt engineering discipline** — as the number of agents and prompt versions grows, maintaining prompt quality and preventing regressions requires significant ongoing effort

### Risks

- **AI quality variability** — LLM outputs are non-deterministic; even with validation, occasional low-quality content may reach students; the human review state and quality scoring mitigate but do not eliminate this risk
- **Cost escalation** — as the platform scales, Gemini API token costs may grow significantly; cost budgets, per-agent token limits, and caching strategies must be actively managed
- **Model deprecation disruption** — Google may deprecate `gemini-1.5-pro`/`flash` on a timeline that requires urgent migration; model version monitoring and a migration runbook must be maintained

---

## Future Impact

- **Every new platform feature** will be evaluated for AI-native design: What can AI generate? What can AI validate? What can AI personalise?
- **Hermes agent count** will grow from 19 to 50+ as the platform adds adaptive assessments, teacher tools, parent dashboards, and institutional analytics
- **AI cost as a product metric** — cost per student per month (partially driven by AI generation costs) will be a key business metric tracked alongside engagement and retention
- **Autonomous content pipelines** — future versions of the platform will have fully autonomous content pipelines that generate, validate, and publish curriculum-aligned content without any human intervention for standard question types
- **AI-assisted platform development** — the AI-First principle extends to the development process itself: Hermes agents will assist in writing tests, generating migration scripts, and producing documentation

---

## References

- [ADR-0006 — Google Gemini AI](0006-gemini-ai.md)
- [ADR-0007 — Hermes Agent Orchestration Framework](0007-hermes-agent.md)
- [ADR-0008 — API-First Design](0008-api-first-design.md)
- [ADR-0009 — Documentation-First Development](0009-documentation-first.md)
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Cloudflare Queues (for async AI pipelines)](https://developers.cloudflare.com/queues/)
- ["The Software 2.0" — Andrej Karpathy](https://karpathy.medium.com/software-2-0-a64152b37c35)

---

*Related ADRs: [ADR-0006 — Google Gemini](0006-gemini-ai.md) · [ADR-0007 — Hermes Framework](0007-hermes-agent.md) · [ADR-0008 — API-First Design](0008-api-first-design.md) · [ADR-0009 — Documentation-First](0009-documentation-first.md)*
*[← Back to ADR Index](README.md)*
