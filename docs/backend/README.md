# Backend Blueprint

![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Framework](https://img.shields.io/badge/framework-Hono-E36002?logo=hono&logoColor=white)
![Language](https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white)
![Architecture](https://img.shields.io/badge/architecture-Clean_Architecture-6C63FF)
![Status](https://img.shields.io/badge/status-Blueprint-yellow)

## Overview

This folder contains the architectural blueprint for the **Padhaku-Core** backend — the central API platform powering the entire Padhaku education ecosystem. The backend is built exclusively on **Cloudflare's edge-native stack**: Workers, D1, R2, and KV, orchestrated through the **Hono** framework with strict TypeScript.

The documentation here describes **how** the backend is designed — its layers, modules, conventions, and constraints — without prescribing implementation details. Every engineer contributing to Padhaku-Core should treat this folder as the canonical reference for backend decisions.

---

## Technology Decisions at a Glance

| Concern | Technology | Rationale |
|---|---|---|
| Runtime | Cloudflare Workers | Edge-native, global, zero cold-starts |
| Framework | Hono | Ultralight, Worker-native, typed routing |
| Language | TypeScript (strict) | Type safety, Zod schemas, DX |
| Relational data | Cloudflare D1 | SQLite-compatible, Worker-bound |
| Object storage | Cloudflare R2 | S3-compatible, zero egress cost |
| Key-value / cache | Cloudflare KV | Global low-latency reads, rate limiting |
| AI inference | Google Gemini via AI Gateway | Structured output, multimodal |
| Orchestration | Hermes (internal) | Agent pipeline management |
| Architecture | Clean / Layered Architecture | Testability, domain isolation |

---

## What This Folder Covers

This blueprint is organized into eight focused documents, each addressing a distinct architectural concern:

| Document | Purpose |
|---|---|
| [architecture.md](./architecture.md) | High-level system design, layered model, domain boundaries, dependency rules |
| [folder-structure.md](./folder-structure.md) | Canonical source folder layout with purpose annotations |
| [worker-design.md](./worker-design.md) | Worker topology, cron Workers, Service Bindings, CPU budget management |
| [middleware.md](./middleware.md) | Middleware chain, auth, rate limiting, CORS, error handling |
| [services.md](./services.md) | Service layer responsibility, naming conventions, planned services |
| [repositories.md](./repositories.md) | Repository pattern, D1/R2/KV implementations, error handling |
| [modules.md](./modules.md) | Domain module organization, boundaries, inter-module communication |
| [dependency-injection.md](./dependency-injection.md) | Manual DI approach, Hono context, Env bindings, testing |

---

## Architectural Principles

The following principles govern all backend design decisions in Padhaku-Core:

1. **Edge-first** — Every design choice assumes execution at Cloudflare's edge PoPs, not a traditional server.
2. **Domain isolation** — Business domains (content, users, pipeline, knowledge) are self-contained and do not leak into each other.
3. **Dependency inversion** — Inner layers (domain, service) never import from outer layers (HTTP, infrastructure).
4. **Fail fast at the boundary** — All input validation occurs at the HTTP boundary using Zod before reaching any service logic.
5. **Stateless handlers** — Workers are stateless; all state lives in D1, R2, or KV bindings.
6. **Explicit over implicit** — Dependency injection is manual and explicit; no magic containers or decorators.
7. **Typed all the way down** — Every contract between layers is expressed as a TypeScript interface or Zod schema.

---

## Key Constraints

> [!IMPORTANT]
> Cloudflare Workers impose hard runtime constraints that shape every architectural decision:
> - **CPU time limit**: 50 ms (free) / 30,000 ms (paid) per request — no blocking I/O loops
> - **Memory**: 128 MB per Worker isolate
> - **No filesystem access**: All data must flow through D1, R2, KV, or fetch
> - **No Node.js built-ins** unless available in the Workers runtime (check compatibility flags)
> - **Subrequests**: Maximum 50 concurrent subrequests per Worker invocation

---

## Navigation

```
docs/backend/
├── README.md                  ← You are here
├── architecture.md            ← Start here for a system-wide view
├── assessment-architecture.md ← Enterprise Assessment Engine Architecture
├── assignment-architecture.md ← Enterprise Assignment Engine Architecture
├── auth-architecture.md       ← Authentication & Authorization Architecture
├── cms-architecture.md        ← Universal Content Management System (CMS) Architecture
├── core-framework.md          ← Core Backend Framework Blueprint
├── platform-core-architecture.md ← Platform Core & Multi-Tenant Architecture
├── storage-architecture.md    ← Enterprise Storage & DAM Architecture
├── student-architecture.md    ← Core Student Engine Architecture
├── folder-structure.md        ← Reference for source layout
├── worker-design.md           ← Worker topology and scheduling
├── middleware.md              ← Request pipeline middleware
├── services.md                ← Business logic layer
├── repositories.md            ← Data access layer
├── modules.md                 ← Domain module organization
└── dependency-injection.md    ← DI strategy and testing
```

---

## Related Documents

- [Project Root README](../../README.md)
- [AI Agents Overview](../agents/README.md)
- [API Reference](../api/README.md)
- [Database Schema](../database/README.md)
- [Deployment Guide](../deployment/README.md)

---

## References

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Hono Framework Documentation](https://hono.dev/)
- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [Cloudflare KV Documentation](https://developers.cloudflare.com/kv/)
