# Physical Database Design Specification — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-physical%20design-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document defines the **Physical Database Design Architecture** for **Padhaku-Core** on Cloudflare D1 (serverless SQLite at the edge). While logical database modeling defines entities and business relationships, physical database design specifies engine-level storage layout, data type byte alignments, SQLite B-Tree page packing, foreign key enforcement mechanics, and physical table sizing limits.

---

## Purpose

The purpose of this document is to:
1. Specify physical engine storage structures for SQLite D1 co-located with Cloudflare Workers.
2. Define explicit foreign key deletion cascades (`CASCADE`, `RESTRICT`, `SET NULL`) across all entity domains.
3. Optimize SQLite B-Tree page packing, alignment, and row storage boundaries.
4. Establish physical storage constraints to prevent exceeding Cloudflare D1's 10 GB per-database instance limit.
5. Guide data placement between hot relational storage (D1) and cold object storage (Cloudflare R2).

---

## Scope

This specification applies to all physical database tables, indexes, constraints, and storage structures across all environment stages (`dev`, `staging`, `prod`) in the Padhaku Education Ecosystem.

---

## Architecture Notes

### SQLite D1 Physical Storage Mechanics

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     PHYSICAL STORAGE ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  SQLite B-Tree Page Structure (4 KB Page Size)                          │
│   ├── Page Header (12 Bytes)                                            │
│   ├── Cell Pointer Array (2 Bytes per Cell)                             │
│   └── Cell Payload Area (Packed Storage)                                │
│        ├── Record Header (Serial Types Array)                           │
│        └── Row Data Payload (TEXT, INTEGER, REAL, NULL)                │
│                                                                         │
│  Overflow Page Threshold:                                               │
│   └── Payloads exceeding ~1 KB per row spill to Overflow Pages          │
│       (Offloaded to R2 or JSON pointers to preserve B-Tree depth)       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 1. Page Size & Alignment
- **SQLite Page Size**: Defaulted to **4,096 bytes (4 KB)** in Cloudflare D1.
- **Cell Packing**: SQLite packs row records compactly using varint serial types.
- **Overflow Avoidance**: To maintain shallow B-Tree depth (max 3–4 levels), individual row payloads should remain under **1,024 bytes**. Large blobs, binary media, or long text payloads are offloaded to Cloudflare R2, leaving only a 36-byte UUID key pointer in D1.

#### 2. Data Type Byte Representation in D1
- `TEXT`: UTF-8 encoded string. Occupies `1 + length` bytes. Used for UUIDs (36 bytes), slugs, markdown text, and ISO 8601 UTC timestamps.
- `INTEGER`: Variable-length signed integer (1, 2, 3, 4, 6, or 8 bytes depending on value size). Stored compactly for booleans (`0/1` = 1 byte), sequence counters, and unix timestamps.
- `REAL`: 8-byte IEEE 754 floating-point number. Used for accuracy percentages, percentiles, and latency metrics.
- `BLOB`: Raw binary data. **Prohibited in D1 table rows** — media binary payloads must reside in Cloudflare R2 object storage.

---

## Foreign Key Physical Strategy & Cascade Rules

Foreign key enforcement is enabled at the connection layer via `PRAGMA foreign_keys = ON;`. Physical cascade behaviors are explicitly categorized into three policies:

### 1. Hard Ownership (`ON DELETE CASCADE`)
Child entities that have no independent domain existence outside their parent entity use `ON DELETE CASCADE`. Deleting the parent automatically deletes all child records in a single atomic SQLite engine operation.

| Parent Entity | Child Entity | Foreign Key Column | Rationale |
|---|---|---|---|
| `users` | `students` | `students.user_id` | Learner profile extension attached 1:1 to user account. |
| `users` | `teachers` | `teachers.user_id` | Educator profile extension attached 1:1 to user account. |
| `users` | `sessions` | `sessions.user_id` | Revoking/deleting user invalidates all auth sessions. |
| `users` | `api_keys` | `api_keys.owner_id` | User API keys belong strictly to the owning user account. |
| `notes` | `note_versions` | `note_versions.note_id` | Revision history snapshots belong to the note item. |
| `assignments` | `assignment_files` | `assignment_files.assignment_id` | Attachment references belong to the parent assignment. |
| `quizzes` | `quiz_questions` | `quiz_questions.quiz_id` | Ordered quiz composition junction rows. |
| `quiz_questions` | `question_options` | `question_options.question_id` | MCQ candidate choices belong to the parent question. |
| `quiz_attempts` | `answers` | `answers.attempt_id` | Student answers belong strictly to the attempt session. |
| `quiz_attempts` | `results` | `results.attempt_id` | Scorecard results belong 1:1 to the attempt session. |
| `notifications` | `notification_logs` | `notification_logs.notification_id` | Channel dispatch logs belong to the parent notification. |
| `uploaded_files` | `r2_objects` | `r2_objects.file_id` | R2 object metadata maps 1:1 to the file entry. |

---

