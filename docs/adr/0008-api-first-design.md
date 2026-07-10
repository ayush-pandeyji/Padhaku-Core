# ADR-0008: API-First Design Principle

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | architecture, api, design-principle, versioning, openapi, frontend, contracts |

---

## Context

The Padhaku ecosystem encompasses multiple consumer-facing products that all depend on the same backend data and business logic:

- **Padhaku Portal** — the primary web application for students and educators (Cloudflare Pages)
- **Padhaku Juniors** — a dedicated interface for younger learners (Cloudflare Pages)
- **Padhaku Mobile** — iOS and Android applications (future roadmap)
- **Padhaku Admin** — internal administration and content management tool
- **Third-party integrations** — school management systems, LMS platforms, and partner services

Each of these clients has distinct UI/UX requirements, different data consumption patterns, and may be built by different teams or external partners. Without a disciplined approach to how the backend exposes its capabilities, each client tends to accumulate bespoke backend logic — tightly coupling the frontend and backend, duplicating business rules, and making the platform fragile to change.

Additionally, Hermes AI agents (see [ADR-0007](0007-hermes-agent.md)) and automated pipelines consume backend services programmatically; they are first-class API clients and benefit from the same stable, well-documented contracts as human-facing frontends.

---

## Problem Statement

The team needed a design strategy that:

- **Decouples frontends from backend implementation** — changing the UI should not require backend changes and vice versa
- **Eliminates business logic duplication** — rules (eligibility, scoring, permissions) must live in one place
- **Enables multiple clients** — Portal, Juniors, Mobile, and AI agents must all be served by the same backend
- **Provides versioned contracts** — clients must be able to depend on stable API contracts; breaking changes must be managed deliberately
- **Enables documentation** — the API must be self-describing so that new engineers, external partners, and AI agents can understand it without reading source code
- **Supports independent deployment** — frontend and backend teams must be able to deploy independently

---

## Decision

**We will adopt API-First Design as the foundational design principle for all Padhaku-Core backend services.**

API-First means that before any backend implementation begins, the API contract is designed, reviewed, and documented. The API is treated as the primary product; the implementation is secondary.

Concretely, this means:

1. **OpenAPI 3.1 specifications** — every Padhaku-Core Worker exposes an OpenAPI specification (`/openapi.json`), generated from Hono route definitions and Zod schema validators using `@hono/zod-openapi`
2. **Versioned routes** — all API endpoints are versioned under a `/v1/` prefix; breaking changes bump the version, non-breaking additions are backward-compatible within a version
3. **Contract-first development** — new features begin with an API design (endpoint, request body, response schema, error codes) reviewed by the team before implementation starts
4. **Hono RPC client** — the Portal and Juniors frontends use the Hono `hc` typed RPC client generated from the Worker's `AppType`, providing end-to-end TypeScript type safety between the API and frontend
5. **Zod validation** — all request bodies and query parameters are validated with Zod schemas at the API boundary; invalid requests are rejected with structured error responses before reaching business logic
6. **Standardised error format** — all error responses follow a consistent JSON schema (`{ error: string, code: string, details?: object }`)

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **Monolithic frontend with embedded backend logic** | Simpler initially, faster to prototype | Business logic scattered across frontend code; duplication when adding new clients; impossible to serve AI agents cleanly; tightly coupled deployment |
| **GraphQL** | Flexible queries, strong typing, schema introspection, single endpoint | Complexity overhead for a team of this size; N+1 query problems require DataLoader; less natural for Workers' stateless model; caching is harder than REST; overkill for current client count |
| **tRPC** | End-to-end TypeScript type safety, excellent DX, similar to Hono RPC | Primarily designed for Next.js / Node.js ecosystems; Workers compatibility is secondary; less standardised than OpenAPI for external consumers and documentation |
| **Shared component library (frontend monorepo)** | Code reuse across frontends, consistent UI | Solves UI consistency, not data consistency; business logic still duplicated across frontends; does not help AI agent consumers |
| **BFF (Backend for Frontend) pattern** | Optimised API per client, flexible | Requires building and maintaining a separate backend per client; multiplies infrastructure and development overhead; inconsistent business logic risk |

---

## Consequences

### Positive

- **Frontend agnosticism** — any client (Portal, Juniors, Mobile, partner integrations) can be built or replaced without touching the backend API
- **Hono RPC type safety** — the Portal and Juniors frontends receive full TypeScript type inference for all API calls via the Hono `hc` client; API contract violations are caught at compile time, not runtime
- **OpenAPI documentation** — every API endpoint is documented via OpenAPI 3.1; Swagger UI is available at `/docs` on each Worker; external partners and new engineers can explore the API without reading code
- **Versioned stability** — the `/v1/` versioning contract means existing clients continue to work as the platform evolves; breaking changes are managed through version increments with clear deprecation timelines
- **Zod validation** — malformed requests are rejected at the boundary with actionable error messages; validation logic is not scattered throughout business logic
- **AI agent compatibility** — Hermes agents (ADR-0007) interact with the platform via the same versioned REST APIs; agents are first-class API consumers
- **Independent deployability** — frontend (Cloudflare Pages) and backend (Workers) deployments are fully independent; a frontend release does not require a backend deployment and vice versa

### Negative

- **Design overhead** — API-First requires upfront design effort before implementation; features take slightly longer to start as contracts must be designed and reviewed first
- **Schema maintenance** — Zod schemas and OpenAPI specs must be kept in sync with implementation; schema drift is a risk that requires CI validation
- **Over-engineering risk** — early-stage features may not need versioning or full OpenAPI documentation; strict adherence can slow down prototyping

### Risks

- **Breaking change management** — as the API surface grows, managing backward compatibility across versions becomes complex; a deprecation policy and version sunset schedule must be maintained
- **Client drift** — frontends that bypass the typed Hono RPC client (e.g., using raw `fetch` with `any` types) lose type safety and may diverge from the API contract; linting rules must enforce RPC client usage

---

## Future Impact

- **External developer API** — the API-First approach positions Padhaku for a future public developer API (for school integrations, LMS plugins, research partnerships) with minimal additional architecture work
- **API gateway** — as the number of Workers grows, a Cloudflare Worker-based API gateway will route requests to the appropriate backend Worker; the OpenAPI specs from each Worker will be composed into a unified API catalogue
- **Contract testing** — automated contract tests (using the OpenAPI spec as the source of truth) will be added to the CI pipeline to prevent regressions
- **SDK generation** — the OpenAPI specs will be used to auto-generate typed client SDKs for mobile (Swift, Kotlin) when the mobile app is built

---

## References

- [OpenAPI 3.1 Specification](https://spec.openapis.org/oas/v3.1.0)
- [Hono Zod OpenAPI Middleware](https://hono.dev/middleware/third-party#zod-openapi)
- [@hono/zod-openapi](https://github.com/honojs/middleware/tree/main/packages/zod-openapi)
- [Hono RPC Client Documentation](https://hono.dev/guides/rpc)
- [Zod Documentation](https://zod.dev/)
- [API-First Design — Swagger Blog](https://swagger.io/resources/articles/adopting-an-api-first-approach/)

---

*Related ADRs: [ADR-0002 — Hono Framework](0002-hono-framework.md) · [ADR-0009 — Documentation-First](0009-documentation-first.md)*
*[← Back to ADR Index](README.md)*
