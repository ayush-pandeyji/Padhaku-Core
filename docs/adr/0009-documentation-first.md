# ADR-0009: Documentation-First Development

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | process, documentation, development-principles, engineering-culture, onboarding |

---

## Context

Padhaku-Core is a complex platform: it spans multiple Cloudflare Workers, a growing library of Hermes AI agents, several frontend applications, a multi-table D1 schema, R2 storage conventions, and an evolving set of AI prompts and agent pipelines. This complexity will only grow as the platform matures and the team expands.

In the early stages of the project, the instinct is to write code first and document later — or never. This approach works at small scale with a single engineer who holds all context in memory. It breaks down when:

- A new engineer joins and cannot understand how a service works without reading all its source code
- An AI agent (Hermes or an external tool) needs context about the system to generate correct code or content
- A decision is revisited months later without knowing why it was made
- A feature needs to be maintained by someone other than its original author
- A bug occurs in a pipeline no one has documented

The Padhaku-Core ecosystem is also unusual in that AI agents are active participants in the development process — writing code, generating content, and making decisions based on context provided in documentation. Poorly documented systems produce worse AI outputs. Documentation is not just for humans; it is context for AI.

---

## Problem Statement

The team needed a development discipline that:

- **Ensures documentation exists before code is written** — documentation drives design clarity, not post-hoc description
- **Makes the system understandable to new engineers** — onboarding time must be measurable in hours, not weeks
- **Provides context for AI agents** — Hermes agents and external AI tools must be able to understand system architecture and conventions from documentation alone
- **Creates durable records of decisions** — why a technology was chosen, why a design was accepted, must be preserved beyond the engineer who made it
- **Is enforceable** — documentation requirements must be checkable, not just aspirational
- **Does not block velocity unreasonably** — documentation must be right-sized; docs should add clarity without creating bureaucratic overhead

---

## Decision

**We will adopt Documentation-First Development as a mandatory engineering practice across all Padhaku-Core services.**

Documentation-First means:

> **Documentation describing a feature, API, or agent is written and reviewed before the implementation is built.**

This principle applies at multiple levels:

### Level 1: Architecture (ADRs)
Before adopting any significant technology, framework, or architectural pattern, an Architecture Decision Record (see this directory) must be written and approved. ADRs document the problem, alternatives, decision, and consequences. No major technology is adopted without a corresponding ADR.

### Level 2: Service Documentation
Before a new Worker service or Hono application is implemented, its service documentation (`docs/services/<service-name>/`) must exist, describing:
- Purpose and responsibilities
- API endpoints (even if not yet built)
- Data models and storage
- Dependencies on other services and bindings
- Deployment and configuration

### Level 3: Agent Documentation
Before a new Hermes agent is implemented, its agent specification (`docs/agents/<agent-name>.md`) must be written, describing:
- Agent name, type, and responsibility
- Input and output types
- LLM model and prompt strategy
- Dependencies on other agents
- Retry and error handling behaviour

### Level 4: API Documentation
Per ADR-0008, API contracts (OpenAPI specs) are designed before implementation. The OpenAPI spec is the documentation; it doubles as the validation contract.

### Level 5: Code Documentation
TypeScript interfaces, exported functions, and Hono route handlers must include JSDoc comments. Module-level README files explain the purpose of each package.

### Enforcement

- **PR review gate** — pull requests that add new services or agents without corresponding documentation will not be approved
- **CI documentation check** — a CI job validates that service docs exist for all registered Worker services and that ADRs exist for all tracked decision areas
- **Documentation coverage** — the `docs/` directory is treated with the same rigour as the `src/` directory; documentation PRs are reviewed for accuracy, not just existence

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **Code-First (document after)** | Faster initial development; no upfront overhead; common in startups | Documentation is almost always skipped or delayed indefinitely; accumulated technical debt in understanding; poor AI context; onboarding takes weeks |
| **Test-First (TDD)** | Ensures correctness, drives design from behaviour, strong safety net | Tests describe behaviour, not rationale; does not address why decisions were made, system architecture, or onboarding context; does not help AI agents understand the system |
| **Inline code comments only** | Low overhead, always co-located with code | Comments describe what code does, not why it was designed that way; not searchable at system level; no structured architecture documentation |
| **Wiki-based documentation (Confluence, Notion)** | Familiar, rich formatting, collaboration features | Disconnected from the codebase; goes stale quickly; not version-controlled; not accessible to AI agents operating in the repository context |
| **No formal documentation policy** | Zero overhead, maximum flexibility | Leads to a system that only the original author understands; unmaintainable at scale; poor AI agent outputs; high onboarding cost |

---

## Consequences

### Positive

- **Faster onboarding** — new engineers can understand the system architecture, service responsibilities, and agent designs without reading all source code; onboarding time is reduced to hours
- **Better design** — writing documentation before code forces the author to articulate what they are building; unclear designs become obvious during documentation and can be revised before implementation begins
- **AI context richness** — Hermes agents and external AI coding tools have accurate, structured context about the system; AI-generated code and content is more aligned with the actual architecture
- **Decision durability** — ADRs and service docs create a permanent record of why the system was built the way it was; future engineers can understand and challenge decisions with full context
- **Reduced bus factor** — no single engineer holds critical system knowledge exclusively in their head; documentation distributes knowledge across the team
- **Review quality** — documentation reviews catch design problems before they are encoded in implementation; changing a design decision in a markdown file is cheaper than refactoring code

### Negative

- **Initial velocity reduction** — documentation-first adds upfront time before implementation can begin; small features may feel over-documented
- **Documentation maintenance** — documentation must be kept in sync with implementation; stale documentation is worse than no documentation; ongoing maintenance discipline is required
- **Cultural resistance** — engineers who prefer to "code first, document later" may resist the practice; management sponsorship and peer review enforcement are required

### Risks

- **Documentation rot** — if documentation is not updated when implementation changes, it becomes misleading; automated checks and PR review discipline mitigate this but do not eliminate it
- **Over-documentation** — applying the same documentation depth to a trivial utility function as to a complex AI pipeline creates unnecessary overhead; judgment about documentation depth must be exercised

---

## Future Impact

- **All new Padhaku-Core services** (Workers, agents, integrations) will be documented before implementation; this is a team norm, not an optional practice
- **AI agent quality** — as Hermes agents become more capable, the quality of their outputs will scale with the quality of available documentation; documentation investment compounds over time
- **External partnerships** — well-documented APIs and services make it straightforward to onboard school partners, LMS integrations, and research collaborators
- **Documentation versioning** — as the platform evolves, documentation versions will be tracked alongside code versions; major documentation updates will be noted in the project CHANGELOG
- **Living documentation** — automated tools (OpenAPI spec generation, TypeDoc) will be used to generate documentation from code where appropriate, ensuring code and documentation stay in sync

---

## References

- [Architecture Decision Records (Michael Nygard)](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [Divio Documentation System](https://documentation.divio.com/) — tutorials, how-to guides, reference, explanation
- [Google Developer Documentation Style Guide](https://developers.google.com/style)
- [The Documentation System — Write the Docs](https://www.writethedocs.org/guide/)
- [ADR-0008 — API-First Design](0008-api-first-design.md)
- [docs/README.md](../README.md)

---

*Related ADRs: [ADR-0008 — API-First Design](0008-api-first-design.md) · [ADR-0010 — AI-First Architecture](0010-ai-first-architecture.md)*
*[← Back to ADR Index](README.md)*
