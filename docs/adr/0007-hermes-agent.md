# ADR-0007: Hermes — Internal AI Agent Orchestration Framework

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | ai, agents, orchestration, hermes, workers, framework, architecture |

---

## Context

Padhaku-Core's AI-First Architecture (see [ADR-0010](0010-ai-first-architecture.md)) requires coordinating 19+ specialised AI agents that work together to generate, validate, enrich, and publish educational content. These agents include (but are not limited to):

- **ContentGeneratorAgent** — generates questions, notes, and quizzes from source material
- **SyllabusParserAgent** — parses CBSE/NCERT/JEE/NEET syllabi into structured topic trees
- **ValidatorAgent** — fact-checks and quality-scores AI-generated content before publication
- **PersonalisationAgent** — builds personalised study plans based on student performance
- **DiagramAgent** — generates Mermaid and SVG diagrams from textual descriptions
- **SearchAgent** — retrieves relevant content from the knowledge base for RAG pipelines
- And 13+ additional domain-specific agents

These agents need to be orchestrated: agents call other agents, pass state between invocations, handle failures, retry on errors, and emit observable execution traces. This is the domain of an agent orchestration framework.

The platform runs entirely on Cloudflare Workers. This creates a fundamental incompatibility with the existing agent orchestration ecosystem.

---

## Problem Statement

The team needed an agent orchestration framework that:

- **Runs natively on Cloudflare Workers** — no Node.js dependencies, no persistent server processes, no in-memory state between requests
- **Supports multi-agent pipelines** — agents must be able to invoke other agents, pass typed payloads, and coordinate execution order
- **Handles failures gracefully** — individual agent failures must not cascade; retry logic, fallbacks, and dead-letter handling are required
- **Is observable** — all agent executions must emit structured traces readable by developers and monitoring systems
- **Integrates with Gemini** — all agents use Gemini as the LLM backend (see [ADR-0006](0006-gemini-ai.md)); the framework must integrate with the Gemini SDK
- **Scales with the Workers model** — stateless, request-scoped execution with state persisted in D1 / KV between steps
- **Has no external runtime dependencies** — the framework must be self-contained within the Padhaku-Core monorepo

---

## Decision

**We will build Hermes — a lightweight, Cloudflare-native agent orchestration framework — as an internal package within Padhaku-Core.**

Hermes is not a third-party library. It is a purpose-built orchestration layer developed and maintained by the Padhaku-Core team, designed specifically for the Cloudflare Workers runtime and the Gemini AI backend.

Hermes provides:

1. **Agent registry** — a typed registry of all agents; each agent is a class implementing the `HermesAgent<TInput, TOutput>` interface
2. **Pipeline runner** — a `HermesPipeline` class that executes a sequence of agents, passing typed outputs as inputs to the next agent
3. **Execution context** — a shared `HermesContext` object passed to all agents, containing D1, R2, KV bindings, Gemini client, and execution metadata
4. **Retry and fallback** — configurable retry policies per agent with exponential backoff; fallback agents can be registered for each primary agent
5. **Execution tracing** — all agent invocations write structured trace records to D1 (`agent_executions` table); traces include agent name, input hash, output size, latency, token usage, and status
6. **Scheduled pipelines** — Hermes pipelines can be triggered by Cron Triggers for background content generation and maintenance tasks

