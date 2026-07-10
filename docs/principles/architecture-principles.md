# Architecture Principles — Padhaku-Core

> Padhaku-Core is designed for longevity, composability, and scale. Every architectural decision must serve the education mission without creating brittle, monolithic dependencies.

---

## Overview

These principles govern how Padhaku-Core is structured at the system, service, and code level. They apply to every module — from the Hermes agent framework to the AI pipeline to public-facing APIs. Architectural decisions that conflict with these principles require a formal Architecture Decision Record (ADR) and explicit team sign-off.

Padhaku-Core powers a multi-service education ecosystem. Poor architectural choices here cascade into every downstream product — Padhaku-Portal, Padhaku-Admin, and any third-party integrations. These principles exist to prevent that.

---

## Principles

### P1: Loose Coupling

**Statement**: Services, agents, and modules must depend on abstractions — not concrete implementations. Cross-service communication must occur through well-defined contracts (API schemas, event payloads, type interfaces), never through internal implementation details.

**Rationale**: Loose coupling enables Padhaku-Core to evolve any one component — swap an AI provider, replace a storage layer, or refactor a service — without cascading breakage across the ecosystem. In a Cloudflare Workers environment, where each Worker is independently deployable, tight coupling destroys that advantage.

**In Practice**:
- All inter-service calls must go through a versioned API route (`/api/v1/...`), never by importing internal functions across service boundaries
- The Hermes agent framework must accept AI provider adapters, not hardcode Gemini SDK calls directly
- D1 database access must be mediated through a repository layer — no raw SQL scattered throughout route handlers
- Worker bindings (KV, R2, D1) are injected via the Hono context, not accessed as global singletons

**Anti-pattern**:
```
// ❌ Tight coupling — imports internal logic from another module
import { processStudentRecord } from '../assessment/internal/processor'

// ✅ Loose coupling — calls the public API contract
const result = await api.assessment.processRecord(studentId, payload)
```

---

### P2: High Cohesion

**Statement**: All code within a module or service must serve a single, clearly stated purpose. A module that does many unrelated things must be decomposed into focused units.

**Rationale**: High cohesion reduces the cognitive load on engineers, makes testing tractable, and ensures that changes to one business concern don't silently affect another. In Padhaku-Core, this is especially critical because AI pipelines, content management, and student data are distinct domains that must not bleed into each other.

**In Practice**:
- Each Cloudflare Worker handles one domain: `content-worker`, `ai-worker`, `auth-worker`, `assessment-worker`
- Route handlers contain only request parsing and response shaping — all business logic lives in dedicated service classes
- A Hermes agent responsible for content summarization must not contain logic for student scoring
- Utility functions (`/lib/utils`) must be genuinely general-purpose — domain logic does not belong there

**Anti-pattern**:
- A single `index.ts` route file that handles authentication, content delivery, AI calls, and database writes simultaneously
- A `StudentService` class that also manages email notifications and payment processing

---

### P3: Modular Architecture

**Statement**: Padhaku-Core must be organized as a collection of independently deployable, independently testable modules. No single module should be required for the system to partially function.

**Rationale**: Modularity enables progressive rollout, feature flagging, independent scaling, and fault isolation. When the AI pipeline is under load, the content delivery module must continue serving cached material uninterrupted.

**In Practice**:
- The repository directory structure maps 1:1 to functional modules: `/src/agents/`, `/src/services/`, `/src/routes/`, `/src/lib/`
- Each module exposes a public API surface defined in an `index.ts` barrel file
- Modules are tested in isolation using Vitest with mocked Cloudflare bindings — no module test should require the entire application to start
- Feature flags stored in Cloudflare KV control which modules are active per environment

**Anti-pattern**:
- Circular imports between modules (`auth` imports `content`, `content` imports `auth`)
- A module that fails to load causing the entire Worker to return 500 for unrelated routes

---

### P4: Separation of Concerns

**Statement**: Routing, business logic, data access, and AI orchestration are distinct concerns and must not be mixed within the same code unit.

**Rationale**: When concerns bleed together, understanding, testing, and modifying any one layer requires understanding all layers simultaneously. In Padhaku-Core, this manifests as the four-layer architecture: Route → Service → Repository → Storage.

**In Practice**:

| Layer | Responsibility | Example |
|---|---|---|
| **Route** | Parse request, validate input, return HTTP response | `POST /api/v1/content` handler |
| **Service** | Orchestrate business logic, call AI, apply rules | `ContentService.generateSummary()` |
| **Repository** | Abstract data storage reads and writes | `ContentRepository.findById()` |
| **Storage** | Raw Cloudflare bindings (D1, KV, R2) | `env.DB.prepare(sql).run()` |

- AI prompt construction lives in a `prompts/` directory, not inline inside route handlers
- Input validation schemas (Zod) are defined separately from the routes that use them

**Anti-pattern**:
```
// ❌ All concerns mixed in one route handler
app.post('/content', async (c) => {
  const body = await c.req.json()
  if (!body.title) return c.json({ error: 'missing title' }, 400)
  const result = await c.env.DB.prepare('INSERT INTO content...').run()
  const summary = await gemini.generate(`Summarize: ${body.text}`)
  return c.json({ id: result.lastRowId, summary })
})
```

---

### P5: Scalability by Design

**Statement**: Every module must be designed to scale horizontally without architectural changes. State must never live in Worker memory between requests.

**Rationale**: Cloudflare Workers are stateless, ephemeral, and distributed globally. Designing for statelessness from day one ensures Padhaku-Core scales automatically as student load grows — without emergency refactoring.

