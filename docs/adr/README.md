# Architecture Decision Records (ADR)

> **Padhaku-Core** — Central AI Platform for the Padhaku Education Ecosystem

This directory contains all Architecture Decision Records (ADRs) for the Padhaku-Core platform. ADRs document significant architectural and technology decisions made during the development of this system, providing future engineers and AI agents with the rationale, context, and consequences of each decision.

---

## What is an ADR?

An Architecture Decision Record (ADR) is a document that captures an important architectural decision made along with its context and consequences. ADRs help teams:

- Understand **why** a technology or pattern was chosen
- Avoid re-litigating past decisions without new context
- Onboard new engineers and AI agents faster
- Trace technical debt and future migration paths

---

## ADR Index

| ID | Title | Date | Status | Summary |
|----|-------|------|--------|---------|
| [ADR-0001](0001-cloudflare-workers.md) | Cloudflare Workers as Serverless Compute | 2026-07-10 | ✅ Approved | Adopted Cloudflare Workers over AWS Lambda and Vercel Edge for edge-native, 0ms cold-start serverless compute globally. |
| [ADR-0002](0002-hono-framework.md) | Hono as Web Framework | 2026-07-10 | ✅ Approved | Selected Hono as the primary web framework for Workers due to its ultra-fast performance, Workers-native runtime support, and TypeScript-first design. |
| [ADR-0003](0003-cloudflare-d1.md) | Cloudflare D1 as Edge Relational Database | 2026-07-10 | ✅ Approved | Adopted Cloudflare D1 (SQLite at the edge) over Postgres/MySQL alternatives for low-latency relational data at the edge. |
| [ADR-0004](0004-cloudflare-r2.md) | Cloudflare R2 for Object Storage | 2026-07-10 | ✅ Approved | Chose Cloudflare R2 over AWS S3 for object storage due to zero egress fees and native Workers binding integration. |
| [ADR-0005](0005-cloudflare-kv.md) | Cloudflare KV for Global Key-Value Store | 2026-07-10 | ✅ Approved | Selected Cloudflare KV for globally distributed, low-latency key-value storage for caching, sessions, and feature flags. |
| [ADR-0006](0006-gemini-ai.md) | Google Gemini as Primary LLM Provider | 2026-07-10 | ✅ Approved | Chose Google Gemini (gemini-1.5-pro / flash) over OpenAI and Anthropic for multimodal AI content generation on the platform. |
| [ADR-0007](0007-hermes-agent.md) | Hermes — Internal Agent Orchestration Framework | 2026-07-10 | ✅ Approved | Built Hermes, a Cloudflare-native agent orchestration framework, instead of adopting LangChain or AutoGen which are incompatible with the Workers runtime. |
| [ADR-0008](0008-api-first-design.md) | API-First Design Principle | 2026-07-10 | ✅ Approved | Adopted an API-First design strategy to ensure all platform functionality is exposed through versioned, documented APIs, decoupling frontends from backend logic. |
| [ADR-0009](0009-documentation-first.md) | Documentation-First Development | 2026-07-10 | ✅ Approved | Mandated Documentation-First Development across all Padhaku-Core services to improve planning, onboarding, AI context, and long-term maintainability. |
| [ADR-0010](0010-ai-first-architecture.md) | AI-First Architecture | 2026-07-10 | ✅ Approved | Established AI as a foundational architectural principle — AI capabilities are built into the core platform, not added as afterthoughts. |

---

## ADR Statuses

| Status | Meaning |
|--------|---------|
| 🟡 Proposed | Under discussion; not yet approved |
| ✅ Approved | Accepted and in effect |
| 🔁 Superseded | Replaced by a newer ADR |
| ❌ Deprecated | No longer applicable |

---

## New ADR Template

Use the following template when creating a new ADR. Save the file as `XXXX-short-title.md` where `XXXX` is the next sequential number.

```markdown
# ADR-XXXX: Title

| Field | Value |
|-------|-------|
| Date | YYYY-MM-DD |
| Status | Proposed / Approved / Deprecated |
| Deciders | Core Team |
| Tags | tag1, tag2 |

## Context
[Problem context and background. Describe the forces at play — technical, organizational, product.]

## Problem Statement
[The specific problem being solved. Be concise and precise.]

## Decision
[The decision made and its rationale. State clearly: "We will use X because..."]

## Alternatives Considered
| Option | Pros | Cons |
|--------|------|------|
| Option A | ... | ... |
| Option B | ... | ... |

## Consequences
### Positive
- ...

### Negative
- ...

### Risks
- ...

## Future Impact
[How this decision constrains or enables future development.]

## References
- [Relevant links, docs, benchmarks]

---
*Related ADRs: [links to related ADRs]*
*[← Back to ADR Index](README.md)*
```

---

## Related Documentation

- [Architecture Overview](../architecture/overview.md)
- [Contributing Guide](../../CONTRIBUTING.md)
- [Project README](../../README.md)

---

*Last updated: 2026-07-10 — Padhaku-Core Engineering Team*
