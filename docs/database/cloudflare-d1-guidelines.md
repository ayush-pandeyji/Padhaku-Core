# Cloudflare D1 & SQLite Architecture Guidelines — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-database%20engine-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the definitive operational and architectural guidelines for running **Cloudflare D1** (serverless SQLite at the edge) in **Padhaku-Core**. It details SQLite engine capabilities, edge platform constraints, transaction batching patterns, foreign key enforcement, indexing limits, storage lifecycle management, migration workflows, connection statelessness, performance tuning, and future scaling pathways (including Cloudflare Hyperdrive and Postgres migration).

---

## Purpose

The purpose of this document is to:
1. Provide deep technical guidance on utilizing Cloudflare D1 effectively within Hono / Workers application routes.
2. Outline explicit strategies to overcome SQLite and D1 platform limitations.
3. Establish robust patterns for edge transactions, foreign key enforcement, and large table storage tiering.
4. Guide operational disaster recovery, backup, and automated deployment workflows.
5. Maximize edge query performance while minimizing D1 read/write cost metrics.

---

## Scope

This document governs all database access patterns, Wrangler D1 configurations, Hono API database middleware, background worker job execution, and database scaling plans in the Padhaku Education Ecosystem.

---

## Architecture Notes

### SQLite & Cloudflare D1 Engine Paradigm

```
 ┌────────────────────────────────────────────────────────────────────────┐
 │                      CLOUDFLARE D1 ARCHITECTURE                        │
 ├────────────────────────────────────────────────────────────────────────┤
 │                                                                        │
 │  Cloudflare Worker (Edge API / Hono)                                   │
 │   │                                                                    │
 │   ├─► D1 HTTP / V8 Binding (Stateless Batch Protocol)                 │
 │   │    │                                                               │
 │   │    ▼                                                               │
 │   ├─► Edge Primary SQLite Instance (Strong Write Consistency)          │
 │   │    │                                                               │
 │   │    ▼                                                               │
 │   └─► Read Replicas / Edge Cache (Read-Heavy Co-located Execution)    │
 │                                                                        │
 └────────────────────────────────────────────────────────────────────────┘
```

#### 1. SQLite Strengths at the Edge
- **Zero Network Latency**: SQLite code executes co-located with Cloudflare Worker V8 isolates, enabling sub-millisecond local reads.
- **Serverless Simplicity**: Zero database server management, zero connection pooling overhead, and zero idle infrastructure cost.
- **Single-File Portability**: Standard SQL dialect makes local development identical to remote staging via Wrangler CLI.
- **Strong Write Consistency**: ACID compliant transactions for single-instance primary writes.

#### 2. SQLite Core Limitations
- **Concurrency Bottlenecks**: Single-writer model (only one write transaction can execute at a time per SQLite database file).
- **Limited Alter Table DDL**: SQLite does not support `ALTER COLUMN`, `DROP COLUMN` (in older core versions without table recreate), or complex multi-statement transactional schema migrations.
- **No Native Arrays or Vector Types**: Lacks PostgreSQL-style `TEXT[]` array types or native `vector` distance math.
- **No Stored Procedures**: Business logic must reside entirely in the Cloudflare Worker application layer (Hono).

#### 3. Cloudflare D1 Platform Constraints
- **Database Size Limit**: 10 GB maximum per D1 database instance on Workers Paid plan.
- **Statement Execution Timeout**: SQL query execution bounded by Worker request execution limits (e.g., 30s max CPU time).
- **HTTP/V8 Binding Batching**: Multi-statement transactions are submitted using `env.DB.batch([...])` arrays over the V8 binding RPC layer.
- **Foreign Key PRAGMA State**: `PRAGMA foreign_keys = ON;` must be explicitly ensured per session/connection binding if strict CASCADE enforcement is required.

---

## Technical Strategies & Guidelines

---

### 1. Transaction Strategy (`db.batch()`)

Because Cloudflare D1 runs over a stateless Worker binding, traditional interactive multi-query transactions (e.g. `BEGIN TRANSACTION`, followed by conditional application logic, then `COMMIT`) cannot hold interactive locks across multiple worker execution steps.

