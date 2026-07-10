# Cloudflare Workers — Padhaku-Core

![Workers](https://img.shields.io/badge/Service-Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare)
![Runtime](https://img.shields.io/badge/Runtime-V8_Isolates-4285F4?style=flat-square)
![Framework](https://img.shields.io/badge/Framework-Hono-E36002?style=flat-square)

## Overview

Cloudflare Workers are the primary compute layer of Padhaku-Core. Every API endpoint, AI agent invocation, background task, and middleware handler runs inside a Worker. Workers use V8 isolates — not containers or VMs — meaning cold starts are measured in microseconds, not seconds.

Padhaku-Core uses Workers as both a monolithic API router (via Hono) and as discrete microservice Workers for isolated AI agent operations.

---

## Worker Naming Conventions

All Workers in the Padhaku ecosystem follow a strict naming pattern to ensure clarity in the Cloudflare dashboard, CI/CD pipelines, and billing reports:

```
padhaku-{service}-{function}[-{environment}]
```

| Worker Name | Purpose |
|---|---|
| `padhaku-core-api` | Main Hono-based API router — handles all REST endpoints |
| `padhaku-core-agents` | AI agent orchestration Worker — routes to individual agents |
| `padhaku-core-scheduler` | Cron-triggered Worker for scheduled tasks (streaks, digests) |
| `padhaku-core-queue-consumer` | Queue consumer for async background jobs |
| `padhaku-core-webhook` | Handles inbound webhooks from third-party services |

> [!NOTE]
> Environment suffixes (`-staging`, `-prod`) are NOT appended to Worker names. Environments are managed through `wrangler.toml` environment blocks, which deploy to separate named Workers internally.

---

## Resource Limits

### CPU Time Limits

CPU time is the time the Worker spends executing JavaScript — it does **not** include waiting for I/O (D1 queries, fetch calls, KV reads).

| Plan | CPU Time Limit | Behaviour on Breach |
|---|---|---|
| **Free** | 10ms per invocation | Request terminated with `503` |
| **Workers Paid (Bundled)** | 50ms per invocation | Request terminated with `503` |
| **Workers Paid (Unbound)** | Up to 30 seconds | Billed per CPU millisecond |

> [!IMPORTANT]
> Padhaku-Core AI agents performing Gemini API calls must use **Unbound** Workers. Gemini inference can take 2–10 seconds of wall-clock time; however, CPU time during the awaited fetch is near-zero (I/O wait is excluded).

### Memory Limits

| Resource | Limit |
|---|---|
| Memory per isolate | 128 MB |
| Script bundle size (compressed) | 1 MB (free) / 10 MB (paid) |
| Environment variable size | 5 KB per variable |

### Subrequest Limits

| Plan | Subrequests per invocation |
|---|---|
| Free | 50 |
| Paid | 1,000 |

> [!WARNING]
> Each call to `fetch()`, D1 query, KV operation, and R2 operation counts as a subrequest. AI agents that perform multiple tool calls per invocation must be architected carefully to stay within the 1,000 subrequest limit on the Paid plan.

---

## Architecture Patterns

### Pattern 1 — Monolith Worker (Primary)

The main API uses a single Worker with Hono routing all endpoints under one deploy unit. This simplifies deployment, shared middleware (auth, logging), and service binding management.

```toml
# wrangler.toml
name = "padhaku-core-api"
main = "src/index.ts"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]
```

### Pattern 2 — Microservice Workers (AI Agents)

Individual AI agents with heavy Gemini API usage or specialized bindings are deployed as isolated Workers. This allows independent scaling, separate CPU budgets, and fault isolation.

```toml
# wrangler.agents.toml
name = "padhaku-core-agents"
main = "src/agents/index.ts"
compatibility_date = "2024-09-23"
```

### Pattern 3 — Service Bindings (Internal RPC)

Workers communicate with each other using Service Bindings — a zero-latency, zero-network-hop RPC mechanism native to Cloudflare.

```typescript
// env.d.ts — type declaration for a service binding
interface Env {
  AGENTS_WORKER: Fetcher; // Service binding to padhaku-core-agents
}
```

---

## `wrangler.toml` Configuration Guide

```toml
name = "padhaku-core-api"
main = "src/index.ts"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

# ─── Routes ───────────────────────────────────────────────
routes = [
  { pattern = "api.padhaku.com/*", zone_name = "padhaku.com" }
]

# ─── Bindings (Production defaults) ───────────────────────
[[d1_databases]]
binding = "DB"
database_name = "padhaku-core-db-prod"
database_id   = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

[[kv_namespaces]]
binding   = "SESSIONS"
id        = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

[[r2_buckets]]
binding     = "ASSETS"
bucket_name = "padhaku-core-assets-prod"

# ─── Staging Environment ──────────────────────────────────
[env.staging]
routes = [
  { pattern = "staging.api.padhaku.com/*", zone_name = "padhaku.com" }
]

[[env.staging.d1_databases]]
binding       = "DB"
database_name = "padhaku-core-db-staging"
database_id   = "yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy"
```

---

## Worker Routes and Custom Domains

| Environment | Domain | Route Pattern |
|---|---|---|
| Production | `api.padhaku.com` | `api.padhaku.com/*` |
| Staging | `staging.api.padhaku.com` | `staging.api.padhaku.com/*` |
| Development | `localhost:8787` | Local only via `wrangler dev` |

Routes are zone-based and must be configured in the Cloudflare dashboard under **Workers & Pages → your Worker → Triggers → Routes**.

---

## Environment-Specific Deployments

```bash
# Deploy to staging
wrangler deploy --env staging

# Deploy to production
wrangler deploy --env production

# Local development (hot reload)
wrangler dev --env development
```

---

## Related Documents

- [Bindings Reference](./bindings.md)
- [Environment Management](./environment-management.md)
- [Deployment Strategy](./deployment-strategy.md)
- [Platform Limits](./platform-limits.md)

---

## References

- [Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Wrangler Configuration Reference](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
- [Hono on Cloudflare Workers](https://hono.dev/docs/getting-started/cloudflare-workers)
