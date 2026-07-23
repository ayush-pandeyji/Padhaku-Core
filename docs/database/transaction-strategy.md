# Transaction Strategy & Concurrency Specification — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-transaction%20strategy-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the official **Transaction Strategy and Edge Concurrency Specification** for Padhaku-Core. Because Cloudflare D1 runs over a stateless Worker binding, interactive multi-tick SQL transactions (e.g. `BEGIN TRANSACTION`, followed by conditional Worker code, then `COMMIT`) cannot hold locks across asynchronous Worker execution steps.

This document details atomic statement batching using `env.DB.batch([...])`, explicit transaction specifications for core workflows, rollback handling, and SQLite single-writer concurrency controls.

---

## Purpose

The purpose of this document is to:
1. Establish standard atomic transaction patterns for multi-table database mutations in Cloudflare Workers.
2. Provide explicit transaction flow specifications for core platform workflows (Quiz Submission, Assignment Submission, AI Content Review Approval, File Upload Session).
3. Handle concurrency, single-writer SQLite queueing, and retry mechanisms.
4. Guarantee all-or-nothing database integrity across multi-entity operations.

---

## Scope

This specification applies to all mutating database handlers across the Padhaku Education Ecosystem.

---

## Architecture Notes

### Cloudflare D1 Statement Batching Mechanics (`db.batch()`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       ATOMIC D1 BATCH EXECUTION                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Cloudflare Worker Handler (Hono)                                       │
│   ├── Step 1: Pre-generate all UUIDs (attemptId, answerIds)            │
│   ├── Step 2: Assemble array of D1PreparedStatement objects             │
│   └── Step 3: Call await env.DB.batch([ stmt1, stmt2, stmt3, ... ])     │
│        │                                                                │
│        ▼ (Single Atomic RPC Call over V8 Binding)                       │
│  Cloudflare D1 Primary Engine                                           │
│   ├── Opens SQLite Atomic Transaction                                   │
│   ├── Executes stmt1 -> stmt2 -> stmt3 in strict sequence               │
│   ├── On Success: COMMITS all mutations atomically                     │
│   └── On Error:   ROLLS BACK all mutations instantly                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Key Rules of D1 Batching
- **Single RPC Call**: All prepared statements in `env.DB.batch([...])` are transmitted as a single atomic batch payload.
- **Atomic Rollback**: If any statement in the batch fails or violates a constraint, SQLite automatically rolls back the entire batch.
- **Edge Key Pre-Generation**: Primary keys MUST be generated in application code (using `crypto.randomUUID()` or UUID v7) **before** building batch array statements.

---

## Workflow Transaction Specifications

---

### 1. Quiz Submission Workflow Transaction

**Context**: Student submits answers for a timed quiz attempt. Must insert attempt status, bulk insert answers, calculate results scorecard, and update student progress tracking.

#### Transaction Steps (`env.DB.batch([...])`)
1. **Update Attempt State**: Update `quiz_attempts` row status to `'submitted'`, record `submitted_at` timestamp and `time_spent_seconds`.
2. **Bulk Insert Answers**: Insert $N$ rows into `answers` table with pre-generated UUID v7 keys, item scores, and timing metrics.
3. **Insert Results Scorecard**: Insert calculated scorecard record into `results` table (final score, correct/incorrect count, accuracy percentage).
4. **Upsert Student Progress**: Execute `INSERT ... ON CONFLICT(student_id, topic_id) DO UPDATE` on `progress_tracking` to update questions attempted and topic accuracy.
5. **Insert XP Ledger Entry**: Insert earned XP reward record into `xp_ledger`.

---

### 2. Assignment Submission Workflow Transaction

**Context**: Student submits an assignment with an attached file reference.

#### Transaction Steps (`env.DB.batch([...])`)
1. **Insert Submission Record**: Insert row into `assignment_submissions` with status `'submitted'` and submission timestamp.
2. **Link Uploaded File**: Insert attachment reference into `entity_attachments` linking `uploaded_files` ID to `assignment_submissions` ID.
3. **Log Activity Feed Event**: Insert activity entry into `activity_logs` ("Submitted Assignment X").

---

### 3. AI Review Queue Approval Workflow Transaction

**Context**: Content Reviewer approves a question item submitted via AI generation or teacher creation.

#### Transaction Steps (`env.DB.batch([...])`)
1. **Update Review Queue Status**: Update `review_queue` entry status to `'approved'` and record `reviewed_at` timestamp.
2. **Update Question Status**: Update target `quiz_questions` row status to `'approved'`.
3. **Enqueue Vector Embedding Job**: Insert new job row into `ai_jobs` (`job_type = 'vector_embedding'`, `status = 'pending'`).
4. **Write Audit Log Entry**: Insert immutable record into `audit_log` capturing reviewer ID, action `'APPROVE'`, and before/after state JSON.

---

### 4. File Upload Session Transaction

**Context**: User completes file upload to Cloudflare R2 and registers metadata in D1.

#### Transaction Steps (`env.DB.batch([...])`)
1. **Insert Upload Metadata**: Insert metadata record into `uploaded_files` (filename, size, hash, R2 key).
2. **Insert R2 Object Mapping**: Insert physical mapping record into `r2_objects` (bucket, key, etag).

---

## Concurrency & Single-Writer Queueing

SQLite operates on a **single-writer concurrency model**. While reads can execute concurrently across read replicas, write operations require an exclusive lock on the primary D1 database.

### Mitigation Strategies
1. **Short Batch Duration**: Keep `db.batch([...])` arrays small (under 100 statements per batch).
2. **Retry with Exponential Backoff**: Wrap write operations in a lightweight retry wrapper to handle occasional `SQLITE_BUSY` contention errors gracefully:

```typescript
// Contention retry wrapper for D1 writes
export async function executeD1BatchWithRetry(db: D1Database, stmts: D1PreparedStatement[], maxRetries = 3) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await db.batch(stmts);
    } catch (err: any) {
      attempt++;
      if (err?.message?.includes('SQLITE_BUSY') && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 20 + Math.random() * 20;
        await new Promise(res => setTimeout(res, backoffMs));
        continue;
      }
      throw err;
    }
  }
}
```

---

## Best Practices

1. **Pre-Generate Keys at the Edge**: Always generate primary keys before constructing batch statements.
2. **Use `db.batch()` for Multi-Table Writes**: Never execute sequential `run()` calls for dependent writes.
3. **Keep Batches Compact**: Limit batch statements to under 100 operations per RPC payload.
4. **Wrap Critical Writes in Retries**: Handle `SQLITE_BUSY` with exponential jitter backoff.

---

## Common Mistakes

1. **Interactive Multi-Step Locking Attempts**: Trying to execute `BEGIN` -> async API call -> `COMMIT` across Worker execution ticks.
2. **Sequential Un-batched Writes**: Issuing 10 individual `await db.prepare().run()` calls sequentially instead of a single `await db.batch()`.
3. **Relying on `RETURNING id` in Batches**: Attempting to use generated IDs from statement 1 inside statement 2 of the same batch payload (must pre-generate IDs on edge).

---

## References

- [Cloudflare D1 Batching API Documentation](https://developers.cloudflare.com/d1/platform/client-api/#batch-statements)
- [SQLite Single-Writer Concurrency Mechanics](https://www.sqlite.org/wal.html)
- [Padhaku-Core Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