**In Practice**:
- All session state lives in Cloudflare KV or D1 — never in module-level variables
- AI pipeline work that exceeds Worker CPU limits is offloaded to Cloudflare Queues
- Expensive computations (e.g., embedding generation) are cached in KV with appropriate TTLs
- Rate limiting is enforced at the Cloudflare WAF layer, not within Worker code

**Anti-pattern**:
```
// ❌ In-memory cache — does not survive Worker restarts or scale across instances
const cache = new Map<string, CachedContent>()

// ✅ Distributed cache via Cloudflare KV
const cached = await c.env.CONTENT_KV.get(cacheKey, 'json')
```

---

### P6: API-First Design

**Statement**: All functionality must be accessible through a versioned, documented API before any UI or internal consumer is built. The API contract is the source of truth.

**Rationale**: Padhaku-Core is a platform, not just a service. Other products (Padhaku-Portal, Padhaku-Admin, mobile clients) consume its APIs. Designing the API first ensures the contract is coherent, not an afterthought shaped by the first internal consumer's needs.

**In Practice**:
- Every new feature begins with an OpenAPI specification document, reviewed and approved before implementation
- All routes are prefixed with `/api/v1/` (or `/api/v2/` for breaking changes) — there are no unprefixed internal routes
- Response shapes are defined as TypeScript types exported from `/src/types/api/`
- Breaking changes to an existing API version are forbidden — a new version must be created
- API documentation is auto-generated from route definitions and kept in `/docs/api/`

**Anti-pattern**:
- Building a UI page first, then retrofitting an API endpoint to match what the UI already does
- Returning inconsistent response shapes from different endpoints (sometimes `{ data: {} }`, sometimes raw objects)

---

### P7: Single Responsibility

**Statement**: Every function, class, service, and agent must have exactly one reason to change. If a unit has multiple responsibilities, it must be split.

**Rationale**: The Single Responsibility Principle (SRP) is the foundation of maintainable code. In Padhaku-Core, where AI agents are complex stateful workflows, SRP prevents agents from becoming unmaintainable god-objects that are impossible to test or modify safely.

**In Practice**:
- A `ContentSummarizerAgent` only summarizes content — it does not also handle content retrieval, student progress updates, or notification dispatch
- A `validateRequest` function validates — it does not mutate the request or trigger side effects
- Worker route files contain only route definitions — they import services, never implement business logic directly
- Each Zod schema validates exactly one data shape

**Anti-pattern**:
- An agent named `ContentAgent` that summarizes, translates, scores, and notifies in a single class
- A `processStudent` function that validates input, writes to the database, calls an AI model, and sends an email in one 200-line function body

---

### P8: Dependency Inversion

**Statement**: High-level modules must not depend on low-level modules. Both must depend on abstractions. Abstractions must not depend on details.

**Rationale**: Dependency inversion makes Padhaku-Core resilient to provider changes. If Gemini AI is replaced with Claude or a self-hosted model, only the adapter implementation changes — no business logic is touched.

**In Practice**:
- The Hermes agent framework depends on an `AIProvider` interface, not on the Gemini SDK directly
- Storage operations are accessed through `IContentRepository`, not through `D1Database` directly in service code
- External service integrations (email, payment, LMS) implement a common interface defined in `/src/interfaces/`
- Cloudflare Worker bindings are typed via `Env` interface in `worker-configuration.d.ts` — service code depends on the interface, not on the raw binding type

**Anti-pattern**:
```typescript
// ❌ High-level service depends on low-level Gemini SDK directly
class ContentService {
  async summarize(text: string) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY!)
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' })
    // ...
  }
}

// ✅ Service depends on abstraction
class ContentService {
  constructor(private readonly ai: AIProvider) {}
  async summarize(text: string) {
    return this.ai.generate({ prompt: buildSummarizePrompt(text) })
  }
}
```

---

### P9: Open/Closed Principle for Agents

**Statement**: Hermes agents must be open for extension (new capabilities, tools, and behaviors can be added) but closed for modification (adding a new agent capability must not require editing existing, tested agent code).

**Rationale**: The Padhaku AI platform will grow to include dozens of specialized agents. If adding a new agent type or tool requires modifying the core Hermes orchestrator or existing agents, the platform becomes increasingly risky to evolve. The plugin/tool registration model prevents this.

**In Practice**:
- New agent tools are registered via a `ToolRegistry` — adding a tool does not touch the agent base class
- Agent behaviors are composed from mixins or strategy objects, not hardcoded in a single agent class
- The Hermes orchestrator accepts agent definitions as configuration — it does not contain agent-specific business logic
- New AI providers are added by implementing `AIProvider` and registering them — no changes to existing provider implementations

**Anti-pattern**:
- Adding a `if (agentType === 'quiz') { ... } else if (agentType === 'summary') { ... }` switch in the core orchestrator
- Modifying a working, tested `SummarizerAgent` to add quiz generation capability instead of creating a `QuizAgent`

---

## Enforcement

| Mechanism | Scope | Owner |
|---|---|---|
| **PR Review Checklist** | All PRs must include architecture principle compliance notes | Engineering Lead |
| **ADR Requirement** | Any principle violation requires a documented ADR explaining the exception | Author + Tech Lead |
| **ESLint Rules** | `no-restricted-imports` enforces cross-module boundaries | CI Pipeline |
| **Vitest Coverage** | ≥ 80% coverage required on all service and repository layers | CI Pipeline |
| **Architecture Review** | Bi-weekly review of new modules against these principles | Engineering Lead |

---

## Related Documents

- [Engineering Principles](./engineering-principles.md)
- [AI Principles](./ai-principles.md)
- [Security Principles](./security-principles.md)
- [Cloudflare Principles](./cloudflare-principles.md)
- [ADR Index](../adr/README.md)
- [System Architecture Overview](../architecture/system-overview.md)
- [API Design Standards](../api/design-standards.md)
