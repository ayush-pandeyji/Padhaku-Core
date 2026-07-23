# Performance Architecture, Soft Delete & Archiving Strategy — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-performance%20architecture-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document defines the **Performance Architecture, Soft Delete Rules, and Data Archiving Protocols** for Padhaku-Core. As an enterprise educational platform serving millions of students, high-frequency assessment responses and background AI logs cannot remain indefinitely in hot relational database storage (Cloudflare D1 10 GB limit).

This document details soft delete lifecycle rules (`deleted_at`), restore mechanisms, automated purge policies, and cold-tier archiving of old attempts, logs, and AI jobs to Cloudflare R2.

---

## Purpose

The purpose of this document is to:
1. Standardize soft deletion semantics (`deleted_at`) across all user-facing domain entities.
2. Establish automated cold-storage archiving pipelines from D1 to Cloudflare R2.
3. Prevent database size bloat, keeping D1 storage comfortably within the 10 GB limit.
4. Maintain full historical compliance, revision tracking, and auditability.
5. Define data retention policies per entity category.

---

## Scope

This strategy applies to all entity models and storage tiers in the Padhaku Education Ecosystem.

---

## Architecture Notes

### Data Retention & Archiving Tier Topology

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     DATA RETENTION & ARCHIVE TIERS                      │
├───────────────────┬───────────────────┬───────────────────┬─────────────┤
│ Storage Tier      │ Target Engine     │ Retention Window  │ Access Speed│
├───────────────────┼───────────────────┼───────────────────┼─────────────┤
│ Hot Storage       │ Cloudflare D1     │ 0 – 90 Days       │ < 5 ms      │
│ Cold Storage      │ Cloudflare R2     │ 91 – 365 Days     │ < 100 ms    │
│ Permanent Archive │ R2 Lifecycle      │ > 365 Days        │ Asynchronous│
└───────────────────┴───────────────────┴───────────────────┴─────────────┘
```

---

## Technical Strategies & Policies

---

### 1. Soft Delete Strategy (`deleted_at`)

Soft deletion preserves data integrity, allows accidental deletion recovery, and prevents cascading deletion of historically referenced educational content.

#### Core Rules
1. **Timestamp Column**: Standardized as `deleted_at TEXT` (nullable ISO 8601 UTC timestamp).
2. **Query Pattern**: Active application queries MUST append `AND deleted_at IS NULL`.
3. **Unique Constraint Support**: Unique indexes on soft-deletable entities use partial index logic or composite constraints including `WHERE deleted_at IS NULL`.

#### Soft Delete Lifecycle Matrix
| Entity Category | Soft Delete Allowed? | Restore Window | Hard Purge Policy |
|---|---|---|---|
| `users` | Yes | 30 Days | Purged 30 days after `deleted_at`. |
| `notes` | Yes | 60 Days | Preserved in `revision_history` before purge. |
| `questions` | Yes | 60 Days | Retained if referenced in historical attempts. |
| `assignments` | Yes | 30 Days | Purged after academic year completion. |
| `quizzes` | Yes | 30 Days | Retained if attempt records exist. |

---

### 2. Data Archiving Strategy (D1 -> Cloudflare R2)

High-volume event data (`audit_log`, `analytics_events`, `notification_logs`, `ai_jobs`, `quiz_attempts`) is archived from D1 hot storage to Cloudflare R2 cold storage.

```
D1 Database (Hot: Last 90 Days)
      │
      ▼ Scheduled Cron Worker (Daily @ 02:00 UTC)
Extract records older than 90 days (`created_at < datetime('now', '-90 days')`)
      │
      ▼ Compress & Serialize
Format into Gzip-compressed JSON Lines (`audit_2026_04.jsonl.gz`)
      │
      ▼ Write to R2 Bucket (`padhaku-data-archives`)
Execute atomic DELETE FROM table WHERE id IN (...) in D1
```

#### Archival Policies per Entity Group
- **`audit_log`**: Archived after 90 days; stored in R2 for 365 days; deleted via R2 lifecycle rules after 1 year.
- **`analytics_events`**: Aggregated into daily summaries; raw events archived after 30 days to R2.
- **`notification_logs`**: Purged from D1 after 30 days.
- **`ai_jobs`**: Completed jobs purged from D1 after 14 days; execution summaries archived to R2.
- **`quiz_attempts` / `answers`**: Active attempts kept 1 year in D1; historical responses archived to R2 per academic year.

---

## Best Practices

1. **Always Filter `deleted_at IS NULL`**: Ensure all API queries include soft delete filter guards.
2. **Compress Archives to JSONL.GZ**: Serialize R2 cold logs as gzipped JSON Lines for maximum compression and fast analytical parsing.
3. **Chunk Deletions During Archiving**: Execute archive deletions in D1 in batches of 500 rows (`DELETE FROM ... WHERE id IN (SELECT id FROM ... LIMIT 500)`) to avoid locking the single-writer D1 database.

---

## Common Mistakes

1. **Hard Deleting User Accounts**: Hard deleting `users` rows immediately, breaking foreign key history in historical assessment reports.
2. **Unbounded Log Tables**: Allowing `audit_log` or `ai_jobs` to consume 5+ GB of hot D1 storage space.
3. **Deleting Parent Rows Without Checking Restrict**: Attempting hard deletes on entities with `ON DELETE RESTRICT` constraints.

---

## References

- [Cloudflare R2 Object Lifecycle Policies](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
- [Padhaku-Core Physical Design](./physical-design.md)
- [Padhaku-Core Audit Strategy](./audit-strategy.md)