### 2. Referential Integrity Protection (`ON DELETE RESTRICT`)
Entities representing core taxonomy, author attributions, or active catalog content use `ON DELETE RESTRICT`. Deleting a parent entity is rejected by the engine if child records exist, preventing accidental data corruption or orphan records.

| Parent Entity | Child Entity | Foreign Key Column | Rationale |
|---|---|---|---|
| `universities` | `colleges` | `colleges.university_id` | Cannot delete a university with active affiliated colleges. |
| `programs` | `branches` | `branches.program_id` | Cannot delete a program track with active branches. |
| `subjects` | `topics` | `topics.subject_id` | Cannot delete a subject containing active chapters/topics. |
| `subjects` | `notes` | `notes.subject_id` | Cannot delete a subject containing published study notes. |
| `subjects` | `quizzes` | `quizzes.subject_id` | Cannot delete a subject containing active quizzes. |
| `subjects` | `questions` | `quiz_questions.subject_id` | Cannot delete a subject containing question bank items. |
| `users` (Author) | `notes` | `notes.author_id` | Cannot delete a teacher user who authored published notes. |
| `users` (Author) | `assignments` | `assignments.creator_id` | Cannot delete a teacher user who created active assignments. |
| `quizzes` | `quiz_attempts` | `quiz_attempts.quiz_id` | Cannot delete a quiz that has student historical attempts. |

---

### 3. Nullable Metadata Disassociation (`ON DELETE SET NULL`)
Entities where the relationship is optional or non-critical use `ON DELETE SET NULL`. Deleting the referenced parent sets the foreign key column to `NULL` without deleting the child row.

| Parent Entity | Child Entity | Foreign Key Column | Rationale |
|---|---|---|---|
| `universities` | `students` | `students.university_id` | Deleting a university retains student accounts (clears link). |
| `colleges` | `students` | `students.college_id` | Deleting a college retains student accounts (clears link). |
| `topics` | `notes` | `notes.topic_id` | Deleting a topic retains notes under the parent subject. |
| `ai_jobs` | `ai_generations` | `ai_generations.job_id` | Deleting an AI job retains generation telemetry logs. |

---

## Physical Sizing & Storage Allocation Model

Cloudflare D1 enforces a **10 GB maximum size limit per database instance**. The physical sizing model allocates storage across operational tiers:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    D1 STORAGE ALLOCATION BUDGET (10 GB)                 │
├──────────────────────────────────────┬─────────────────┬────────────────┤
│ Category / Domain Group              │ Storage Allocation│ Percent Share  │
├──────────────────────────────────────┼─────────────────┼────────────────┤
│ Content & Academics (Notes, Quizzes) │ 3.5 GB          │ 35 %           │
│ Assessment (Attempts, Answers, Results)│ 3.0 GB         │ 30 %           │
│ Identity & Platform (Users, Sessions)│ 1.5 GB          │ 15 %           │
│ B-Tree Indexes (Primary & Secondary) │ 1.0 GB          │ 10 %           │
│ Operations (Jobs, Audit - Hot 90d)   │ 1.0 GB          │ 10 %           │
└──────────────────────────────────────┴─────────────────┴────────────────┘
```

### Physical Storage Rules for Scale
1. **R2 Offloading**: Note markdown exceeding 50 KB or large JSON payloads must be stored in Cloudflare R2, keeping D1 row footprints small.
2. **Hot/Cold Log Tiering**: `audit_log`, `analytics_events`, `notification_logs`, and `ai_jobs` are truncated in D1 after 90 days (archived to R2).

---

## Best Practices

1. **Keep Row Payloads Light**: Ensure standard row data fits comfortably within a single 4 KB SQLite page (~1 KB max payload per row).
2. **Explicit Foreign Key Actions**: Always define `ON DELETE CASCADE` or `ON DELETE RESTRICT` in migration DDL.
3. **Store Timestamps as ISO 8601 UTC Text**: Use 20-character UTC strings (`2026-07-23T15:30:00Z`) for unambiguous sorting and edge compatibility.
4. **Use Compact Booleans**: Use 1-byte `INTEGER` (`0` or `1`) for all boolean columns.

---

## Common Mistakes

1. **Storing Binary Blobs in D1**: Putting base64 images or PDF binary blobs in text fields, causing B-Tree page overflow and database size exhaustion.
2. **Omitting Foreign Key Actions**: Leaving default `NO ACTION` foreign key behaviors, creating orphan records when parent rows are removed.
3. **Unbounded Log Growth**: Allowing audit logs or analytics events to grow indefinitely in D1 without R2 tiering.

---

## Future Enhancements

- **Domain Micro-Database Partitioning**: Splitting the single D1 database into isolated domain databases (`DB_USERS`, `DB_CONTENT`, `DB_ASSESSMENT`) when total data exceeds 8 GB.

---

## References

- [SQLite File Format & B-Tree Mechanics](https://www.sqlite.org/fileformat.html)
- [Cloudflare D1 Platform Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Padhaku-Core Entity Relationship Matrix](./entity-relationship-matrix.md)
- [Padhaku-Core Key Strategy](./key-strategy.md)
