# Backend Architecture

![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Pattern](https://img.shields.io/badge/pattern-Clean_Architecture-6C63FF)
![Status](https://img.shields.io/badge/status-Blueprint-yellow)

## Overview

Padhaku-Core's backend implements a **Layered Clean Architecture** adapted for the constraints and capabilities of the Cloudflare Workers runtime. The architecture enforces strict dependency rules, domain isolation, and testable boundaries — while remaining pragmatic about the realities of serverless edge execution.

This document describes the high-level structure of the system: how requests flow through layers, where domain logic lives, how data access is abstracted, and where cross-cutting concerns are handled.

---

## Layered Architecture Overview

The backend is organized into five horizontal layers. Each layer has a single, well-defined responsibility and may only depend on layers **beneath** it. Outer layers know about inner layers; inner layers know nothing about outer layers.

```
┌─────────────────────────────────────────────────────────────┐
│                     HTTP / Edge Layer                        │
│              (Hono Router + Cloudflare Worker)               │
└────────────────────────┬────────────────────────────────────┘
                         │ request
┌────────────────────────▼────────────────────────────────────┐
│                   Middleware Layer                            │
│     CORS → Logging → Auth → Rate-Limit → Validation         │
└────────────────────────┬────────────────────────────────────┘
                         │ validated context
┌────────────────────────▼────────────────────────────────────┐
│                   Controller Layer                            │
│       (Route Handlers — parse, delegate, respond)            │
└────────────────────────┬────────────────────────────────────┘
                         │ domain call
┌────────────────────────▼────────────────────────────────────┐
│                    Service Layer                              │
│    (Business Logic — orchestrate, validate, transform)       │
└────────────────────────┬────────────────────────────────────┘
                         │ data request
┌────────────────────────▼────────────────────────────────────┐
│                  Repository Layer                             │
│        (Data Access — D1 | R2 | KV abstractions)            │
└─────────────────────────────────────────────────────────────┘
```

### Request → Response Flow

A complete request lifecycle proceeds as follows:

1. **Edge / Worker** — Cloudflare receives the HTTP request at the nearest PoP. The Worker isolate is invoked.
2. **Router** — Hono matches the request path and method to a registered route.
3. **Middleware Chain** — The request passes through CORS, then logging, then authentication, then rate limiting, then schema validation. Any middleware may terminate the chain early with an error response.
4. **Controller (Route Handler)** — Extracts validated input from context, calls the appropriate service method(s), and formats the HTTP response.
5. **Service** — Executes business logic. May call one or more repositories. May invoke external APIs (Gemini, Hermes). Returns a typed result or throws a domain error.
6. **Repository** — Translates the service's data request into D1 SQL queries, R2 object operations, or KV reads/writes. Returns raw typed data.
7. **Response** — The controller serializes the service result into a JSON response and sends it back through the middleware chain (logging middleware records the outcome).

---

## Clean Architecture Principles Applied to Workers

Padhaku-Core applies Robert C. Martin's Clean Architecture concepts within the serverless edge context:

### 1. Dependency Rule
Dependencies flow **inward only**. The repository layer never imports from services. Services never import from controllers. This ensures the core business logic can be tested without any HTTP or database infrastructure.

```
HTTP Layer
    ↓ depends on
Middleware Layer
    ↓ depends on
Controller Layer
    ↓ depends on
Service Layer
    ↓ depends on
Repository Layer (interfaces)
    ↓ implemented by
Infrastructure (D1, R2, KV)
```

### 2. Use Case Isolation
Each service method represents a distinct **use case** (e.g., `QuizService.generateQuiz()`, `ContentService.ingestContent()`). Use cases are the stable core — they do not change when the database or HTTP framework changes.

### 3. Interface Segregation at Repository Boundaries
Repositories are defined as TypeScript interfaces in the service layer and implemented in the infrastructure layer. Services depend on the interface, not the concrete D1/R2/KV implementation. This enables test doubles.

### 4. Framework Independence
Hono is a detail. The service layer has zero awareness of HTTP concepts (`Request`, `Response`, headers, status codes). If the HTTP framework were replaced, only the controller layer would need to change.

---

## Domain-Driven Boundaries

Padhaku-Core's business logic is organized around four primary **domains** and two supporting domains:

| Domain | Responsibility | Key Entities |
|---|---|---|
| **Content** | Raw educational material ingestion, storage, and retrieval | ContentItem, Source, MediaAsset |
| **Users** | Learner profiles, preferences, progress tracking, authentication | User, Profile, LearningGoal |
| **Pipeline** | AI agent orchestration, job scheduling, status tracking | PipelineJob, AgentTask, PipelineRun |
| **Knowledge** | Processed knowledge graph, concepts, relationships, embeddings | Concept, Relationship, KnowledgeNode |
| **Assessment** | Quizzes, flashcards, evaluations, scoring | Quiz, Question, FlashcardDeck, Submission |
| **Platform** | Admin, configuration, feature flags, analytics | Config, FeatureFlag, AuditLog |

Each domain owns its own routes, services, repositories, types, and schemas. No domain directly imports another domain's repository or internal types. Inter-domain communication happens exclusively through service interfaces.

---

## Dependency Rules Between Domains

```
Assessment ──depends on──► Knowledge
Assessment ──depends on──► Users
Pipeline   ──depends on──► Content
Pipeline   ──depends on──► Knowledge
Knowledge  ──depends on──► Content
Users      ──standalone──► (no domain dependency)
Platform   ──depends on──► All (read-only, observability)
```

> [!IMPORTANT]
> These dependencies are **one-directional**. `Content` never depends on `Pipeline`. `Knowledge` never depends on `Assessment`. Circular domain dependencies are forbidden.

---

## Cross-Cutting Concerns

Cross-cutting concerns are implemented as **Hono middleware** and apply horizontally across all domains. They are never embedded in service or repository logic.

| Concern | Layer | Implementation |
|---|---|---|
| Authentication | Middleware | JWT verification, principal extraction |
| Authorization | Middleware | RBAC role checks per route group |
| Rate Limiting | Middleware | KV-backed sliding window per user/IP |
| Request Logging | Middleware | Structured JSON logs to Logpush |
| Error Handling | Middleware | Global error boundary, typed error serialization |
| CORS | Middleware | Configurable origin allowlist |
| Input Validation | Middleware | Zod schema parsing at route boundary |
| Observability | Middleware + Services | Trace IDs, duration metrics |

---

## Layered Architecture Diagram

```mermaid
flowchart TD
    Client(["Client\n(Browser / Mobile / Agent)"])

    subgraph CF["Cloudflare Edge"]
        direction TB

        subgraph Worker["Padhaku-Core Worker"]
            Router["Hono Router"]

            subgraph MW["Middleware Chain"]
                direction LR
                CORS["CORS"] --> LOG["Logging"] --> AUTH["Auth"] --> RL["Rate Limit"] --> VAL["Validation"]
            end

            subgraph CTRL["Controller Layer"]
                C1["Content\nController"]
                C2["User\nController"]
                C3["Pipeline\nController"]
                C4["Assessment\nController"]
            end

            subgraph SVC["Service Layer"]
                S1["ContentService"]
                S2["UserService"]
                S3["PipelineService"]
                S4["AssessmentService"]
                S5["AIService"]
            end

            subgraph REPO["Repository Layer"]
                R1["ContentRepository"]
                R2["UserRepository"]
                R3["PipelineRepository"]
                R4["KVRepository"]
            end
        end

        subgraph Infra["Cloudflare Data Layer"]
            D1[("D1\nSQLite")]
            R2S[("R2\nObject Store")]
            KV[("KV\nGlobal Cache")]
        end

        subgraph Ext["External Services"]
            Gemini["Google Gemini\nAI Gateway"]
            Hermes["Hermes\nOrchestrator"]
        end
    end

    Client -->|HTTPS| Router
    Router --> MW
    MW --> CTRL
    C1 & C2 & C3 & C4 --> SVC
    S1 & S2 & S3 & S4 --> REPO
    S5 -->|API Call| Gemini
    S3 -->|gRPC/HTTP| Hermes
    R1 & R2 & R3 --> D1
    R1 -->|media| R2S
    R4 --> KV
```

---

## Error Flow

Errors propagate upward through the layers with clear responsibilities at each stage:

- **Repository errors** — Catch D1/R2/KV SDK errors, wrap them in typed `RepositoryError` with context (operation, table, original message).
- **Service errors** — Catch repository errors, apply business rules (e.g., "not found" becomes a domain `NotFoundError`), never expose infrastructure details.
- **Controller errors** — Catch service domain errors, map to appropriate HTTP status codes (404, 403, 422, 500).
- **Global error middleware** — Catches any unhandled error, logs it with trace ID, returns a sanitized 500 response.

---

## Related Documents

- [Folder Structure](./folder-structure.md)
- [Worker Design](./worker-design.md)
- [Middleware](./middleware.md)
- [Services](./services.md)
- [Repositories](./repositories.md)
- [Modules](./modules.md)

---

## References

- [Clean Architecture — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Hono Documentation](https://hono.dev/docs/)
- [Cloudflare Workers Architecture](https://developers.cloudflare.com/workers/reference/how-workers-works/)