#### Recommended Pattern: Statement Batching
Group dependent SQL statements into an atomic batch payload executed in a single RPC round-trip using `env.DB.batch()`:

```typescript
// Atomic transaction batch in Hono Worker
import { Context } from 'hono';

export async function submitQuizAttempt(c: Context) {
  const { studentId, quizId, responses } = await c.req.json();
  const attemptId = crypto.randomUUID();

  // Prepare batch statements
  const stmts = [
    // Statement 1: Insert Quiz Attempt
    c.env.DB.prepare(
      `INSERT INTO quiz_attempts (id, student_id, quiz_id, status, created_at)
       VALUES (?, ?, ?, 'submitted', datetime('now'))`
    ).bind(attemptId, studentId, quizId),

    // Statement 2..N: Insert Quiz Responses
    ...responses.map((r: any) =>
      c.env.DB.prepare(
        `INSERT INTO quiz_responses (id, attempt_id, question_id, selected_option, is_correct)
         VALUES (?, ?, ?, ?, ?)`
      ).bind(crypto.randomUUID(), attemptId, r.questionId, r.selectedOption, r.isCorrect)
    ),

    // Statement N+1: Upsert Student Progress Materialized View
    c.env.DB.prepare(
      `INSERT INTO progress_tracking (id, student_id, topic_id, questions_attempted, updated_at)
       VALUES (?, ?, ?, 1, datetime('now'))
       ON CONFLICT(student_id, topic_id) DO UPDATE SET
       questions_attempted = questions_attempted + 1,
       updated_at = datetime('now')`
    ).bind(crypto.randomUUID(), studentId, responses[0].topicId)
  ];

  // Execute all statements atomically
  const results = await c.env.DB.batch(stmts);
  return c.json({ success: true, attemptId, resultsCount: results.length });
}
```

---

### 2. Foreign Key Strategy

- **Pragma Enforcement**: D1 automatically enables foreign key checking, but application code should verify referential integrity rules.
- **Deletion Rules**:
  - Use `ON DELETE RESTRICT` for reference data (`subjects`, `topics`, `users`).
  - Use `ON DELETE CASCADE` for parent-child composite entities (`quiz_attempts` -> `quiz_responses`, `assignments` -> `assignment_questions`).
  - Avoid implicit orphans by explicitly configuring foreign keys in migration files.

---

### 3. Large Table & Storage Tiering Strategy

