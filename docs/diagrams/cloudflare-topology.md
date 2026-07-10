# Cloudflare Platform Topology

> **Scope:** Complete inventory and layout of all Cloudflare platform resources — Workers, D1 databases, R2 buckets, KV namespaces, and Pages projects — across all environments.

---

## Diagram

```mermaid
graph TB
    subgraph CFAccount["Cloudflare Account: Padhaku"]

        subgraph Workers["Workers (Edge Compute)"]
            CoreAPIWorker["core-api\n(HTTP API, Hono)"]
            AgentsWorker["agents\n(Hermes Agent Framework)"]
            CronWorker["cron\n(Scheduled Triggers)"]
        end

        subgraph D1["D1 Databases (SQLite at Edge)"]
            D1Prod["padhaku-core-prod\n(Production)"]
            D1Staging["padhaku-core-staging\n(Staging)"]
        end

        subgraph R2["R2 Object Storage"]
            R2Assets["padhaku-assets\n(Media, exports, PDFs)"]
            R2Backups["padhaku-backups\n(DB snapshots, logs)"]
        end

        subgraph KV["KV Namespaces"]
            KVSessions["SESSIONS\n(Auth tokens, refresh tokens)"]
            KVCache["CACHE\n(Computed results, API cache)"]
            KVFlags["FEATURE_FLAGS\n(Runtime feature toggles)"]
        end

        subgraph Pages["Cloudflare Pages (Frontend)"]
            PagePortal["padhaku-portal\n(Teacher / Admin UI)"]
            PageJuniors["padhaku-juniors\n(Student UI)"]
        end

    end

    CoreAPIWorker -->|"Binding: DB (prod)"| D1Prod
    CoreAPIWorker -->|"Binding: R2 (assets)"| R2Assets
    CoreAPIWorker -->|"Binding: KV"| KVSessions
    CoreAPIWorker -->|"Binding: KV"| KVCache
    CoreAPIWorker -->|"Binding: KV"| KVFlags

    AgentsWorker -->|"Binding: DB (prod)"| D1Prod
    AgentsWorker -->|"Binding: R2 (assets)"| R2Assets

    CronWorker -->|"Binding: DB (prod)"| D1Prod
    CronWorker -->|"Binding: R2 (backups)"| R2Backups
    CronWorker -->|"Binding: KV"| KVFlags

    PagePortal -->|"API calls (HTTPS)"| CoreAPIWorker
    PageJuniors -->|"API calls (HTTPS)"| CoreAPIWorker

    CoreAPIWorker -.->|"Service binding\n(Worker-to-Worker)"| AgentsWorker
    CronWorker -.->|"Service binding\n(Worker-to-Worker)"| AgentsWorker
```

---

## Explanation

The Cloudflare platform topology provides a complete inventory of every managed resource in the Padhaku Cloudflare account. All resources — compute, databases, object storage, key-value stores, and frontend hosting — are provisioned and managed through `wrangler.toml` and the Cloudflare dashboard.

**Workers (Edge Compute)** — Three Workers power the backend of the platform. `core-api` handles all inbound HTTP API traffic from frontend applications and external clients. `agents` runs the Hermes orchestration framework and all AI agent workloads; it is invoked via service bindings by `core-api` and `cron`, never directly from the internet. `cron` is a Scheduled Worker triggered by cron expressions defined in `wrangler.toml` — it handles recurring operations like job queue processing, nightly database snapshots, and cache invalidation.

**D1 Databases** — Two D1 instances are provisioned: `padhaku-core-prod` for the production environment and `padhaku-core-staging` for staging and development. D1 provides SQLite-compatible SQL at the edge with read replication across Cloudflare's global network. Database migrations are managed via Wrangler's `d1 migrations` commands.

**R2 Object Storage** — Two R2 buckets serve distinct purposes. `padhaku-assets` holds user-facing binary content: generated PDFs, media attachments, and bulk exports. `padhaku-backups` holds operational backups: periodic D1 snapshots and archived log bundles produced by the cron Worker.

**KV Namespaces** — Three KV namespaces segment different cache domains: `SESSIONS` holds short-lived auth tokens and refresh tokens with TTLs; `CACHE` holds computed query results and AI-generated summaries with configurable TTLs; `FEATURE_FLAGS` holds runtime feature toggle states that allow functionality to be enabled or disabled without a code deployment.

**Cloudflare Pages** — `padhaku-portal` serves the teacher and admin interface; `padhaku-juniors` serves the student-facing application. Both call the `core-api` Worker over HTTPS. Pages environments (production, preview) map to the same Worker environments.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Service bindings between Workers | Worker-to-Worker calls without leaving Cloudflare's network; lower latency and no egress cost |
| Separate R2 buckets by purpose | Different lifecycle policies; backups can be cold-tiered; assets need fast reads |
| Three KV namespaces | Independent TTL policies and permission scopes per concern |
| D1 per environment | Prevents staging migrations from affecting production; staging is a cost-effective SQLite instance |

---

## Resource Reference

| Resource Type | Name | Environment | Purpose |
|---------------|------|-------------|---------|
| Worker | `core-api` | prod / staging | HTTP API server |
| Worker | `agents` | prod / staging | AI agent execution |
| Worker | `cron` | prod | Scheduled operations |
| D1 Database | `padhaku-core-prod` | prod | Production relational data |
| D1 Database | `padhaku-core-staging` | staging | Staging relational data |
| R2 Bucket | `padhaku-assets` | prod | User-facing file storage |
| R2 Bucket | `padhaku-backups` | prod | Operational backups |
| KV Namespace | `SESSIONS` | prod | Auth token storage |
| KV Namespace | `CACHE` | prod | Computed data cache |
| KV Namespace | `FEATURE_FLAGS` | prod | Runtime toggles |
| Pages | `padhaku-portal` | prod / preview | Teacher and admin UI |
| Pages | `padhaku-juniors` | prod / preview | Student UI |

---

## Related Documents

- [Deployment Architecture](./deployment-architecture.md)
- [System Overview](./system-overview.md)
- [API Architecture](./api-architecture.md)
- [Deployment Guide](../deployment/README.md)
- [← Diagrams Index](./README.md)
