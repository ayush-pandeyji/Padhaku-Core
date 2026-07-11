# API Architecture

> **Scope:** Internal API request chain — from the client request through Cloudflare WAF and the Hono middleware stack to storage and back.

---

## Diagram

```mermaid
flowchart TD
    Client["Client\n(Portal / Juniors / Mobile)"]

    subgraph CloudflareEdge["Cloudflare Edge"]
        WAF["WAF / DDoS Protection\n(Cloudflare Layer)"]
    end

    subgraph WorkerRuntime["core-api Worker (Hono)"]
        HonoRouter["Hono Router\nRoute matching"]

        subgraph MiddlewareChain["Middleware Chain (in order)"]
            AuthMW["1. Auth Middleware\n(JWT / API key validation)"]
            RateMW["2. Rate-Limit Middleware\n(KV-backed counters)"]
            ValidMW["3. Request Validation\n(Zod schema parsing)"]
            LogMW["4. Logger Middleware\n(Structured JSON logs)"]
        end

        subgraph RouteHandlers["Route Handlers"]
            ContentRoutes["Content Routes\n/v1/questions, /v1/quizzes, ..."]
            AgentRoutes["Agent Routes\n/v1/agents/dispatch, ..."]
            AdminRoutes["Admin Routes\n/v1/admin/review, ..."]
            AuthRoutes["Auth Routes\n/v1/auth/login, ..."]
        end

        subgraph ServiceLayer["Service Layer"]
            ContentSvc["ContentService"]
            AgentSvc["AgentService"]
            ReviewSvc["ReviewService"]
            UserSvc["UserService"]
        end

        subgraph RepositoryLayer["Repository Layer"]
            ContentRepo["ContentRepository"]
            AgentRepo["AgentRepository"]
            UserRepo["UserRepository"]
        end
    end

    subgraph Storage["Cloudflare Storage Bindings"]
        D1["D1 Database\n(Structured data)"]
        R2["R2 Object Storage\n(Media / exports)"]
        KV["KV Store\n(Sessions / cache / flags)"]
    end

    Client -->|"HTTPS request"| WAF
    WAF -->|"Forwarded request"| HonoRouter

    HonoRouter --> AuthMW
    AuthMW --> RateMW
    RateMW --> ValidMW
    ValidMW --> LogMW
    LogMW --> ContentRoutes
    LogMW --> AgentRoutes
    LogMW --> AdminRoutes
    LogMW --> AuthRoutes

    ContentRoutes --> ContentSvc
    AgentRoutes --> AgentSvc
    AdminRoutes --> ReviewSvc
    AuthRoutes --> UserSvc

    ContentSvc --> ContentRepo
    AgentSvc --> AgentRepo
    ReviewSvc --> ContentRepo
    UserSvc --> UserRepo

    ContentRepo -->|"SQL queries"| D1
    AgentRepo -->|"SQL queries"| D1
    UserRepo -->|"SQL queries"| D1
    ContentRepo -->|"Object reads/writes"| R2
    AuthMW -->|"Token lookup"| KV
    RateMW -->|"Counter increment"| KV
```

---

## Explanation

The API architecture follows a **layered design pattern** with strict request flow: every inbound request passes through the full middleware chain before reaching a route handler, which delegates to a service, which delegates to a repository. No layer skips another.

**Edge Layer** — Requests from all clients first hit Cloudflare's WAF, which applies DDoS mitigation rules and bot scoring at the network level. Clean requests are forwarded to the `core-api` Worker, which runs on Cloudflare's V8 isolate runtime — cold-start time is measured in milliseconds, not seconds.

**Hono Router** — The entry point inside the Worker is Hono's router, which matches the incoming path and method to a registered route. Hono was chosen for its performance profile (fastest JavaScript router in the Cloudflare Workers benchmark) and its first-class TypeScript support.

**Middleware Chain** — Middleware executes in a fixed order before any route handler runs:
1. **Auth Middleware** validates the bearer token or API key and attaches the decoded identity to the request context. Invalid credentials abort the chain with a 401.
2. **Rate-Limit Middleware** checks and increments a KV-backed counter keyed by client identity. Requests exceeding the configured window limit receive a 429 with a `Retry-After` header.
3. **Request Validation** uses Zod to parse and validate the request body and query parameters against the route's schema. Malformed requests receive a 422 with structured error details.
4. **Logger Middleware** emits a structured JSON log entry for every request, including latency, status code, route, and actor identity.

**Service and Repository Layers** — Route handlers are thin — they extract validated inputs and call a service method. Services contain business logic (e.g., "dispatch an agent job and create a review queue entry"). Repositories contain all database and storage access, accepting typed inputs and returning typed domain objects. This separation makes unit testing services straightforward.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Hono over itty-router or native fetch | Better TypeScript inference, built-in middleware API, active maintenance |
| Zod for request validation | Schema-first; the same schema generates TypeScript types and runtime validators |
| KV for rate-limiting | Atomic increment at the edge; no external Redis dependency |
| Repository pattern | Decouples business logic from D1 API specifics; D1 can be swapped without touching services |

---

## Related Documents

- [System Overview](./system-overview.md)
- [Cloudflare Topology](./cloudflare-topology.md)
- [API Reference](../api/README.md)
- [Authentication Guide](../security/authentication.md)
- [← Diagrams Index](./README.md)
