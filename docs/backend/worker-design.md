# Worker Design

![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Status](https://img.shields.io/badge/status-Blueprint-yellow)

## Overview

This document defines how Cloudflare Workers are structured, scoped, and coordinated in Padhaku-Core. It covers the topology decision between monolith and multi-Worker architectures, the Worker entry point structure, scheduled cron Workers, Worker-to-Worker communication via Service Bindings, and CPU time budget management.

> [!IMPORTANT]
> All architectural decisions here are governed by Cloudflare Workers platform constraints: CPU time limits, memory caps, subrequest limits, and the isolate execution model. Engineers must internalize these constraints before designing new Worker behavior.

---

## Single Worker vs Multiple Workers — Trade-off Analysis

The choice of Worker topology is one of the most consequential architectural decisions in a Cloudflare Workers project. Padhaku-Core adopts a **pragmatic hybrid** based on workload characteristics.

### Option A: Monolith Worker (Single Worker for all HTTP API routes)

| Aspect | Verdict |
|---|---|
| Deployment simplicity | ✅ Single `wrangler deploy` |
| Code sharing | ✅ All modules in one bundle; no duplication |
| Route isolation | ⚠️ All routes share the same CPU budget per request |
| Scaling | ✅ Workers auto-scale; monolith is fine for stateless HTTP |
| Cold starts | ✅ Cloudflare uses V8 isolates — no JVM-style cold starts |
| Bundle size limit | ⚠️ 10 MB compressed; must monitor as agents grow |
| Domain separation | ⚠️ All domains in one Worker; poor isolation if one domain is buggy |

### Option B: Multiple Domain Workers (One Worker per domain)

| Aspect | Verdict |
|---|---|
| Deployment complexity | ❌ N Workers to deploy and version independently |
| Code sharing | ❌ Shared code must be duplicated or published as a package |
| Route isolation | ✅ Content domain failures don't affect Assessment domain |
| Independent scaling | ⚠️ All Workers auto-scale equally; no differentiated scaling |
| CPU budget | ✅ Each domain gets its own CPU budget per request |
| Debugging | ❌ Distributed traces required across Workers |

### Option C: Hybrid (Chosen Approach)

Padhaku-Core uses **Option C — a hybrid topology**:

- **One primary API Worker** (`padhaku-core-api`) handles all HTTP routes for all domains. This simplifies deployment, code sharing, and routing while the API request volume is in the growth phase.
- **Separate cron Workers** for each background agent category. These run on schedules and are isolated from the HTTP path, preventing agent CPU usage from impacting API latency.
- **Service Bindings** for Worker-to-Worker calls where needed (e.g., API Worker calling a specialized processing Worker).

This approach defers the complexity of multi-Worker HTTP routing until the codebase or team reaches a scale where domain isolation is required.

---

## Worker Topology Diagram

```mermaid
flowchart TD
    Client(["Client"])
    Scheduler(["Cloudflare Cron\nScheduler"])

    subgraph Workers["Cloudflare Workers"]
        API["padhaku-core-api\n(Primary HTTP Worker)\nAll REST API Routes"]
        
        CronPipeline["cron-pipeline\nScheduled Worker\nAgent Pipeline Triggers"]
        CronIngestion["cron-ingestion\nScheduled Worker\nContent Ingestion Jobs"]
        CronKnowledge["cron-knowledge\nScheduled Worker\nKnowledge Graph Refresh"]
        CronCleanup["cron-cleanup\nScheduled Worker\nStale Data Cleanup"]
    end

    subgraph Data["Cloudflare Data Layer"]
        D1[("D1")]
        R2[("R2")]
        KV[("KV")]
    end

    subgraph External["External Services"]
        Gemini["Gemini AI\n(via AI Gateway)"]
        Hermes["Hermes\nOrchestrator"]
    end

    Client -->|HTTPS| API
    Scheduler -->|cron trigger| CronPipeline
    Scheduler -->|cron trigger| CronIngestion
    Scheduler -->|cron trigger| CronKnowledge
    Scheduler -->|cron trigger| CronCleanup

    API -->|D1 Binding| D1
    API -->|R2 Binding| R2
    API -->|KV Binding| KV
    API -->|fetch| Gemini
    API -->|fetch| Hermes

    CronPipeline -->|D1 Binding| D1
    CronPipeline -->|fetch| Hermes
    CronIngestion -->|D1 Binding| D1
    CronIngestion -->|R2 Binding| R2
    CronKnowledge -->|D1 Binding| D1
    CronKnowledge -->|fetch| Gemini
    CronCleanup -->|D1 Binding| D1
    CronCleanup -->|R2 Binding| R2
```

---

## Primary Worker Entry Point Structure

The primary Worker (`src/index.ts`) is responsible for:

1. Constructing the Hono application instance.
2. Registering global middleware in the correct order.
3. Mounting all domain route groups under their path prefixes.
4. Exporting the `fetch` handler for Cloudflare's runtime.

### Entry Point Responsibilities

```
src/index.ts
│
├── Create Hono app
├── Register global middleware (cors → logging → auth → rate-limit)
├── Mount routes:
│   ├── /health         → healthRoutes
│   ├── /api/v1/content  → contentRoutes
│   ├── /api/v1/users    → userRoutes
│   ├── /api/v1/pipeline → pipelineRoutes
│   ├── /api/v1/knowledge→ knowledgeRoutes
│   ├── /api/v1/assessment → assessmentRoutes
│   └── /api/v1/platform → platformRoutes
├── Register error middleware (must be last)
└── Export { fetch: app.fetch }
```

### Worker Export Contract

Cloudflare Workers require a default export that satisfies the `ExportedHandler` interface. The primary Worker exports only a `fetch` handler:

```
export default {
  fetch: app.fetch   // Hono's handler, bound to the Env type
}
```

---

## Scheduled Workers (Cron Triggers)

Cron Workers export a `scheduled` handler instead of (or in addition to) a `fetch` handler. Each cron Worker has a distinct responsibility and runs on an independent schedule.

### Cron Worker Inventory

| Worker | Trigger Schedule | Responsibility | Max CPU Budget |
|---|---|---|---|
| `cron-pipeline` | Every 5 minutes | Poll D1 for queued pipeline jobs; dispatch to Hermes | 30,000 ms |
| `cron-ingestion` | Every 15 minutes | Fetch new content from configured sources; store in R2 + D1 | 30,000 ms |
| `cron-knowledge` | Every 1 hour | Re-generate knowledge graph embeddings for new nodes | 30,000 ms |
| `cron-cleanup` | Every 24 hours | Delete expired sessions, temp R2 objects, stale KV entries | 30,000 ms |

### Scheduled Worker Export Contract

Cron Workers export a `scheduled` handler that receives a `ScheduledEvent`:

```
export default {
  scheduled: async (event, env, ctx) => {
    // ctx.waitUntil() for async tasks that should complete after the handler returns
  }
}
```

### `waitUntil` Pattern

Cron Workers use `ctx.waitUntil()` to extend the Worker's lifetime beyond the scheduled handler's return. This is essential for async cleanup or batch operations that should not block the trigger acknowledgement.

---

## Worker-to-Worker Communication (Service Bindings)

Cloudflare Service Bindings allow one Worker to call another Worker directly — without going over the public internet, without latency of a full HTTP round-trip, and without consuming external subrequest quota.

### When to Use Service Bindings

- When a cron Worker needs to call a function exposed only by the API Worker.
- When a specialized processing Worker (e.g., a heavy embedding Worker) should be invoked by the API Worker without public exposure.
- When Workers need to share logic that cannot be bundled (e.g., due to bundle size constraints).

### Service Binding Design Rules

1. **Bindings are unidirectional** — Define which Worker calls which. Avoid circular bindings.
2. **Use a minimal interface** — The called Worker should expose only the endpoints needed by the caller, not its full API.
3. **Pass Env explicitly** — The called Worker receives its own `Env` bindings; it does not share the caller's bindings.
4. **Version carefully** — Service Binding calls are between deployed Worker versions; coordinate deployments to avoid API contract breaks.

---

## CPU Time Budget Management

Cloudflare Workers on the paid (Workers Paid) plan receive up to **30,000 ms of CPU time per invocation**. This is wall-clock CPU time (time the CPU is active), not elapsed time. `await` on a `fetch()` call does not consume CPU time while waiting for the network.

### Budget Allocation Guidelines

| Operation | Typical CPU Time | Notes |
|---|---|---|
| Hono routing and middleware | < 1 ms | Negligible |
| Zod validation (simple schema) | 1–5 ms | Increases with schema complexity |
| D1 query (simple SELECT) | 1–10 ms | Network wait is not CPU time |
| D1 query (complex JOIN) | 5–30 ms | Keep queries simple |
| JSON serialization (small payload) | < 1 ms | — |
| JSON serialization (large payload) | 5–50 ms | Paginate large responses |
| Gemini API call (AI inference) | < 5 ms CPU | Most time is network wait |
| Embedding computation (local) | ❌ Avoid | Too CPU-intensive for Workers |

### Budget Management Strategies

1. **Offload CPU-intensive work to cron Workers** — Never perform embedding generation, bulk transformations, or report aggregation in an HTTP request handler.
2. **Paginate all list queries** — Never fetch unbounded result sets from D1 in a single request.
3. **Use KV for read-heavy lookups** — Cache frequently-read, rarely-changed data in KV to avoid repeated D1 queries.
4. **Limit Gemini calls per request** — A single HTTP request should invoke Gemini at most once. Multiple AI calls must be batched in a cron Worker or pipeline job.
5. **Stream large responses** — Use `TransformStream` for large R2 file downloads instead of buffering in memory.

---

## Error Handling at Worker Level

Worker-level errors (those that escape all middleware and route handlers) must be handled to prevent unhandled rejections from returning opaque 500 responses.

### Error Handling Layers

| Layer | Mechanism | Behavior on Error |
|---|---|---|
| Middleware (global error handler) | Hono `app.onError()` | Catches all thrown errors from routes/middleware; serializes to JSON |
| Worker `fetch` handler | `try/catch` wrapping `app.fetch()` | Last resort; returns a minimal 500 if Hono itself crashes |
| Scheduled Worker handler | `try/catch` inside `scheduled()` | Logs the error; marks the cron job as failed in D1 |
| `ctx.waitUntil()` callbacks | Internal `try/catch` | Errors in waitUntil are silent; must be caught explicitly |

### Unhandled Rejection Policy

> [!CAUTION]
> Unhandled promise rejections in Workers do not crash the isolate but they produce no response to the client. Always `await` async operations or attach `.catch()` handlers to fire-and-forget promises.

---

## Related Documents

- [Architecture Overview](./architecture.md)
- [Middleware](./middleware.md)
- [Services](./services.md)
- [Dependency Injection](./dependency-injection.md)

---

## References

- [Cloudflare Workers — Limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers — Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
- [Cloudflare Workers — Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
- [Hono — App and Handler](https://hono.dev/docs/api/hono)
