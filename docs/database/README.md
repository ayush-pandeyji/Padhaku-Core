# Database Blueprint

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare%20D1-orange)
![Engine](https://img.shields.io/badge/engine-SQLite%20at%20Edge-blue)
![Tenant Model](https://img.shields.io/badge/tenancy-multi--platform-purple)

## Overview

This directory contains the complete **Database Blueprint** for **Padhaku-Core** — the central AI platform powering the Padhaku education ecosystem. The database layer is built on **Cloudflare D1**, a serverless SQLite database running at the edge, co-located with Cloudflare Workers for zero-latency data access.

The blueprint covers entity design, relationship modeling, indexing strategy, migration workflows, audit logging, multi-platform data isolation, and future expansion planning. It is intentionally **conceptual** — focused on structure, intent, and operational guidance rather than implementation syntax.

---

## Technology Choice: Cloudflare D1

Padhaku-Core uses **Cloudflare D1** as its primary database for the following reasons:

| Criterion | D1 Advantage |
|---|---|
| **Latency** | Runs at the Cloudflare edge, co-located with Workers — sub-millisecond local reads |
| **Operational overhead** | Fully managed, serverless — no provisioning, patching, or connection pooling |
| **Consistency model** | Strong consistency for writes, eventual replication for reads via D1's global architecture |
| **Cost model** | Pay-per-query pricing with generous free tier — optimal for education SaaS at early scale |
| **SQLite compatibility** | Standard SQLite dialect — portable, well-understood, easy to test locally |
| **Ecosystem fit** | Native integration with Hono, Wrangler, and the Cloudflare Workers runtime |

> [!NOTE]
> D1 is built on SQLite. Certain PostgreSQL-specific features (e.g., `RETURNING` with CTEs, advanced window functions, native UUID types) are unavailable or behave differently. The schema and query patterns in this blueprint are designed to stay within D1's supported dialect.

---

## Database Environments

Padhaku-Core operates three isolated D1 database environments, each bound to its corresponding Worker environment:

| Environment | Purpose | Wrangler Binding | Data Policy |
|---|---|---|---|
| **Development** (`dev`) | Local and branch development | `DB_DEV` | Seeded with synthetic test data; disposable |
| **Staging** (`staging`) | Pre-production integration testing | `DB_STAGING` | Anonymized subset of production-like data |
| **Production** (`prod`) | Live platform serving real users | `DB_PROD` | Full data; governed by retention and privacy policies |

### Environment Promotion Flow

```
Developer Machine (local D1 via Wrangler)
        ↓ PR merge
Staging Environment (D1 staging database)
        ↓ Release approval
Production Environment (D1 production database)
```

Migrations must be applied and validated at each environment before promotion. See [Migration Strategy](./migration-strategy.md) for the full workflow.

---

## Platforms Served

The database supports the following Padhaku products, each identified by a `product_id` discriminator in shared tables:

| Product | Audience | Status |
|---|---|---|
| **Padhaku Portal** | College students (JEE/NEET aspirants, undergraduates) | Active |
| **Padhaku Juniors** | K-12 students (Class 1–12) | Active |
| **Competitive Exams** | UPSC, SSC, Banking aspirants | Planned |
| **Government Exams** | State-level and central government recruitment | Planned |
| **AI Tutor** | Personalized AI-driven tutoring across segments | Planned |
| **Placement Prep** | Final-year college students, job seekers | Planned |
| **Coding Platform** | Programming and DSA practice | Planned |

See [Multi-Platform Support](./multi-platform-support.md) for the full data isolation strategy.

---

## Document Index

| Document | Purpose |
|---|---|
| **[Entity Overview](./entity-overview.md)** | All major entity groups, their attributes, relationships, and data volume estimates |
| **[Relationship Map](./relationship-map.md)** | Entity relationships in plain English and as a Mermaid ER diagram |
| **[Indexing Strategy](./indexing-strategy.md)** | Primary key design, index patterns, full-text search, and D1 index limits |
| **[Migration Strategy](./migration-strategy.md)** | Migration naming, Wrangler commands, environment flow, rollback, and review checklist |
| **[Audit Strategy](./audit-strategy.md)** | What gets audited, log structure, retention policy, and D1/R2 storage split |
| **[Multi-Platform Support](./multi-platform-support.md)** | Database isolation strategies, shared vs. product-specific tables, data sovereignty |
| **[Future Expansion](./future-expansion.md)** | Vectorize, KV caching, analytics store, Hyperdrive migration path, and multi-region planning |

---

## Quick Reference: Core Principles

1. **Schema is additive.** Never remove or rename columns in a migration without a deprecation cycle. See [Migration Strategy § Breaking Change Policy](./migration-strategy.md#breaking-change-migrations).

2. **UUIDs everywhere.** All primary keys use UUID v4. See [Indexing Strategy § Primary Key Strategy](./indexing-strategy.md#primary-key-strategy).

3. **Audit everything that mutates.** Every write operation on content, users, and platform entities is logged. See [Audit Strategy](./audit-strategy.md).

4. **Product discriminator by default.** Shared tables carry a `product_id` column. Cross-product queries are an exception, not the norm. See [Multi-Platform Support](./multi-platform-support.md).

5. **Keep hot data hot.** Frequently read, rarely updated data (subjects, topics, syllabus) is cached in Cloudflare KV. See [Future Expansion § Cache-Aside with KV](./future-expansion.md#cache-aside-pattern-with-kv-for-hot-data).

---

## Related Documents

- [Architecture Overview](../architecture/README.md)
- [API Reference](../api/README.md)
- [Content Pipeline](../content-pipeline/README.md)
- [Security & Privacy Policy](../security/README.md)

---

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Wrangler CLI — D1 Commands](https://developers.cloudflare.com/workers/wrangler/commands/#d1)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Cloudflare Workers Runtime](https://developers.cloudflare.com/workers/)
