# Database Blueprint — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare%20D1-orange)
![Engine](https://img.shields.io/badge/engine-SQLite%20at%20Edge-blue)
![Tenant Model](https://img.shields.io/badge/tenancy-multi--platform-purple)

## Overview

This directory contains the complete enterprise **Database Blueprint** for **Padhaku-Core** — the central AI-powered data platform powering the Padhaku Education Ecosystem. The database layer is built on **Cloudflare D1**, a serverless SQLite database running at the edge, co-located with Cloudflare Workers for sub-millisecond data access.

The blueprint covers domain-driven architecture, entity design, key strategies, naming standards, relationship modeling, indexing guidelines, migration workflows, audit logging, multi-platform tenant isolation, Cloudflare D1 best practices, and future expansion pathways.

---

## Technology Choice: Cloudflare D1

Padhaku-Core uses **Cloudflare D1** as its primary database for the following reasons:

| Criterion | D1 Advantage |
|---|---|
| **Latency** | Runs at the Cloudflare edge, co-located with Workers — sub-millisecond local reads |
| **Operational overhead** | Fully managed, serverless — no provisioning, patching, or connection pooling |
| **Consistency model** | Strong consistency for writes, eventual replication for reads via D1's global architecture |
| **Cost model** | Pay-per-query pricing with generous free tier — optimal for education SaaS at scale |
| **SQLite compatibility** | Standard SQLite dialect — portable, well-understood, easy to test locally |
| **Ecosystem fit** | Native integration with Hono, Wrangler, and the Cloudflare Workers runtime |

> [!NOTE]
> D1 is built on SQLite. Certain PostgreSQL-specific features (e.g., native array types, stored procedures, interactive multi-tick transactions) are unavailable. The schema and query patterns in this blueprint are designed to stay within D1's supported dialect and batching paradigms.

---

## Database Navigation Index

The database documentation is organized into 11 logical architectural sections:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DATABASE ARCHITECTURE DOCUMENT INDEX                     │
├─────────────────┬───────────────────────────────┬───────────────────────────┤
│ Section         │ Document                      │ Purpose & Core Focus      │
├─────────────────┼───────────────────────────────┼───────────────────────────┤
│ Architecture    │ [README.md](./README.md)      │ Central Database Blueprint│
│                 │ [multi-platform-support.md](./multi-platform-support.md) │ Multi-tenant platform data isolation │
│ Domains         │ [domains.md](./domains.md)    │ 12 Domain-Driven Bounded Contexts │
│ Relationships   │ [relationship-map.md](./relationship-map.md) │ Entity relationships & Mermaid ERD │
│ Entities        │ [entity-overview.md](./entity-overview.md)   │ All entity attributes & volumes   │
│ Naming          │ [naming-conventions.md](./naming-conventions.md) │ Database naming standards & rules │
│ Keys            │ [key-strategy.md](./key-strategy.md)         │ Primary key philosophy (UUID v4/v7/ULID) │
│ Indexes         │ [indexing-strategy.md](./indexing-strategy.md) │ Performance index patterns & FTS5 │
│ Security & Audit│ [audit-strategy.md](./audit-strategy.md)     │ Audit logging & hot/cold tiering  │
│ Cloudflare & Ops│ [cloudflare-d1-guidelines.md](./cloudflare-d1-guidelines.md) │ D1 engine guidelines & batching │
│                 │ [migration-strategy.md](./migration-strategy.md)   │ Wrangler migrations & additive DDL│
│ Future Expansion│ [future-expansion.md](./future-expansion.md) │ Vectorize, KV cache & Hyperdrive  │
│ Quality Audit   │ [consistency-report.md](./consistency-report.md) │ Architecture verification report  │
└─────────────────┴───────────────────────────────┴───────────────────────────┘
```

### Detailed Document Directory

#### 1. Architecture
- **[Database Blueprint](./README.md)**: Overview, technology choice, environment configuration, and quick reference principles.
- **[Multi-Platform Support](./multi-platform-support.md)**: Product discriminator strategy (`product_id`), tenant data isolation, shared vs. platform-specific tables, and progressive isolation pathways.

#### 2. Domains
- **[Database Domain Architecture](./domains.md)**: Complete domain-driven architecture covering 12 bounded contexts (Identity, Academics, Content, Assessment, AI, Review System, Notifications, Storage, Analytics, Administration, Gamification, Future Products).

#### 3. Relationships
- **[Relationship Map](./relationship-map.md)**: Structural entity relationships explained in plain English, cross-domain relationship matrices, and visual Mermaid ER diagrams.
- **[Entity Relationship Matrix](./entity-relationship-matrix.md)**: Cardinality specification, parent-child ownership, CASCADE rules, and SQLite CHECK constraints.

#### 4. Entities & Specifications
- **[Entity Overview](./entity-overview.md)**: Attribute specifications, key attributes, relationships, and expected record count data volume estimates.
- **[Master Entity Specifications Directory](./entities/README.md)**: Complete implementation-ready entity specification specifications for all 47 platform entities across 10 domains.


#### 5. Naming
- **[Database Naming Conventions](./naming-conventions.md)**: Standardized naming rules for tables, columns, primary keys, foreign keys, indexes, constraints, timestamps, booleans, enums, soft deletes, and JSON structures with concrete examples.

#### 6. Keys
- **[Primary Key Strategy](./key-strategy.md)**: Primary key philosophy, comparative analysis (UUID v4 vs UUID v7 vs ULID vs Auto-Increment), composite keys, and entity-by-entity key assignment rationales.

#### 7. Indexes & Physical Strategy
- **[Indexing Strategy](./indexing-strategy.md)**: Index design principles, query workload patterns, composite index rules, FTS5 full-text search strategies, D1 limits, and over-indexing warnings.
- **[Per-Entity Index Strategy](./index-strategy.md)**: Per-entity primary, unique, composite, and search index inventory, B-Tree UUID v7 optimization, and write amplification controls.
- **[Physical Database Design](./physical-design.md)**: Foreign key philosophy, cascade delete/restrict rules, physical storage layout, SQLite page packing, and D1 storage budgets.

#### 8. Query Optimization & SLA Guidelines
- **[Query Optimization Guidelines](./query-guidelines.md)**: Read-heavy/write-heavy optimization, mandatory cursor pagination, N+1 query elimination, leaderboard pre-aggregation, and query SLA targets.

#### 9. Transactions & Concurrency
- **[Transaction Strategy & Concurrency](./transaction-strategy.md)**: Atomic statement batching via `env.DB.batch([...])`, explicit workflow transaction specifications (Quiz Submit, Assignment Submit, AI Review), rollback rules, and concurrency retries.

#### 10. Performance, Soft Delete & Archiving
- **[Performance Architecture & Archiving](./performance.md)**: Soft delete strategy (`deleted_at`), restore workflows, automated purge policies, and cold-tier archiving of old attempts/logs to Cloudflare R2.

#### 11. Security & Audit
- **[Audit Strategy](./audit-strategy.md)**: System audit objectives, logged operations, audit event schema, security privacy rules, and hot (D1) / cold (R2) log tiering.

#### 12. Backup, Migration & Operations
- **[Backup & Disaster Recovery Strategy](./backup-strategy.md)**: Cloudflare D1 automated snapshots, daily R2 SQL exports, disaster recovery, RPO/RTO objectives, and restore validation.
- **[Database Migration Policy](./migration-policy.md)**: Wrangler CLI migration workflows, additive-only DDL policy, environment promotion pipelines (`dev` -> `staging` -> `prod`), and version control integration.
- **[Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)**: SQLite strengths and limitations, D1 limits, connection handling, performance optimization, and cost tuning.
- **[Migration Strategy](./migration-strategy.md)**: Legacy migration overview and Wrangler command references.

#### 13. Future Expansion
- **[Future Expansion](./future-expansion.md)**: Architectural growth roadmap, Cloudflare Vectorize integration, cache-aside with Cloudflare KV, global read replication, and Cloudflare Hyperdrive / Postgres migration path.

#### 14. Quality Audits & Verification Reports
- **[Consistency Audit Report](./consistency-report.md)**: Verification report auditing cross-document term consistency, link integrity, and architectural alignment.
- **[Physical Design & Performance Review](./physical-design-review.md)**: Final physical design verification report certifying D1 compatibility and production scale readiness.


---

## Database Environments

Padhaku-Core operates three isolated D1 database environments, bound to their corresponding Cloudflare Worker environments:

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

Migrations are applied and validated at each environment before promotion. See [Migration Strategy](./migration-strategy.md) for details.

---

## Platforms Served

The database supports all Padhaku Education Ecosystem product verticals, scoped via a `product_id` discriminator in shared tables:

| Product | Target Audience | Status |
|---|---|---|
| **Padhaku Portal** | College students (JEE/NEET aspirants, undergraduates) | Active |
| **Padhaku Juniors** | K-12 students (Class 1–12) | Active |
| **Competitive Exams** | UPSC, SSC, Banking aspirants | Planned |
| **Government Exams** | State-level and central government recruitment | Planned |
| **AI Tutor** | Personalized AI-driven tutoring across segments | Planned |
| **Placement Prep** | Final-year college students, job seekers | Planned |
| **Coding Platform** | Programming and DSA practice | Planned |

---

## Quick Reference: Core Principles

1. **Schema is additive.** Never remove or rename columns in a migration without a deprecation cycle. See [Migration Strategy § High-Availability Migrations](./migration-strategy.md#high-availability-zero-downtime-migrations).

2. **UUID Strategy by Intent.** Use UUID v4 for public/identity models; use time-ordered UUID v7 for high-write event tables (`quiz_attempts`, `audit_log`, `content_jobs`). See [Primary Key Strategy](./key-strategy.md).

3. **Strict Naming Conventions.** All database identifiers use lowercase `snake_case`. Table names are plural. Foreign keys use `<entity>_id`. See [Database Naming Conventions](./naming-conventions.md).

4. **Domain Boundaries Enforced.** Group entities logically into 12 distinct domains to preserve bounded contexts. See [Database Domain Architecture](./domains.md).

5. **Batch Mutations at the Edge.** Execute atomic multi-statement mutations via `env.DB.batch([...])`. See [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md).

6. **Audit Everything That Mutates.** Every write operation on content, users, and platform entities is logged. Hot logs live 90 days in D1; cold logs archive to R2. See [Audit Strategy](./audit-strategy.md).

7. **Keep Hot Data Hot.** Cache slow-changing reference data (subjects, topics, syllabus, feature flags) in Cloudflare KV. See [Future Expansion](./future-expansion.md).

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