D1 databases have a 10 GB limit per instance. High-volume write tables (`audit_log`, `notifications`, `content_jobs`, `quiz_responses`) must use a **Hot/Cold Tiering Architecture**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        STORAGE TIERING ARCHITECTURE                    │
├──────────────────┬──────────────────┬──────────────────┬───────────────┤
│ Tier             │ Storage Engine   │ Time Horizon     │ Data State    │
├──────────────────┼──────────────────┼──────────────────┼───────────────┤
│ Hot Tier         │ Cloudflare D1    │ 0 – 90 Days      │ Operational   │
│ Cold Tier        │ Cloudflare R2    │ 91 – 365 Days    │ JSONL Archive │
│ Permanent Archive│ R2 / Cold Storage│ > 365 Days       │ Immutable     │
└──────────────────┴──────────────────┴──────────────────┴───────────────┘
```

#### Offloading Workflow
1. A Cloudflare Scheduled Cron Worker triggers daily at off-peak hours.
2. Selects audit log or notification entries older than 90 days (`created_at < datetime('now', '-90 days')`).
3. Compresses records into JSON Lines format (`audit_2026_04.jsonl.gz`) and writes to Cloudflare R2 bucket (`padhaku-audit-archives`).
4. Executes a batched `DELETE FROM audit_log WHERE created_at < datetime('now', '-90 days')` in D1.

---

### 4. Indexing Strategy & Avoidance of Over-Indexing

- **Read-Heavy vs Write-Heavy**:
  - Read-heavy tables (`questions`, `notes`, `topics`) can maintain 3–5 compound indexes to support fast filtering.
  - Write-heavy tables (`quiz_responses`, `audit_log`) must carry at most **1 minimal primary index** to maximize write throughput.
- **Leftmost Prefix Compliance**: Design compound indexes to match application query `WHERE` column precedence.
- See [Indexing Strategy](./indexing-strategy.md) for full index specifications.

---

### 5. Migration Strategy

- **CLI Execution**: Handled strictly via `npx wrangler d1 migrations apply <db_name>`.
- **Additive-Only Policy**:
  - Never drop or rename columns directly in active production tables.
  - Apply new columns as `NULLABLE` or with explicit `DEFAULT` values.
- See [Migration Strategy](./migration-strategy.md) for environment promotion flows.

---

### 6. Backup & Disaster Recovery

- **Automated Snapshots**: Cloudflare D1 automatically captures periodic points-in-time database snapshots.
- **Manual Backups**:
  ```bash
  # Export D1 database schema and data to local SQL file before major releases
  npx wrangler d1 export padhaku-core-db --remote --output=./backups/backup_prod_$(date +%Y%m%d).sql
  ```
- **Restoration Protocol**:
  ```bash
  # Restore snapshot in emergency event
  npx wrangler d1 execute padhaku-core-db --remote --file=./backups/backup_prod_20260723.sql
  ```

---

### 7. Connection Handling & Edge Performance Tuning

- **Stateless Execution**: Workers do not maintain long-lived TCP connection pools. Each D1 binding call executes over optimized Worker internal RPC bindings.
- **PreparedStatement Reuse**: Always use parameter binding (`c.env.DB.prepare(sql).bind(...)`) to enable SQLite query plan compilation reuse and prevent SQL injection vulnerabilities.
- **Cache-Aside with Cloudflare KV**:
  - Highly requested, slow-changing taxonomy data (`subjects`, `topics`, `system_settings`) should be cached in Cloudflare KV (`PADHAKU_CACHE`).
  - Edge Workers query KV first (sub-5ms); on cache miss, query D1 and populate KV with TTL (Time-To-Live).

---

### 8. Cost Optimization

- **Read Metric**: D1 charges based on rows read and written.
- **Optimization 1**: Avoid `SELECT *`. Always query exact required columns (e.g., `SELECT id, title FROM questions WHERE ...`).
- **Optimization 2**: Use cursor-based pagination (`WHERE id > ? LIMIT 20`) instead of high-offset pagination (`LIMIT 20 OFFSET 5000`), which forces SQLite to read and discard thousands of rows.
- **Optimization 3**: Offload static study material files and PDF binaries to Cloudflare R2; keep only 100-byte metadata rows in D1.

---

### 9. Future Migration Pathways (Scaling Beyond D1)

If Padhaku-Core grows beyond D1 single-database capacity (e.g., exceeding 10 GB relational threshold or requiring multi-region active-active write transactions):

```
 ┌────────────────────────────────────────────────────────────────────────┐
 │                      FUTURE SCALING PATHWAYS                           │
 ├────────────────────────────────────────────────────────────────────────┤
 │                                                                        │
 │  Option A: Progressive Domain Database Isolation                       │
 │   └─► Split D1 into domain DBs (DB_USERS, DB_CONTENT, DB_ASSESSMENT)   │
 │                                                                        │
 │  Option B: Transition to Managed Postgres via Cloudflare Hyperdrive    │
 │   └─► Cloudflare Worker ──► Hyperdrive ──► Managed Postgres (Neon/RDS)│
 │                                                                        │
 └────────────────────────────────────────────────────────────────────────┘
