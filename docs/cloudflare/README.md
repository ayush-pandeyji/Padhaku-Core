# Cloudflare Platform — Padhaku-Core

![Cloudflare](https://img.shields.io/badge/Platform-Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Workers](https://img.shields.io/badge/Compute-Workers-F38020?style=flat-square)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Hono](https://img.shields.io/badge/Framework-Hono-E36002?style=flat-square)

## Overview

Padhaku-Core is built **exclusively** on Cloudflare's edge computing platform. Every service — from API routing and AI agent execution to media storage and session management — runs on Cloudflare infrastructure. This architectural decision ensures global low-latency access, serverless scale-to-zero economics, and a unified operations model across all environments.

This document provides a strategic overview of how Cloudflare services are composed within Padhaku-Core and links to detailed documentation for each service.

---

## Why Cloudflare?

Cloudflare was selected as the exclusive infrastructure provider based on the following criteria:

| Criterion | Rationale |
|---|---|
| **Edge-native execution** | Workers execute at 300+ PoPs globally, ensuring sub-50ms latency for all learners regardless of region |
| **Unified platform** | Compute, storage, database, CDN, and AI gateway in a single control plane eliminates cross-cloud complexity |
| **Serverless economics** | Scale-to-zero with a generous free tier enables zero infrastructure cost during early growth stages |
| **Zero egress fees** | R2 object storage eliminates egress costs that would otherwise scale linearly with media delivery volume |
| **TypeScript-first DX** | Native TypeScript support in Workers aligns with Padhaku-Core's monorepo language choice |
| **Hono compatibility** | Hono framework is designed for the WinterCG runtime, making it a natural fit for Workers |
| **D1 serverless SQL** | SQLite-backed relational database without provisioning, enabling rapid schema iteration |
| **Built-in AI Gateway** | Native Gemini AI proxying and cost management without a third-party gateway service |

---

## Cloudflare Services in Use

| Service | Padhaku-Core Usage | Pricing Model |
|---|---|---|
| **Workers** | API routing, AI agent execution, background processing | Free 100k req/day; Paid $5/mo |
| **D1** | Primary relational database (users, courses, sessions, progress) | Free 10GB; Paid per usage |
| **R2** | PDFs, images, AI-generated content assets, media uploads | Free 10GB; Paid $0.015/GB |
| **KV** | Sessions, feature flags, cache, rate-limit counters | Free 1GB; Paid per operation |
| **Pages** | Padhaku Portal frontend, Padhaku Juniors frontend | Free unlimited sites |
| **Pages Functions** | SSR and edge API routes for Pages-hosted frontends | Bundled with Pages |
| **AI Gateway** | Gemini API proxying, observability, rate limiting, caching | Free tier available |
| **Workers Analytics Engine** | Custom event tracking, usage telemetry | Free tier available |
| **Queues** | Background job processing, AI agent task queuing | Free 1M ops/mo |

---

## Architecture Overview

```
                        ┌─────────────────────────────────┐
                        │       Cloudflare Edge Network    │
                        │          (300+ PoPs)             │
                        └──────────────┬──────────────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
     ┌────────▼──────┐      ┌──────────▼──────┐      ┌─────────▼──────┐
     │ Pages (Portal)│      │ Pages (Juniors) │      │  Workers (API) │
     │   + Functions │      │   + Functions   │      │  + AI Agents   │
     └───────────────┘      └─────────────────┘      └────────┬───────┘
                                                               │
                          ┌────────────────────────────────────┤
                          │                │                   │
                   ┌──────▼───┐    ┌───────▼──┐      ┌────────▼──┐
                   │    D1    │    │    KV    │      │    R2     │
                   │ (SQL DB) │    │ (Cache)  │      │ (Storage) │
                   └──────────┘    └──────────┘      └───────────┘
```

---

## Environment Strategy

Padhaku-Core operates across three environments, all managed via `wrangler.toml`:

| Environment | Purpose | Domain Pattern |
|---|---|---|
| `development` | Local dev via `wrangler dev` | `localhost:8787` |
| `staging` | Pre-production validation | `staging.api.padhaku.com` |
| `production` | Live platform | `api.padhaku.com` |

---

## Sub-Documentation

| Document | Description |
|---|---|
| [workers.md](./workers.md) | Workers architecture, naming conventions, CPU/memory limits |
| [d1.md](./d1.md) | D1 database, migrations, naming, backup strategy |
| [r2.md](./r2.md) | R2 object storage, bucket naming, presigned URLs |
| [kv.md](./kv.md) | KV namespace usage, TTL management, consistency model |
| [pages.md](./pages.md) | Pages hosting, build config, custom domains, SSR |
| [bindings.md](./bindings.md) | All binding types, naming conventions, TypeScript usage |
| [environment-management.md](./environment-management.md) | Dev/staging/prod environments, secrets, `.dev.vars` |
| [deployment-strategy.md](./deployment-strategy.md) | CI/CD pipeline, blue-green, rollback, checklist |
| [cost-optimization.md](./cost-optimization.md) | Free tier maximization, caching, cost monitoring |
| [platform-limits.md](./platform-limits.md) | Comprehensive limits table for all Cloudflare services |

---

## Related Documents

- [Architecture Overview](../architecture/README.md)
- [AI Agents Documentation](../agents/README.md)
- [API Reference](../api/README.md)
- [Infrastructure Runbook](../runbooks/infrastructure.md)

---

## References

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Cloudflare KV Docs](https://developers.cloudflare.com/kv/)
- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Hono Framework](https://hono.dev/)
