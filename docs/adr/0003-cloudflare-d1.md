# ADR-0003: Cloudflare D1 as the Edge Relational Database

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | database, sql, sqlite, edge, d1, cloudflare, storage |

---

## Context

Padhaku-Core requires a relational database to store structured data: user accounts, course metadata, quiz questions, progress records, AI-generated content, agent execution logs, and platform configuration. The platform is built entirely on Cloudflare Workers (see [ADR-0001](0001-cloudflare-workers.md)), which imposes a fundamental constraint: the database must be accessible from within the Workers runtime.

Traditional relational databases (PostgreSQL, MySQL, SQL Server) are hosted as persistent network services. Connecting to them from a Workers environment introduces TCP connection overhead (Workers do not support raw TCP sockets natively), connection pool management challenges, and latency penalties that eliminate the edge compute advantage. Cloud-managed serverless databases exist, but they operate over HTTP-based query protocols with variable latency.

Cloudflare introduced D1 — a serverless SQLite database hosted at the edge, accessible via a Workers binding (in-process, zero network hop) — as a first-class storage primitive for the Workers ecosystem.

---

## Problem Statement

The team needed a relational database that:

- **Works within the Cloudflare Workers runtime** without TCP socket connections or external HTTP round-trips
- **Supports SQL** — structured relational data with foreign keys, joins, and indexes
- **Has low read latency** — query results must be returned in single-digit milliseconds
- **Is cost-effective** — the database tier must support high query volumes without prohibitive costs
- **Supports schema migrations** — the team needs a reliable migration workflow as the schema evolves
- **Requires no operational overhead** — no instance management, no connection pools, no patching

---

## Decision

**We will use Cloudflare D1 as the primary relational database for all Padhaku-Core services.**

Cloudflare D1 is a serverless SQLite database built on top of the Cloudflare network. It is accessible from Workers via a native binding — no TCP connection, no HTTP round-trip, no connection pool. D1 exposes a fully compliant SQLite SQL dialect with support for prepared statements, transactions, batch queries, and the full SQLite function set.

D1 databases are defined in `wrangler.toml` and accessed via `c.env.DB` in Hono route handlers. The Worker runs the query using the D1 binding, which executes SQL against the closest D1 replica.

Schema migrations are managed using Drizzle ORM's `drizzle-kit` tooling, which generates SQL migration files committed to the repository and applied via `wrangler d1 migrations apply`.

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **PlanetScale (MySQL-compatible)** | Serverless, branching workflow, strong ecosystem | HTTP-based queries (latency), not Workers-binding native, egress costs, free tier discontinued |
| **Turso (libSQL / SQLite)** | SQLite-compatible, edge replication, HTTP API | Not a native Workers binding — requires HTTP fetch; separate replication configuration; less integrated with Cloudflare stack |
| **Neon (PostgreSQL)** | Serverless Postgres, branching, full Postgres ecosystem | HTTP driver for Workers adds latency; not a native binding; Postgres dialect differs from SQLite |
| **Supabase (PostgreSQL)** | Full-featured, open source, auth + storage included | Self-hosted complexity or platform cost; Postgres over HTTP driver needed for Workers; vendor lock-in to Supabase platform |
| **Upstash Redis** | Low latency, Workers-compatible HTTP API | Key-value only — not suitable for relational data; limited query capability; additional service to manage |
| **Cloudflare Durable Objects (with storage)** | Workers-native, strongly consistent, stateful | Not a relational database; no SQL; requires per-object sharding design; higher complexity for general-purpose data |

---

## Consequences

### Positive

- **Zero-latency binding** — D1 is accessed via a Workers binding; there is no network hop between the Worker and the database
- **SQLite compatibility** — the full SQLite SQL dialect is available; all standard SQL patterns (JOINs, subqueries, CTEs, window functions, full-text search) work as expected
- **No operational overhead** — D1 is fully managed by Cloudflare; no instances to provision, no connection limits, no patching
- **Wrangler integration** — `wrangler d1 create`, `wrangler d1 execute`, and `wrangler d1 migrations apply` provide a complete CLI workflow
- **Local development** — `wrangler dev` runs a local D1 instance using SQLite in-process, enabling offline development without cloud connectivity
- **Free tier** — D1 free tier includes 5GB storage and 25M row reads/day, sufficient for development and early production
- **Drizzle ORM** — Drizzle's SQLite adapter provides type-safe query building and schema migration tooling fully compatible with D1

### Negative

- **SQLite limitations** — SQLite does not support `FULL OUTER JOIN`, has limited `ALTER TABLE` support, and lacks stored procedures and triggers compared to PostgreSQL
- **Eventual consistency for reads** — D1 uses a primary write node with read replicas; reads may lag writes by a small margin in high-write scenarios
- **No connection pooling** — D1 binding is per-request; there is no persistent connection, which means no prepared statement caching across requests (though D1 handles this internally)
- **No stored procedures** — complex business logic cannot be offloaded to the database; it must live in the Worker

### Risks

- **D1 platform maturity** — D1 was GA'd in 2024; it is younger than PostgreSQL alternatives and may have undiscovered edge cases at very high scale
- **SQLite migration path** — if the platform outgrows D1's capabilities (e.g., requires complex PostgreSQL features), migration to a Postgres-based database requires schema changes and driver replacement
- **Regional write latency** — write operations route to the primary region; users far from the primary may experience slightly higher write latency

---

## Future Impact

- **All structured data** — user profiles, courses, questions, quizzes, AI content metadata, agent execution records — will be stored in D1
- **Schema management** — Drizzle ORM will own schema definitions and migration files; `drizzle-kit generate` and `wrangler d1 migrations apply` form the migration workflow
- **Global read replication** — Cloudflare's D1 global replication (when fully GA'd) will be adopted to serve read-heavy workloads (course browsing, question retrieval) from the nearest edge location
- **D1 will not replace R2 or KV** — binary objects (PDFs, images) go to R2 (ADR-0004); ephemeral, frequently-read data (sessions, feature flags) goes to KV (ADR-0005); D1 handles structured relational data

---

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [D1 Wrangler CLI Reference](https://developers.cloudflare.com/d1/reference/wrangler-commands/)
- [D1 Local Development Guide](https://developers.cloudflare.com/d1/get-started/#develop-locally-with-wrangler)
- [Drizzle ORM — D1 Integration](https://orm.drizzle.team/docs/get-started-sqlite#cloudflare-d1)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [D1 Pricing](https://developers.cloudflare.com/d1/platform/pricing/)

---

*Related ADRs: [ADR-0001 — Cloudflare Workers](0001-cloudflare-workers.md) · [ADR-0004 — Cloudflare R2](0004-cloudflare-r2.md) · [ADR-0005 — Cloudflare KV](0005-cloudflare-kv.md)*
*[← Back to ADR Index](README.md)*
