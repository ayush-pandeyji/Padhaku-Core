# Folder Structure

![Status](https://img.shields.io/badge/status-Blueprint-yellow)
![Language](https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white)

## Overview

This document defines the **canonical source folder structure** for the Padhaku-Core backend. It is a blueprint — a target layout that the implementation must conform to. The structure enforces Clean Architecture layer boundaries through filesystem conventions, making violations visible to code review and static analysis tooling.

> [!NOTE]
> This document describes folder organization only. It does not define actual files or implementation code. Refer to [architecture.md](./architecture.md) for layer responsibilities and [modules.md](./modules.md) for domain module organization.

---

## Top-Level Repository Layout

```
Padhaku-Core/
├── src/                        ← All Worker source code
├── workers/                    ← Additional specialized Workers (cron, etc.)
├── docs/                       ← All documentation (you are here)
├── tests/                      ← Test suites (unit, integration, e2e)
├── scripts/                    ← Build and maintenance scripts
├── wrangler.toml               ← Cloudflare Worker configuration
├── tsconfig.json               ← TypeScript compiler configuration
├── package.json
└── README.md
```

---

## Primary Source Structure (`src/`)

The `src/` directory contains all code that runs inside the primary Padhaku-Core Worker. It is organized by **architectural layer** at the top level, with **domain sub-folders** inside each layer.

```
src/
│
├── index.ts                    ← Worker entry point; registers all routes and middleware
│
├── routes/                     ← HTTP route definitions (Hono route groups)
│   ├── content.routes.ts       ← /content/* endpoints
│   ├── users.routes.ts         ← /users/* endpoints
│   ├── pipeline.routes.ts      ← /pipeline/* endpoints
│   ├── knowledge.routes.ts     ← /knowledge/* endpoints
│   ├── assessment.routes.ts    ← /assessment/* endpoints
│   ├── platform.routes.ts      ← /platform/* endpoints (admin)
│   └── health.routes.ts        ← /health and /ready endpoints
│
├── middleware/                 ← Hono middleware functions (applied globally or per route group)
│   ├── auth.middleware.ts      ← JWT verification and principal extraction
│   ├── authz.middleware.ts     ← RBAC authorization checks
│   ├── cors.middleware.ts      ← CORS header configuration
│   ├── logging.middleware.ts   ← Structured request/response logging
│   ├── rate-limit.middleware.ts← KV-backed sliding window rate limiter
│   ├── validation.middleware.ts← Zod request body / query validation
│   └── error.middleware.ts     ← Global error boundary and serialization
│
├── controllers/                ← Route handler functions (HTTP in, HTTP out)
│   ├── content.controller.ts
│   ├── users.controller.ts
│   ├── pipeline.controller.ts
│   ├── knowledge.controller.ts
│   ├── assessment.controller.ts
│   └── platform.controller.ts
│
├── services/                   ← Business logic layer (no HTTP, no DB knowledge)
│   ├── content.service.ts
│   ├── users.service.ts
│   ├── pipeline.service.ts
│   ├── knowledge.service.ts
│   ├── assessment.service.ts
│   ├── platform.service.ts
│   └── ai.service.ts           ← Gemini API wrapper service
│
├── repositories/               ← Data access layer (D1, R2, KV implementations)
│   ├── d1/                     ← D1 (SQLite) repository implementations
│   │   ├── content.d1.repository.ts
│   │   ├── users.d1.repository.ts
│   │   ├── pipeline.d1.repository.ts
│   │   ├── knowledge.d1.repository.ts
│   │   └── assessment.d1.repository.ts
│   ├── r2/                     ← R2 (Object Storage) repository implementations
│   │   ├── media.r2.repository.ts
│   │   └── content-raw.r2.repository.ts
│   └── kv/                     ← KV repository implementations
│       ├── session.kv.repository.ts
│       ├── rate-limit.kv.repository.ts
│       └── cache.kv.repository.ts
│
├── agents/                     ← Agent coordinator classes (bridge to Hermes/pipeline)
│   ├── quiz-agent.coordinator.ts
│   ├── flashcard-agent.coordinator.ts
│   ├── ingestion-agent.coordinator.ts
│   ├── knowledge-agent.coordinator.ts
│   └── summarization-agent.coordinator.ts
│
├── types/                      ← TypeScript type definitions and interfaces
│   ├── env.types.ts            ← Cloudflare Env bindings interface (D1, R2, KV, secrets)
│   ├── domain/                 ← Domain entity types
│   │   ├── content.types.ts
│   │   ├── user.types.ts
│   │   ├── pipeline.types.ts
│   │   ├── knowledge.types.ts
│   │   └── assessment.types.ts
│   ├── api/                    ← API request/response shapes
│   │   ├── request.types.ts
│   │   └── response.types.ts
│   ├── repository/             ← Repository interface definitions
│   │   ├── content.repository.interface.ts
│   │   ├── users.repository.interface.ts
│   │   └── pipeline.repository.interface.ts
│   └── errors.types.ts         ← Typed error class hierarchy
│
├── schemas/                    ← Zod validation schemas (single source of truth for I/O shapes)
│   ├── content.schemas.ts
│   ├── users.schemas.ts
│   ├── pipeline.schemas.ts
│   ├── knowledge.schemas.ts
│   ├── assessment.schemas.ts
│   └── common.schemas.ts       ← Shared primitives (pagination, IDs, dates)
│
├── constants/                  ← Application-wide constants (no logic)
│   ├── routes.constants.ts     ← Route path strings
│   ├── errors.constants.ts     ← Error codes and messages
│   ├── limits.constants.ts     ← Rate limits, pagination caps, file size limits
│   └── agents.constants.ts     ← Agent identifiers and config keys
│
├── utils/                      ← Pure utility functions (no side effects, no dependencies)
│   ├── date.utils.ts           ← Date formatting and arithmetic
│   ├── crypto.utils.ts         ← Hashing, token generation (Web Crypto API)
│   ├── pagination.utils.ts     ← Cursor/offset pagination helpers
│   ├── result.utils.ts         ← Result<T, E> type helpers
│   └── id.utils.ts             ← ULID / UUID generation utilities
│
└── config/                     ← Worker runtime configuration and initialization
    ├── hono.config.ts          ← Hono app factory and global configuration
    ├── cors.config.ts          ← CORS origin allowlist and options
    └── ai-gateway.config.ts    ← Gemini / AI Gateway endpoint configuration
```

---

## Additional Workers (`workers/`)

Scheduled and specialized Workers that run separately from the main API Worker:

```
workers/
│
├── cron-pipeline/              ← Scheduled Worker: triggers agent pipeline runs
│   ├── index.ts
│   └── wrangler.toml
│
├── cron-ingestion/             ← Scheduled Worker: periodic content ingestion jobs
│   ├── index.ts
│   └── wrangler.toml
│
├── cron-knowledge/             ← Scheduled Worker: knowledge graph refresh
│   ├── index.ts
│   └── wrangler.toml
│
└── cron-cleanup/               ← Scheduled Worker: stale data and temp file cleanup
    ├── index.ts
    └── wrangler.toml
```

---

## Test Structure (`tests/`)

Tests mirror the `src/` structure to ensure one-to-one correspondence between source and test files:

```
tests/
│
├── unit/                       ← Pure unit tests (no I/O, mocked dependencies)
│   ├── services/
│   ├── repositories/
│   └── utils/
│
├── integration/                ← Integration tests (real D1 Miniflare, mocked external APIs)
│   ├── routes/
│   └── repositories/
│
└── e2e/                        ← End-to-end tests (Miniflare full stack)
    └── flows/
```

---

## Naming Conventions

All files follow consistent naming conventions to make the layer and domain immediately clear from the filename:

| Layer | Pattern | Example |
|---|---|---|
| Routes | `{domain}.routes.ts` | `content.routes.ts` |
| Middleware | `{concern}.middleware.ts` | `auth.middleware.ts` |
| Controllers | `{domain}.controller.ts` | `users.controller.ts` |
| Services | `{domain}.service.ts` | `pipeline.service.ts` |
| D1 Repositories | `{domain}.d1.repository.ts` | `knowledge.d1.repository.ts` |
| R2 Repositories | `{concern}.r2.repository.ts` | `media.r2.repository.ts` |
| KV Repositories | `{concern}.kv.repository.ts` | `cache.kv.repository.ts` |
| Domain Types | `{domain}.types.ts` | `assessment.types.ts` |
| Zod Schemas | `{domain}.schemas.ts` | `users.schemas.ts` |
| Constants | `{concern}.constants.ts` | `routes.constants.ts` |
| Utilities | `{concern}.utils.ts` | `crypto.utils.ts` |

> [!TIP]
> The double-extension pattern (`.d1.repository.ts`, `.kv.repository.ts`) makes it trivially easy to locate all D1 implementations with `find . -name "*.d1.repository.ts"` during code review or refactoring.

---

## Import Path Conventions

Use TypeScript path aliases (configured in `tsconfig.json`) to avoid deep relative imports:

| Alias | Resolves To |
|---|---|
| `@/routes/*` | `src/routes/*` |
| `@/middleware/*` | `src/middleware/*` |
| `@/controllers/*` | `src/controllers/*` |
| `@/services/*` | `src/services/*` |
| `@/repositories/*` | `src/repositories/*` |
| `@/agents/*` | `src/agents/*` |
| `@/types/*` | `src/types/*` |
| `@/schemas/*` | `src/schemas/*` |
| `@/constants/*` | `src/constants/*` |
| `@/utils/*` | `src/utils/*` |
| `@/config/*` | `src/config/*` |

---

## Related Documents

- [Architecture Overview](./architecture.md)
- [Modules](./modules.md)
- [Worker Design](./worker-design.md)
- [Dependency Injection](./dependency-injection.md)

---

## References

- [Hono Project Structure Recommendations](https://hono.dev/docs/)
- [Cloudflare Workers TypeScript Setup](https://developers.cloudflare.com/workers/languages/typescript/)
- [TypeScript Path Aliases](https://www.typescriptlang.org/tsconfig#paths)
