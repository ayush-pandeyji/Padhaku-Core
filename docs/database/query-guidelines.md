# Query Optimization & Data Access Guidelines — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-query%20guidelines-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the official **Query Optimization Guidelines and Data Access Standards** for Padhaku-Core. In Cloudflare Workers and Hono, backend code executes over stateless D1 bindings co-located at the Cloudflare edge. Query design directly impacts HTTP API latency, Cloudflare D1 row-read billing metrics, and edge memory utilization.

This document details read-heavy/write-heavy optimization, cursor-based pagination, N+1 query elimination, leaderboard pre-aggregation, and query SLA targets.

---

## Purpose

The purpose of this document is to:
1. Establish standard query patterns for high-performance Cloudflare Worker API routes.
2. Prevent N+1 query loops and inefficient full table scans in Hono route handlers.
3. Enforce mandatory cursor-based pagination for large datasets (eliminating `OFFSET`).
4. Optimize D1 read/write cost metrics by preventing `SELECT *` over-fetching.
5. Provide SLA targets and slow query diagnostic procedures.

---

## Scope

These guidelines apply to all raw SQL queries, D1 `prepare()` statements, and data access services in the Padhaku Education Ecosystem.

---

## Architecture Notes

### Query Performance SLA Targets

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      QUERY LATENCY & SLA TARGETS                        │
├───────────────────────────────┬──────────────────┬──────────────────────┤
│ Query Category                │ Target SLA (P95) │ Maximum Allowed (P99)│
├───────────────────────────────┼──────────────────┼──────────────────────┤
│ Single Record Point Seek (PK) │ < 2 ms           │ < 5 ms               │
│ Authenticated Session Validation│ < 3 ms          │ < 6 ms               │
│ Indexed Catalog Query (LIMIT 20)│ < 5 ms         │ < 10 ms              │
│ Cursor Paginated Stream       │ < 8 ms           │ < 15 ms              │
│ Atomic Multi-Statement Batch  │ < 15 ms          │ < 30 ms              │
└───────────────────────────────┴──────────────────┴──────────────────────┘
```

---

## Technical Guidelines & Optimization Patterns

---

### 1. Cursor-Based Pagination Strategy (Mandatory)

**OFFSET-based pagination (`LIMIT 20 OFFSET 5000`) is strictly prohibited** for high-volume entities (`questions`, `quiz_attempts`, `notifications`, `audit_log`). `OFFSET` forces SQLite to read and discard thousands of B-Tree records, inflating D1 billing read row counts and degrading latency exponentially with depth.

#### Recommended Cursor Pattern
Filter using sequential ID cursors (`WHERE id > ? LIMIT ?`):

```typescript
// Cursor-based pagination in Hono Worker API
import { Context } from 'hono';

export async function listQuestionsByTopic(c: Context) {
  const topicId = c.req.query('topicId');
  const cursor = c.req.query('cursor') || ''; // Last seen ID
  const limit = Math.min(parseInt(c.req.query('limit') || '20'), 50);

  // Utilize leftmost prefix index: (topic_id, status, id)
  const query = `
    SELECT id, title, difficulty, question_type, created_at 
    FROM quiz_questions 
    WHERE topic_id = ? 
      AND status = 'approved'
      ${cursor ? 'AND id > ?' : ''}
    ORDER BY id ASC 
    LIMIT ?
  `;

  const params = cursor ? [topicId, cursor, limit] : [topicId, limit];
  const { results } = await c.env.DB.prepare(query).bind(...params).all();

  const nextCursor = results.length === limit ? results[results.length - 1].id : null;
  return c.json({ success: true, data: results, nextCursor });
}
```

---

### 2. Eliminating N+1 Query Loops (Mandatory)

Executing queries inside a loop (e.g. fetching a list of 20 quizzes, then looping to execute a `SELECT` for each quiz's author) causes 21 round-trips over the V8 Worker binding RPC layer.

#### Correct Batch Fetch Pattern
Use SQL `IN (...)` clause or pre-joined batch queries:

```typescript
// Correct: Batch hydration pattern eliminating N+1
const { results: quizzes } = await c.env.DB.prepare(
  `SELECT id, title, creator_id FROM quizzes WHERE subject_id = ? LIMIT 20`
).bind(subjectId).all();

// Extract unique author IDs
const authorIds = [...new Set(quizzes.map(q => q.creator_id))];

// Fetch all authors in a single query
const placeholders = authorIds.map(() => '?').join(',');
const { results: authors } = await c.env.DB.prepare(
  `SELECT id, full_name, avatar_url FROM users WHERE id IN (${placeholders})`
).bind(...authorIds).all();

// Map authors to quizzes in application memory
const authorMap = new Map(authors.map(a => [a.id, a]));
const enrichedQuizzes = quizzes.map(q => ({
  ...q,
  author: authorMap.get(q.creator_id) || null
}));
```

---

### 3. Avoiding `SELECT *` Over-Fetching

Always specify exact required columns in `SELECT` projections. Querying `SELECT *` on tables with large text or markdown fields inflates Workers memory consumption and SQLite payload parsing overhead.

```sql
-- INCORRECT: Over-fetching large markdown payload
SELECT * FROM notes WHERE subject_id = 'subj-6000';

-- CORRECT: Selective projection for listing API
SELECT id, title, slug, estimated_read_minutes, published_at 
FROM notes 
WHERE subject_id = 'subj-6000' AND status = 'published';
```

---

### 4. Leaderboard & Analytics Pre-Aggregation

Leaderboards and aggregate dashboards MUST NOT execute live `SUM()` or `COUNT()` queries across millions of `quiz_attempts` or `answers` rows during student API requests.

#### Optimization Strategy
- **Materialized Views**: Maintain `streaks` and `progress_tracking` via atomic upserts during quiz submission.
- **Snapshot Tables**: Pre-calculate periodic leaderboards into `leaderboard_snapshots` via scheduled cron Workers during low-traffic windows.

---

## Best Practices

1. **Mandatory Cursor Pagination**: Never use `OFFSET` for lists larger than 100 rows.
2. **Explicit Column Projections**: Never write `SELECT *` in production Worker handlers.
3. **Batch Foreign Key Lookups**: Use `IN (...)` arrays to hydrate relationships; never execute queries inside loops.
4. **Utilize Index Leftmost Prefixes**: Structure `WHERE` clauses to match index column definitions.

---

## Common Mistakes

1. **Loop Queries (N+1)**: Executing SQL queries inside `.map()` or `for` loops in Hono handlers.
2. **High-Offset Pagination**: Running `OFFSET 5000` queries on D1, resulting in massive row-read charges.
3. **Live Analytics Aggregation**: Running `COUNT(*)` over millions of rows on live user endpoints.

---

## References

- [SQLite Query Optimizer Guide](https://www.sqlite.org/optoverview.html)
- [Cloudflare D1 Query Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Padhaku-Core Index Strategy](./index-strategy.md)
- [Padhaku-Core Physical Design](./physical-design.md)
