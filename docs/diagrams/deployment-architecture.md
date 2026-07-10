# Deployment Architecture

> **Scope:** Cloudflare deployment topology — from GitHub source through CI/CD to the live edge, including all platform bindings.

---

## Diagram

```mermaid
graph LR
    subgraph SourceControl["Source Control"]
        GHRepo["GitHub Repository\n(Padhaku-Core)"]
        GHActions["GitHub Actions\nCI/CD Workflow"]
    end

    subgraph DeployTools["Deployment Tooling"]
        Wrangler["Wrangler CLI\nv3 (Cloudflare)"]
    end

    subgraph CloudflareWorkers["Cloudflare Workers (Edge)"]
        CoreAPI["core-api Worker\n(Hono, TypeScript)"]
        AgentWorker["agents Worker\n(Hermes, TypeScript)"]
        CronWorker["cron Worker\n(Scheduled Triggers)"]
    end

    subgraph CloudflareBindings["Cloudflare Bindings"]
        D1Prod["D1 Database\n(padhaku-core-prod)"]
        D1Stage["D1 Database\n(padhaku-core-staging)"]
        R2Assets["R2 Bucket\n(padhaku-assets)"]
        R2Backups["R2 Bucket\n(padhaku-backups)"]
        KVSessions["KV Namespace\n(SESSIONS)"]
        KVCache["KV Namespace\n(CACHE)"]
        KVFlags["KV Namespace\n(FEATURE_FLAGS)"]
    end

    subgraph CloudflarePages["Cloudflare Pages (Frontend)"]
        PagesPortal["padhaku-portal\n(Next.js / React)"]
        PagesJuniors["padhaku-juniors\n(Next.js / React)"]
    end

    GHRepo -->|"Push / PR merge"| GHActions
    GHActions -->|"npx wrangler deploy"| Wrangler
    Wrangler -->|"Deploy Workers"| CoreAPI
    Wrangler -->|"Deploy Workers"| AgentWorker
    Wrangler -->|"Deploy Workers"| CronWorker
    Wrangler -->|"Deploy Pages"| PagesPortal
    Wrangler -->|"Deploy Pages"| PagesJuniors

    CoreAPI -->|"Binding: DB"| D1Prod
    AgentWorker -->|"Binding: DB"| D1Prod
    CronWorker -->|"Binding: DB"| D1Prod

    CoreAPI -->|"Binding: R2"| R2Assets
    AgentWorker -->|"Binding: R2"| R2Assets
    CronWorker -->|"Binding: R2"| R2Backups

    CoreAPI -->|"Binding: KV"| KVSessions
    CoreAPI -->|"Binding: KV"| KVCache
    CoreAPI -->|"Binding: KV"| KVFlags

    PagesPortal -->|"API calls"| CoreAPI
    PagesJuniors -->|"API calls"| CoreAPI
```

---

## Explanation

The deployment architecture is built entirely on Cloudflare's platform, with GitHub Actions as the sole CI/CD orchestrator. There is no traditional server infrastructure — all compute runs at the Cloudflare edge as Workers, and all storage is provided by Cloudflare-native primitives (D1, R2, KV).

**Source Control and CI/CD** — All code lives in the `Padhaku-Core` GitHub repository. GitHub Actions workflows trigger on pushes to `main` (production deploys) and on pull request merges (staging deploys). The workflows invoke the Wrangler CLI, which is Cloudflare's first-party deployment tool. Wrangler reads `wrangler.toml` to determine which Workers and Pages projects to deploy, what environments to target, and what bindings to configure.

**Worker Deployment** — Three Workers are deployed from this repository: `core-api` handles all HTTP API traffic; `agents` runs the Hermes framework and all AI agent execution; and `cron` handles scheduled triggers (daily job queues, cleanup tasks, report generation). Each Worker is deployed independently, allowing targeted rollouts and rollbacks.

**Pages Deployment** — Cloudflare Pages hosts the frontend applications. `padhaku-portal` and `padhaku-juniors` are deployed as separate Pages projects, each with their own build pipelines and environment variables. Pages projects make API calls to the `core-api` Worker at runtime.

**Bindings** — Workers access Cloudflare storage resources through typed bindings declared in `wrangler.toml`. This means no connection strings, no network round trips, and no credential management — bindings are resolved at the edge before the Worker executes.

**Environments** — Production Workers bind to the production D1 database and asset buckets. Staging Workers bind to the staging D1 instance, preventing test data from contaminating production.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Wrangler as sole deploy tool | Cloudflare-native; handles Workers, Pages, D1 migrations, and KV in one CLI |
| Three separate Workers | Independent deploy cadences; an agent rollback doesn't affect API availability |
| Bindings over connection strings | No secrets in environment variables; Cloudflare manages access control at the binding layer |
| Pages for frontend | Zero-config CDN, automatic preview deployments on PRs, built-in Web Analytics |

---

## Related Documents

- [System Overview](./system-overview.md)
- [Cloudflare Topology](./cloudflare-topology.md)
- [Deployment Guide](../deployment/README.md)
- [← Diagrams Index](./README.md)
