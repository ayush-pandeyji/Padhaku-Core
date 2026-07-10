# Cloudflare Bindings — Padhaku-Core

![Bindings](https://img.shields.io/badge/Cloudflare-Bindings-F38020?style=flat-square&logo=cloudflare)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)

## Overview

Cloudflare bindings are the mechanism by which Workers access platform services — D1 databases, R2 buckets, KV namespaces, Service connections, AI, and Queues. Bindings are declared in `wrangler.toml`, injected into the Worker at runtime via the `Env` interface, and are never available client-side.

This document is the canonical reference for all binding types, naming conventions, TypeScript declarations, and security guidelines used across Padhaku-Core.

---

## Binding Types Reference

| Binding Type | TOML Key | TypeScript Type | Access Pattern |
|---|---|---|---|
| D1 Database | `d1_databases` | `D1Database` | `env.DB` |
| R2 Bucket | `r2_buckets` | `R2Bucket` | `env.ASSETS` |
| KV Namespace | `kv_namespaces` | `KVNamespace` | `env.SESSIONS` |
| Service Binding | `services` | `Fetcher` | `env.AGENTS_WORKER` |
| Queue Producer | `queues.producers` | `Queue` | `env.TASK_QUEUE` |
| Cloudflare AI | `ai` | `Ai` | `env.AI` |
| Environment Variable | `[vars]` | `string` | `env.ENVIRONMENT` |
| Secret | `wrangler secret put` | `string` | `env.JWT_SECRET` |

---

## Complete Binding Declaration

```toml
# wrangler.toml — All bindings for padhaku-core-api (Production)

# ─── D1 Databases ────────────────────────────────────────────
[[d1_databases]]
binding       = "DB"
database_name = "padhaku-core-db-prod"
database_id   = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

# ─── KV Namespaces ───────────────────────────────────────────
[[kv_namespaces]]
binding = "SESSIONS"
id      = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

[[kv_namespaces]]
binding = "CACHE"
id      = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[[kv_namespaces]]
binding = "FLAGS"
id      = "cccccccccccccccccccccccccccccccc"

[[kv_namespaces]]
binding = "RATE_LIMITS"
id      = "dddddddddddddddddddddddddddddddd"

# ─── R2 Buckets ──────────────────────────────────────────────
[[r2_buckets]]
binding     = "ASSETS"
bucket_name = "padhaku-core-assets-prod"

[[r2_buckets]]
binding     = "UPLOADS"
bucket_name = "padhaku-core-uploads-prod"

# ─── Service Bindings ────────────────────────────────────────
[[services]]
binding  = "AGENTS_WORKER"
service  = "padhaku-core-agents"

# ─── Queue Producers ─────────────────────────────────────────
[[queues.producers]]
binding    = "TASK_QUEUE"
queue      = "padhaku-core-tasks-prod"

# ─── AI Binding ──────────────────────────────────────────────
[ai]
binding = "AI"

# ─── Environment Variables ───────────────────────────────────
[vars]
ENVIRONMENT   = "production"
API_VERSION   = "v1"
LOG_LEVEL     = "warn"
```

---

## TypeScript Environment Interface

All bindings must be declared in the `Env` interface to receive full TypeScript type safety:

```typescript
// src/types/env.d.ts
export interface Env {
  // D1 Databases
  DB: D1Database;

  // KV Namespaces
  SESSIONS:    KVNamespace;
  CACHE:       KVNamespace;
  FLAGS:       KVNamespace;
  RATE_LIMITS: KVNamespace;

  // R2 Buckets
  ASSETS:  R2Bucket;
  UPLOADS: R2Bucket;

  // Service Bindings
  AGENTS_WORKER: Fetcher;

  // Queue Producers
  TASK_QUEUE: Queue;

  // Cloudflare AI
  AI: Ai;

  // Environment Variables
  ENVIRONMENT:  string;
  API_VERSION:  string;
  LOG_LEVEL:    string;

  // Secrets (injected at runtime, declared here for type safety)
  JWT_SECRET:          string;
  GEMINI_API_KEY:      string;
  WEBHOOK_SECRET:      string;
}
```

---

## Accessing Bindings in Hono

Hono uses generic typing to propagate the `Env` interface through context:

```typescript
// src/index.ts
import { Hono } from 'hono';
import type { Env } from './types/env';

const app = new Hono<{ Bindings: Env }>();

app.get('/health', async (c) => {
  // Access any binding via c.env
  const dbOk = await c.env.DB.prepare('SELECT 1').first();
  const env   = c.env.ENVIRONMENT;
  return c.json({ status: 'ok', environment: env });
});
```

---

## Local Development Bindings

For `wrangler dev`, bindings are simulated locally:

| Binding Type | Local Behavior |
|---|---|
| D1 | SQLite file on local disk (`.wrangler/state/d1/`) |
| KV | Local SQLite-backed KV store |
| R2 | Local file system directory |
| Service Bindings | Connects to locally running Worker if `wrangler dev --local-service` |
| Secrets | Loaded from `.dev.vars` file |

```ini
# .dev.vars — local development secrets (NEVER commit to version control)
JWT_SECRET=dev-local-jwt-secret-not-for-production
GEMINI_API_KEY=your-development-api-key
WEBHOOK_SECRET=dev-webhook-secret
```

---

## Binding Naming Conventions

| Category | Convention | Example |
|---|---|---|
| D1 databases | `SCREAMING_SNAKE_CASE`, noun | `DB`, `ANALYTICS_DB` |
| KV namespaces | `SCREAMING_SNAKE_CASE`, noun | `SESSIONS`, `CACHE`, `FLAGS` |
| R2 buckets | `SCREAMING_SNAKE_CASE`, noun | `ASSETS`, `UPLOADS`, `BACKUPS` |
| Service bindings | `SCREAMING_SNAKE_CASE`, `_WORKER` suffix | `AGENTS_WORKER` |
| Queue producers | `SCREAMING_SNAKE_CASE`, `_QUEUE` suffix | `TASK_QUEUE` |
| AI | Singular `AI` | `AI` |
| Secrets | `SCREAMING_SNAKE_CASE`, descriptive | `JWT_SECRET`, `GEMINI_API_KEY` |

---

## Binding Security

> [!CAUTION]
> Binding names and values are **server-side only**. They are injected by the Cloudflare runtime and never transmitted to the browser. However, the following security rules must still be enforced:
>
> 1. Never log `env` objects — secrets will be written to observability systems.
> 2. Never return binding metadata in API responses (e.g., bucket names, database IDs).
> 3. Never include secret values in `[vars]` — secrets must use `wrangler secret put`.
> 4. Rotate the `.dev.vars` file immediately if accidentally committed to version control.

---

## Related Documents

- [Workers Documentation](./workers.md)
- [D1 Database Guide](./d1.md)
- [KV Namespace Guide](./kv.md)
- [R2 Storage Guide](./r2.md)
- [Environment Management](./environment-management.md)

---

## References

- [Cloudflare Bindings Overview](https://developers.cloudflare.com/workers/runtime-apis/bindings/)
- [Wrangler Configuration Reference](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Hono Cloudflare Workers Bindings](https://hono.dev/docs/getting-started/cloudflare-workers#bindings)