```

1. **Option A: Progressive Multi-D1 Database Isolation**: Split the single D1 database into dedicated domain D1 databases bound separately in `wrangler.toml` (`DB_USERS`, `DB_CONTENT`, `DB_ASSESSMENT`).
2. **Option B: Cloudflare Hyperdrive to External Postgres**: Migrate primary database backend to serverless Postgres (e.g. Neon, Supabase, or AWS RDS Postgres). Use **Cloudflare Hyperdrive** to pool TCP connections at the Cloudflare edge, maintaining sub-millisecond edge response times.

---

## Best Practices

1. **Use `db.batch()` for Atomic Mutations**: Always package multi-statement updates into `env.DB.batch()` calls.
2. **Bind Parameters Always**: Never concatenate raw strings into SQL queries (`c.env.DB.prepare("SELECT * FROM users WHERE id = '" + id + "'")` is strictly prohibited).
3. **Keep Hot Data in KV**: Offload read-heavy reference tables to Cloudflare KV cache.
4. **Archive Cold Data to R2**: Keep D1 storage light by archiving historical logs and old notifications to Cloudflare R2.
5. **Always Explicitly Name Constraints**: Use standard `fk_`, `uq_`, `idx_` prefixes for clean schema management.

---

## Common Mistakes

1. **Attempting Interactive Multi-Step Transactions**: Trying to execute `BEGIN` -> async HTTP call -> `COMMIT` across Worker ticks (fails due to D1 stateless binding).
2. **Storing Media Blobs in D1**: Putting base64 images or PDFs in database text fields instead of using Cloudflare R2.
3. **High-Offset Pagination**: Running `OFFSET 10000` queries on D1, resulting in massive read charges and slow response times.
4. **Ignoring Index Overhead on High-Write Tables**: Over-indexing `quiz_responses` or `audit_log`, degrading write throughput.

---

## Code & Architecture Examples

### 1. Efficient Parameterized Query with Cursor Pagination
```typescript
import { Context } from 'hono';

export async function getQuestionsByTopic(c: Context) {
  const topicId = c.req.query('topicId');
  const lastId = c.req.query('lastId') || ''; // Cursor pagination
  const limit = Math.min(parseInt(c.req.query('limit') || '20'), 50);

  // Fast cursor query utilizing index (topic_id, id)
  const query = `
    SELECT id, title, difficulty, question_type, created_at 
    FROM questions 
    WHERE topic_id = ? 
      AND status = 'approved'
      AND deleted_at IS NULL
      ${lastId ? 'AND id > ?' : ''}
    ORDER BY id ASC 
    LIMIT ?
  `;

  const params = lastId 
    ? [topicId, lastId, limit] 
    : [topicId, limit];

  const { results } = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: results,
    nextCursor: results.length === limit ? results[results.length - 1].id : null
  });
}
```

### 2. KV Cache-Aside Read Pattern
```typescript
import { Context } from 'hono';

export async function getSubjectTaxonomy(c: Context) {
  const cacheKey = 'taxonomy:subjects:all';
  
  // 1. Try reading from Cloudflare KV edge cache
  const cachedData = await c.env.PADHAKU_CACHE.get(cacheKey);
  if (cachedData) {
    return c.json({ success: true, source: 'kv_cache', data: JSON.parse(cachedData) });
  }

  // 2. Cache miss: Query D1 database
  const { results } = await c.env.DB.prepare(
    `SELECT id, name, code, is_active FROM subjects WHERE is_active = 1 ORDER BY name ASC`
  ).all();

  // 3. Populate KV cache with 1 hour TTL (3600 seconds)
  await c.env.PADHAKU_CACHE.put(cacheKey, JSON.stringify(results), { expirationTtl: 3600 });

  return c.json({ success: true, source: 'd1_database', data: results });
}
```

---

## Future Enhancements

- **Automated D1 Telemetry Dashboard**: Setting up Cloudflare Worker observability alerts for D1 read/write query volume and execution duration spikes.
- **Hyperdrive Proof of Concept**: Maintaining an automated benchmark suite testing Cloudflare Hyperdrive connection pooling to Postgres for scale readiness.

---

## References

- [Cloudflare D1 Platform Documentation](https://developers.cloudflare.com/d1/)
- [Cloudflare D1 Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Cloudflare Hyperdrive Overview](https://developers.cloudflare.com/hyperdrive/)
- [SQLite Core Documentation](https://www.sqlite.org/docs.html)
- [Padhaku-Core Indexing Strategy](./indexing-strategy.md)
- [Padhaku-Core Key Strategy](./key-strategy.md)