Hermes agents are stateless by design. Any state required across steps is persisted in D1 or KV and retrieved by subsequent agents via the execution context.

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **LangChain.js** | Large ecosystem, many integrations, active community, chain/agent abstractions | Designed for Node.js; uses Node.js-specific APIs (`fs`, `path`, streams); many dependencies; does not run in Workers runtime; bundle size exceeds Workers 1MB limit |
| **AutoGen (Microsoft)** | Multi-agent conversation framework, strong reasoning chains | Python-first; no JavaScript SDK; requires a persistent Python server process; not compatible with Workers |
| **CrewAI** | Role-based multi-agent system, task delegation | Python-only; requires persistent server; no Workers compatibility; no Cloudflare integration |
| **LlamaIndex.TS** | TypeScript, RAG-focused, good ecosystem | Node.js assumptions in several modules; incomplete Workers compatibility; RAG-focused rather than general-purpose agent orchestration |
| **Vercel AI SDK** | TypeScript-first, streaming-first, multi-provider | Designed for Next.js / React Server Components; not a full agent orchestration framework; lacks multi-agent pipeline, retry, and tracing capabilities |
| **No framework (raw Gemini API calls)** | Maximum flexibility, zero overhead | No retry logic, no tracing, no pipeline composition, no typed agent contracts; leads to scattered, duplicated LLM call code across Workers |

---

## Consequences

### Positive

- **Workers-compatible by design** — Hermes is built from scratch for the Cloudflare Workers runtime; no polyfills, no Node.js compatibility flags, no hidden dependencies
- **Full control** — the team owns the entire framework; any change (new LLM provider, new storage backend, new tracing format) can be made without waiting for an upstream library
- **Typed agent contracts** — every agent defines `TInput` and `TOutput` TypeScript types; pipeline composition is type-checked at compile time
- **Observable** — Hermes execution traces written to D1 provide a complete audit trail of every AI operation; traces can be queried for debugging, quality analysis, and cost monitoring
- **No external runtime dependencies** — Hermes adds no external npm dependencies beyond the Gemini SDK
- **Testable** — agents implement a simple interface and can be unit-tested with mock contexts without needing a live Cloudflare environment

### Negative

- **Development investment** — building a framework is a significant engineering investment; features available out-of-the-box in LangChain must be designed and built by the team
- **Maintenance burden** — the team is responsible for maintaining, documenting, and evolving Hermes as the agent ecosystem grows
- **No community** — unlike LangChain or LlamaIndex, Hermes has no external community, tutorials, or Stack Overflow answers

### Risks

- **Framework drift** — without architectural discipline, Hermes may accumulate ad-hoc features and become difficult to maintain; regular internal architecture reviews are required
- **Underestimating complexity** — agent orchestration edge cases (partial failures, idempotency, long-running pipelines) are genuinely complex; the team must allocate sufficient engineering time to handle them correctly
- **Knowledge concentration** — if the core Hermes contributors leave, the framework's development may stall; documentation and design rationale must be kept comprehensive

---

## Future Impact

- **All AI capabilities** in Padhaku-Core will be implemented as Hermes agents; no raw Gemini API calls will exist outside of Hermes
- **Agent registry** will grow to 50+ agents as the platform expands (assessment, adaptive learning, teacher tools)
- **Hermes v2** — future versions may add support for streaming pipelines, agent-to-agent direct communication (via Durable Objects), and a visual pipeline designer for the admin panel
- **LLM provider abstraction** — the `HermesLLMProvider` interface allows switching from Gemini to another LLM (or adding a secondary provider) without changing agent implementations
- **Hermes observability dashboard** — execution trace data in D1 will power a real-time agent performance dashboard in the Padhaku admin panel

---

## References

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Cloudflare Durable Objects (for stateful agents)](https://developers.cloudflare.com/durable-objects/)
- [Google Gemini API](https://ai.google.dev/docs)
- [Cloudflare Queues (for async agent pipelines)](https://developers.cloudflare.com/queues/)
- [LangChain.js (evaluated alternative)](https://js.langchain.com/)
- [ADR-0006 — Google Gemini](0006-gemini-ai.md)
- [ADR-0010 — AI-First Architecture](0010-ai-first-architecture.md)

---

*Related ADRs: [ADR-0006 — Google Gemini](0006-gemini-ai.md) · [ADR-0010 — AI-First Architecture](0010-ai-first-architecture.md) · [ADR-0001 — Cloudflare Workers](0001-cloudflare-workers.md)*
*[← Back to ADR Index](README.md)*
