# ADR-0002: Hono as the Web Framework for Cloudflare Workers

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | framework, typescript, routing, middleware, hono, workers |

---

## Context

With Cloudflare Workers selected as the compute platform (see [ADR-0001](0001-cloudflare-workers.md)), the team needed a web framework to handle HTTP routing, middleware composition, request/response parsing, and developer ergonomics. The Workers runtime is not a Node.js environment — it is a WinterCG-compliant runtime using the Web Platform APIs (`Request`, `Response`, `Headers`, `URL`).

This constraint immediately ruled out the most popular Node.js frameworks (Express, Fastify, NestJS) which depend on Node.js internals (`http`, `net`, `stream`) that do not exist in the Workers runtime.

The team evaluated lightweight, runtime-agnostic, or Workers-native frameworks for building the Padhaku-Core API layer.

---

## Problem Statement

The team needed a web framework that:

- **Runs natively on Cloudflare Workers** without Node.js compatibility shims
- **Supports TypeScript** with full type inference for routes, middleware, and context
- **Provides a middleware composition model** for auth, logging, rate limiting, and error handling
- **Has minimal bundle size** — Workers have a 1MB compressed script limit
- **Offers excellent DX** — route declaration, request parsing, and response helpers should be ergonomic
- **Supports streaming responses** — required for AI content generation (SSE / streaming text)
- **Has an active ecosystem** — maintained, documented, and community-supported

---

## Decision

**We will use [Hono](https://hono.dev) as the web framework for all Cloudflare Workers API services in Padhaku-Core.**

Hono is a lightweight, ultra-fast web framework designed for edge runtimes. It targets the WinterCG Web Platform APIs (`Request`, `Response`) and is officially supported on Cloudflare Workers, Deno, Bun, Vercel Edge, and Node.js via an adapter. It has no runtime dependencies and has been engineered for minimal bundle size.

Key reasons for selecting Hono:

1. **Workers-native** — Hono uses the `fetch` handler model (`export default { fetch }`) natively expected by Cloudflare Workers
2. **TypeScript-first** — Hono provides typed route handlers, typed context objects, typed middleware, and typed environment bindings (`Env` generic for `c.env.D1`, `c.env.KV`, etc.)
3. **Middleware ecosystem** — Hono ships with built-in middleware for CORS, Bearer Auth, JWT, Logger, Cache, Compress, and more
4. **RPC client generation** — Hono's `hc` client enables type-safe API calls from frontend clients, eliminating a class of runtime type errors
5. **Performance** — Hono's router (RegExpRouter / TrieRouter) is benchmarked as one of the fastest available in edge runtimes
6. **Streaming support** — Hono supports SSE (Server-Sent Events) and streaming responses natively, required for AI generation endpoints

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **Express.js** | Ubiquitous, massive ecosystem, familiar to all Node.js developers | Requires Node.js runtime (`http` module); does not run in Workers without significant compatibility layers; large bundle size |
| **itty-router** | Extremely lightweight (~450 bytes), Workers-native, simple API | Minimal middleware support, no TypeScript-first design, lacks advanced features (RPC, streaming helpers, typed context) |
| **oak (Deno)** | Deno-native, middleware-based, modern | Primarily a Deno framework; Workers compatibility is not a first-class concern; smaller ecosystem |
| **Native fetch handlers** | Zero dependencies, full control | No routing abstraction, no middleware, no DX tooling — results in boilerplate-heavy, hard-to-maintain code |
| **NestJS** | Mature, opinionated, enterprise-grade, DI container | Node.js-only; enormous bundle size; not compatible with Workers runtime without heavy shims; overkill for edge compute |
| **Elysia** | Ultra-fast, TypeScript-first, Bun-native | Primarily optimised for Bun runtime; Workers compatibility is secondary; smaller community than Hono |

---

## Consequences

### Positive

- **Type-safe routing and bindings** — Worker environment bindings (`D1`, `KV`, `R2`) are accessible via the typed `c.env` context object, catching binding misuse at compile time
- **Middleware composability** — Authentication, rate limiting, CORS, and request logging are implemented as reusable Hono middleware
- **RPC client** — The Hono RPC client (`hc`) allows the Portal frontend (Cloudflare Pages) to call Workers APIs with full TypeScript type inference, removing the need for a separate API client codegen step
- **Streaming AI responses** — SSE middleware and streaming response support handle Gemini AI token streaming natively
- **Small footprint** — Hono core is ~14KB; the entire Padhaku-Core worker bundle remains well within the 1MB Workers script limit
- **Active development** — Hono is actively maintained, has a growing community, and publishes frequent releases

### Negative

- **Smaller ecosystem than Express** — some community middleware may not exist for Hono and will need to be implemented in-house
- **Learning curve** — engineers familiar with Express may need to adjust to the WinterCG fetch-handler model and Hono's context API
- **Hono-specific patterns** — adoption of Hono's `hc` RPC client creates a tight coupling between the API type exports and the frontend client code

### Risks

- **Framework maturity** — Hono, while fast-growing, is younger than Express or Fastify; breaking changes in major versions may require migration effort
- **RPC client complexity** — as the API surface grows, keeping the `AppType` export well-organised will require discipline

---

## Future Impact

- All Padhaku-Core API Workers will use Hono as their entry point and router
- The `AppType` exported from each Worker will be used by the Hono RPC client in Cloudflare Pages frontends (Portal, Juniors)
- Middleware for authentication (JWT validation via Hermes Auth), rate limiting (via KV counters), and request logging will be implemented as shared Hono middleware packages
- The AI streaming endpoints (content generation, quiz generation, note summarization) will use Hono's `streamSSE` or `streamText` helpers
- API versioning will be implemented using Hono's `app.route('/v1', v1Router)` pattern

---

## References

- [Hono Official Documentation](https://hono.dev)
- [Hono GitHub Repository](https://github.com/honojs/hono)
- [Hono Cloudflare Workers Guide](https://hono.dev/getting-started/cloudflare-workers)
- [Hono Middleware Reference](https://hono.dev/middleware/builtin/basic-auth)
- [Hono RPC Documentation](https://hono.dev/guides/rpc)
- [WinterCG — Web-interoperable Runtimes Community Group](https://wintercg.org/)

---

*Related ADRs: [ADR-0001 — Cloudflare Workers](0001-cloudflare-workers.md) · [ADR-0008 — API-First Design](0008-api-first-design.md)*
*[← Back to ADR Index](README.md)*
