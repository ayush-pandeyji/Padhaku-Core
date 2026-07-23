# Indexing Strategy

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-performance-orange)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1-blue)

## Overview

This document defines the indexing philosophy and strategy for Padhaku-Core's Cloudflare D1 databases. Indexes are the single greatest lever for query performance — but in a serverless, edge-first architecture like D1, over-indexing is as harmful as under-indexing. This document covers primary key design, index patterns driven by real query workloads, composite indexes, full-text search, D1-specific limits, and indexing anti-patterns to avoid.

No SQL is included in this document. Indexing is described conceptually — the rationale, the columns, and the patterns — while implementation is handled in migration files.

---

## Table of Contents

1. [Primary Key Strategy](#1-primary-key-strategy)
2. [Index Design Principles](#2-index-design-principles)
3. [Query Patterns That Require Indexes](#3-query-patterns-that-require-indexes)
4. [Composite Index Patterns](#4-composite-index-patterns)
5. [Full-Text Search Strategy](#5-full-text-search-strategy)
6. [D1 Index Limits and Constraints](#6-d1-index-limits-and-constraints)
7. [Over-Indexing Warning](#7-over-indexing-warning)

---

## 1. Primary Key Strategy

### Decision: UUID v4 for All Primary Keys

All tables in Padhaku-Core use **UUID v4** (128-bit random identifier, formatted as a hyphenated hex string) as their primary key. Auto-incrementing integers are explicitly avoided for the reasons below.

### Rationale

| Consideration | UUID v4 | Auto-Increment Integer |
|---|---|---|
| **Predictability** | Non-sequential — IDs cannot be guessed or enumerated | Sequential — exposes row counts and creation order publicly |
| **Security** | Safe to expose in URLs and API responses | Leaks business metrics (e.g., order #10247 implies ~10K orders) |
| **Distributed generation** | Generated at the application or Worker layer without a database round-trip | Requires the database to assign the ID on insert |
| **Merge safety** | No collision risk when combining data from multiple environments or importing external data | Collision risk when merging databases or restoring backups |
| **Cloudflare Workers compatibility** | `crypto.randomUUID()` is natively available in the Workers runtime | No native equivalent — requires a DB call |

### UUID Generation in Workers

Cloudflare Workers expose `crypto.randomUUID()` as a global, which returns a standards-compliant UUID v4 string. IDs are generated in the application layer (Hono route handlers or service classes) **before** the database insert, enabling the caller to immediately reference the new record's ID without a round-trip.

### UUID Storage Format

UUIDs are stored as **TEXT** columns in D1 (SQLite). D1 does not have a native UUID type. Storing as TEXT (36 characters with hyphens) is preferred over BLOB for human readability in debugging, direct D1 console queries, and log inspection.

> [!NOTE]
> Storing UUIDs as TEXT adds ~20 bytes per row compared to a BLOB encoding, but this overhead is negligible at Padhaku-Core's scale relative to the operational and security benefits. This decision should be revisited if table sizes exceed 100M rows.

### `created_at` and `updated_at` on Every Table

Every table carries `created_at` (timestamp of row insertion) and `updated_at` (timestamp of last modification). Both are stored as ISO 8601 UTC strings. These columns support:

- Time-based range queries and reporting
- Cursor-based pagination (avoiding offset-based pagination at scale)
- Identifying stale or orphaned records

---

## 2. Index Design Principles

Before defining specific indexes, the following principles govern all indexing decisions in Padhaku-Core:

### Principle 1: Index for Reads, Not for Writes

Indexes accelerate `SELECT` queries but add overhead to `INSERT`, `UPDATE`, and `DELETE` operations. D1 (SQLite) updates every applicable index on every write. High-write tables (e.g., `quiz_responses`, `audit_log`, `content_jobs`) are indexed minimally — only for the most critical query patterns.

### Principle 2: Index Selectivity Matters

An index on a column with high cardinality (many unique values, e.g., `user_id`, `entity_id`) is highly effective. An index on a low-cardinality column (few unique values, e.g., a boolean `is_active` with only two values) is often counterproductive — D1's query planner may ignore it entirely. Always prefer high-cardinality indexes.

### Principle 3: Measure Before Adding

No index should be added speculatively. Every index in Padhaku-Core must be justified by a documented query pattern. During development, D1's `EXPLAIN QUERY PLAN` output should be used to validate that the index is being utilized by the query planner.

### Principle 4: Composite Indexes Are Ordered

In a composite index (covering multiple columns), the **order of columns matters**. The index is only usable if queries filter on the **leftmost prefix** of the index. Design composite indexes to match the most common filter ordering in application queries.

---

## 3. Query Patterns That Require Indexes

The following sections document the key query patterns in Padhaku-Core and the index strategy for each.

### 3.1 User Identity and Lookup

**Pattern:** Retrieve a user by email address for authentication.

- **Table:** `users`
- **Filter column:** `email`
- **Index type:** Unique index
- **Justification:** Authentication is the most frequent query in the system. A table scan on `users` for email matching is unacceptable even at thousands of rows.

**Pattern:** Retrieve a user by phone number for OTP login.

- **Table:** `users`
- **Filter column:** `phone`
- **Index type:** Unique index (if phone is unique) or regular index (if nullable/non-unique)

### 3.2 Content by Subject and Topic

**Pattern:** List all approved questions for a given topic, ordered by difficulty.

- **Table:** `questions`
- **Filter columns:** `topic_id`, `status` (approved), `difficulty`
- **Index type:** Composite index on `(topic_id, status, difficulty)`
- **Justification:** This is the primary content serving query — triggered for every student study session and quiz generation.

**Pattern:** List all notes for a given subject.

- **Table:** `notes`
- **Filter columns:** `subject_id`, `status` (published)
- **Index type:** Composite index on `(subject_id, status)`

### 3.3 Pipeline Status Queries

**Pattern:** Fetch all content jobs in `pending` status, ordered by creation time (FIFO processing).

- **Table:** `content_jobs`
- **Filter columns:** `status`, `created_at`
- **Index type:** Composite index on `(status, created_at)`
- **Justification:** The content pipeline Worker polls or is triggered to process pending jobs; this query runs frequently.

**Pattern:** Fetch all review queue entries assigned to a specific reviewer, in priority order.

- **Table:** `review_queue`
- **Filter columns:** `assigned_reviewer_id`, `status`, `priority`
- **Index type:** Composite index on `(assigned_reviewer_id, status, priority)`

### 3.4 Assessment Lookups

**Pattern:** Retrieve all quiz attempts by a specific student for a specific quiz.

- **Table:** `quiz_attempts`
- **Filter columns:** `student_id`, `quiz_id`
- **Index type:** Composite index on `(student_id, quiz_id)`

**Pattern:** Fetch all quiz responses for a given attempt.

- **Table:** `quiz_responses`
- **Filter column:** `attempt_id`
- **Index type:** Regular index on `attempt_id`
- **Note:** This table is extremely high-volume. Only this minimal index is carried; no additional indexes.

**Pattern:** Look up a student's progress for a specific topic.

- **Table:** `progress_tracking`
- **Filter columns:** `student_id`, `topic_id`
- **Index type:** Unique composite index on `(student_id, topic_id)` — only one progress record per student-topic pair.

### 3.5 Notification Delivery

**Pattern:** Retrieve all unread notifications for a user.

- **Table:** `notifications`
- **Filter columns:** `user_id`, `is_read`, `created_at`
- **Index type:** Composite index on `(user_id, is_read, created_at)`

### 3.6 Audit Log Queries

**Pattern:** Retrieve all audit entries for a specific entity (e.g., all changes to question `abc-123`).

- **Table:** `audit_log`
- **Filter columns:** `entity_type`, `entity_id`
- **Index type:** Composite index on `(entity_type, entity_id)`
- **Note:** Audit log is append-only and very high volume. Only this index is carried. Broader audit queries (by actor, by time range) are served from R2-archived data, not D1.

---

## 4. Composite Index Patterns

Composite indexes in Padhaku-Core follow a consistent column ordering pattern:

### Pattern: `(entity_id, status, created_at)`

Used on pipeline-style tables (`content_jobs`, `review_queue`) where queries commonly filter by entity reference and status, then sort by time. The leftmost column (entity_id) provides the most selective filter.

### Pattern: `(status, created_at)`

Used when querying across all entities of a given status, ordered for FIFO or time-based processing. Common in background Worker polling patterns. `status` is placed first because the query always filters on status; `created_at` drives ordering within the result set.

### Pattern: `(user_id, product_id)` or `(student_id, quiz_id)`

Used on junction-style tables where the combination of two foreign keys is the natural query predicate. These indexes are often unique composites when the junction table enforces a one-active-record constraint.

### Pattern: `(subject_id, status)` or `(topic_id, status, difficulty)`

Used on content tables where the taxonomy reference and publication status together define the serving query. The taxonomy column (subject or topic) is placed first as it is most selective.

---

## 5. Full-Text Search Strategy

### D1's Built-in FTS Capability

D1 (SQLite) supports **Full-Text Search 5 (FTS5)**, a SQLite virtual table extension that enables full-text indexing and ranked search over text columns. FTS5 is suitable for:

- Searching question bodies for specific keywords during content management.
- Searching notes by title or content in a teacher dashboard.
- Finding study materials by name.

### Limitations of D1 FTS5

| Limitation | Impact |
|---|---|
| **No multilingual stemming out of the box** | Hindi and Hinglish content requires a custom tokenizer, which D1 does not support. |
| **No semantic search** | FTS5 is lexical (keyword-based) only — it cannot find conceptually similar content. |
| **Not exposed via D1 HTTP API** | FTS5 virtual tables may have compatibility constraints with D1's REST query surface. |
| **Scalability** | FTS5 performance degrades on very large corpora (millions of rows) without careful tuning. |

### Recommended Strategy: External Search Agent

For production-grade search across the Padhaku-Core content corpus, the recommended strategy is to delegate to an **external search service** via the Search Agent (part of the Hermes agent system):

1. **Indexing:** When content is approved and published, the content pipeline emits a job to update the external search index (e.g., Cloudflare Vectorize for semantic search, or a third-party engine for full-text).
2. **Querying:** Search API requests from the frontend are routed through a Cloudflare Worker that calls the Search Agent, which queries the external index and returns ranked results with D1 record IDs.
3. **Hydration:** The Worker then fetches full record details from D1 using the returned IDs, combining fast index lookup with structured data retrieval.

This hybrid approach keeps D1 as the **source of truth** while offloading search complexity to a purpose-built system.

### When to Use D1 FTS5

Use D1 FTS5 only for internal admin tooling where:
- The dataset is bounded (e.g., searching within a teacher's own question library, not the full corpus).
- Exact-match or prefix-match keyword search is sufficient.
- Multilingual and semantic requirements are not present.

---

## 6. D1 Index Limits and Constraints

As of the current Cloudflare D1 documentation, the following constraints apply:

| Constraint | Limit / Behavior |
|---|---|
| **Maximum indexes per table** | No hard documented cap; SQLite supports many, but D1 enforces database size limits. Practical limit: keep under 10–12 indexes per table. |
| **Maximum index columns (composite)** | SQLite supports up to 64 columns per index; practical limit for D1 composites is 3–5 columns. |
| **Index on expression** | SQLite expression indexes are supported in SQLite core but may not be fully supported in D1's current API surface — verify per Wrangler version. |
| **Partial indexes** | SQLite supports partial indexes (with a `WHERE` clause). D1 compatibility should be verified at migration time. |
| **Database size limit** | D1 databases have a maximum size limit per Cloudflare plan tier. As of 2025, the Workers Paid plan allows up to 10 GB per database. Large index structures count toward this limit. |
| **Row count limits** | No explicit row count limit; database size limit is the binding constraint. |

> [!IMPORTANT]
> D1 capabilities evolve rapidly. Always verify current limits against the [official Cloudflare D1 limits documentation](https://developers.cloudflare.com/d1/platform/limits/) before finalizing migration files.

---

## 7. Over-Indexing Warning

Over-indexing is a common pitfall in relational database design that is especially harmful in D1's serverless, edge environment.

### Costs of Excessive Indexes

1. **Write amplification.** Every `INSERT`, `UPDATE`, or `DELETE` must update all applicable indexes. Tables with 10+ indexes take proportionally longer to write to. High-write tables like `quiz_responses` and `audit_log` are particularly vulnerable.

2. **Storage overhead.** Each index occupies storage space. D1 databases have a size cap; index bloat reduces the available space for actual data.

3. **Query planner confusion.** SQLite's query planner may make suboptimal choices when too many indexes are available for a given query, occasionally choosing a less efficient index.

4. **Migration cost.** Adding indexes to large existing tables in D1 requires a full table scan at migration time, which can cause migration timeouts on tables with millions of rows.

### Anti-Patterns to Avoid

| Anti-Pattern | Better Approach |
|---|---|
| Indexing every foreign key column by default | Only index foreign keys that appear in `WHERE` clauses of frequent queries |
| Adding an index for a query pattern that runs once a day | Tolerate a full scan for low-frequency administrative queries |
| Separate indexes on columns that always appear together in filters | Use a single composite index instead |
| Indexing low-cardinality booleans (e.g., `is_active`, `is_deleted`) alone | Combine with a higher-cardinality column in a composite index |
| Adding indexes "just in case" during initial schema design | Add indexes only when query patterns are known and measured |

### Review Gate

All index additions — whether in initial schema migrations or subsequent migration files — must be reviewed against the query pattern they support and documented in the migration file's header comment. Reviewers should reject index additions that lack a documented justification.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Database Domain Architecture](./domains.md)
- [Entity Overview](./entity-overview.md)
- [Primary Key Strategy](./key-strategy.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Migration Strategy](./migration-strategy.md)
- [Future Expansion — Vectorize](./future-expansion.md#cloudflare-vectorize-for-semantic-search-and-duplicate-detection)

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [D1 Platform Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [SQLite FTS5 Documentation](https://www.sqlite.org/fts5.html)
- [SQLite Query Optimizer Overview](https://www.sqlite.org/optoverview.html)

