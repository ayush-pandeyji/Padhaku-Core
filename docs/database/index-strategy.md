# Index Strategy & B-Tree Optimization — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-index%20strategy-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the definitive **Index Strategy and B-Tree Performance Guidelines** for Padhaku-Core on Cloudflare D1. Indexes are the single most critical factor for query speed at the edge — but because SQLite updates every secondary index on every mutating `INSERT`, `UPDATE`, or `DELETE`, over-indexing causes severe write latency and database bloat.

This document details per-entity index specifications, leftmost prefix ordering rules, UUID v7 vs. UUID v4 B-Tree append mechanics, full-text search (FTS5) integration, and write amplification controls.

---

## Purpose

The purpose of this document is to:
1. Provide an explicit, per-entity inventory of all primary, unique, composite, and search indexes in Padhaku-Core.
2. Prevent B-Tree page split fragmentation on high-throughput append tables.
3. Establish compound index column ordering rules matching real-world Hono Worker query patterns.
4. Set explicit guidelines on indexing limits to minimize write amplification.
5. Guide full-text search (FTS5) vs. Cloudflare Vectorize semantic search integration.

---

## Scope

This strategy applies to all database tables across all Cloudflare D1 environments (`dev`, `staging`, `prod`) in the Padhaku Education Ecosystem.

---

## Architecture Notes

### SQLite B-Tree Index Mechanics & Leftmost Prefix Rule

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       LEFTMOST PREFIX INDEX MATCHING                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Composite Index: idx_questions_topic_status_difficulty                 │
│  Column Order:   (topic_id, status, difficulty)                         │
│                                                                         │
│  Query Pattern A: WHERE topic_id = ? AND status = ? AND difficulty = ? │
│   └─► FULL INDEX MATCH (Sub-millisecond B-Tree Seek)                    │
│                                                                         │
│  Query Pattern B: WHERE topic_id = ? AND status = ?                    │
│   └─► PREFIX INDEX MATCH (Sub-millisecond B-Tree Seek)                  │
│                                                                         │
│  Query Pattern C: WHERE status = ? AND difficulty = ?                   │
│   └─► INDEX CANNOT BE USED (Requires Full Table Scan)                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Leftmost Prefix Rule
SQLite can only utilize a composite index if the query `WHERE` clause filters on a contiguous sequence of columns starting from the **leftmost column** of the index definition.
- **Rule 1**: Place the column with the highest selectivity (most unique values, e.g. `topic_id`, `user_id`) first.
- **Rule 2**: Place low-cardinality equality filter columns (e.g. `status = 'published'`) second.
- **Rule 3**: Place range filter or sorting columns (e.g. `created_at DESC`, `difficulty`) last.

---

## Comprehensive Per-Entity Index Inventory

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    PER-ENTITY INDEX SPECIFICATIONS                                      │
├────────────────────┬─────────────────────────────┬────────────────────────────────┬─────────────────────┤
│ Target Entity      │ Index Name                  │ Column Definition              │ Index Type & Purpose│
├────────────────────┼─────────────────────────────┼────────────────────────────────┼─────────────────────┤
│ users              │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv4)│
│ users              │ `uq_users_email`            │ `(email)`                      │ Unique Auth Lookup  │
│ users              │ `uq_users_phone`            │ `(phone)`                      │ Unique OTP Lookup   │
│ users              │ `idx_users_status_created`  │ `(status, created_at)`         │ Admin Status List   │
│ roles              │ `uq_roles_slug`             │ `(slug)`                       │ Unique Role Lookup  │
│ permissions        │ `uq_permissions_key`        │ `(key)`                        │ Unique Perm Lookup  │
│ sessions           │ `idx_sessions_user_status`  │ `(user_id, is_revoked, expires)`│ Session Validation  │
│ sessions           │ `idx_sessions_token_hash`   │ `(refresh_token_hash)`         │ Token Refresh Lookup│
│ api_keys           │ `idx_api_keys_hash`         │ `(key_hash)`                   │ Key Auth Seek       │
│ universities       │ `uq_universities_code`      │ `(code)`                       │ Unique Code Lookup  │
│ colleges           │ `idx_colleges_university`   │ `(university_id)`              │ Campus Filter       │
│ programs           │ `uq_programs_code`          │ `(code)`                       │ Unique Program Code │
│ branches           │ `uq_branches_program_code`  │ `(program_id, code)`           │ Unique Stream Code  │
│ semesters          │ `uq_semesters_program_seq`  │ `(program_id, sequence_number)`│ Term Order Index    │
│ subjects           │ `idx_subjects_product_active`│ `(product_id, is_active)`      │ Catalog Browsing    │
│ topics             │ `idx_topics_subject_seq`    │ `(subject_id, sequence_number)`│ Syllabus Display    │
│ notes              │ `idx_notes_subject_status`  │ `(subject_id, status)`         │ Note Catalog Seek   │
│ notes              │ `uq_notes_slug_product`     │ `(slug, product_id)`           │ Unique URL Routing  │
│ note_versions      │ `idx_note_versions_note`    │ `(note_id, version DESC)`      │ History Rollback    │
│ assignments        │ `idx_assignments_subject_due`│ `(subject_id, due_at)`         │ Student Homework List│
│ dpp_sheets         │ `idx_dpp_date_subject`      │ `(scheduled_date, subject_id)` │ Daily DPP Serving   │
│ quizzes            │ `idx_quizzes_subject_status`│ `(subject_id, status)`         │ Quiz Catalog Seek   │
│ quiz_questions     │ `idx_qq_subject_difficulty` │ `(subject_id, difficulty)`     │ Question Bank Seek  │
│ question_options   │ `idx_qo_question`           │ `(question_id, option_index)`  │ MCQ Options Order   │
│ quiz_attempts      │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ quiz_attempts      │ `idx_qa_student_quiz`       │ `(student_id, quiz_id)`        │ Student Attempts    │
│ quiz_attempts      │ `idx_qa_status_started`     │ `(status, started_at)`         │ Active Session List │
│ answers            │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ answers            │ `idx_ans_attempt`           │ `(attempt_id)`                 │ Single Minimal FK   │
│ results            │ `idx_results_student`       │ `(student_id, quiz_id)`        │ Student Scorecard   │
│ results            │ `idx_results_quiz_score`    │ `(quiz_id, final_score DESC)`  │ Leaderboard Sort    │
│ ai_jobs            │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ ai_jobs            │ `idx_ai_jobs_queue`         │ `(status, created_at)`         │ Worker Queue Poll   │
│ review_queue       │ `idx_rq_reviewer_status`    │ `(assigned_reviewer_id, status)`│ Reviewer Workspace  │
│ xp_ledger          │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ xp_ledger          │ `idx_xp_student_date`       │ `(student_id, created_at)`     │ Points Audit History│
│ streaks            │ `PRIMARY`                   │ `(student_id)`                 │ Direct Point Seek   │
│ notifications      │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ notifications      │ `idx_notif_user_read`       │ `(user_id, is_read, created_at)`│ Inbox Stream List   │
│ uploaded_files     │ `idx_up_files_hash`         │ `(file_hash)`                  │ File Dedup Check    │
│ audit_logs         │ `PRIMARY`                   │ `(id)`                         │ Primary Key (UUIDv7)│
│ audit_logs         │ `idx_audit_target`          │ `(target_entity_type, target_id)`│ Audit History Seek  │
└────────────────────┴─────────────────────────────┴────────────────────────────────┴─────────────────────┘
```

---

## High-Throughput Write Amplification Controls

### Write Amplification Rules
Every secondary index on a table requires SQLite to perform a separate B-Tree write operation for every `INSERT`, `UPDATE`, or `DELETE`.
- **Write-Heavy Tables (`quiz_attempts`, `answers`, `audit_log`, `analytics_events`)**: MUST maintain at most **1 to 2 indexes total**. Adding extraneous indexes to `answers` (which receives millions of rows) will severely degrade API response latency.
- **Read-Heavy Tables (`subjects`, `topics`, `notes`, `quizzes`)**: May maintain **3 to 5 indexes** to support multi-faceted search and catalog filtering.
- **Max Index Cap**: No table in Padhaku-Core may exceed **6 secondary indexes**.

---

## Full-Text Search (FTS5) vs. Cloudflare Vectorize Integration

### 1. SQLite FTS5 Virtual Tables
- **Use Case**: Administrative exact-keyword and prefix search over internal titles and text fields (e.g. searching teacher question banks by exact keyword).
- **Implementation**: FTS5 virtual tables (`questions_fts`) populated via database triggers on content publish.

### 2. Cloudflare Vectorize Integration
- **Use Case**: Production student semantic search, concept matching, and duplicate question detection.
- **Implementation**: 768-dimension Gemini embeddings uploaded to Cloudflare Vectorize. D1 stores only primary IDs; vector search returns matching D1 IDs for hydration.

---

## Best Practices

1. **Follow Leftmost Prefix Order**: Always place high-selectivity columns first in composite index definitions.
2. **Use UUID v7 for High-Write Event Tables**: Prevents B-Tree page split fragmentation by appending new keys sequentially.
3. **Limit Indexes on Write-Heavy Tables**: Keep indexes on `answers` and `audit_log` minimal (max 1–2).
4. **Name Indexes Standardly**: Use `idx_<table>_<cols>` for non-unique indexes and `uq_<table>_<cols>` for unique constraints.

---

## Common Mistakes

1. **Indexing Low-Cardinality Booleans Alone**: Creating an index on `is_active` alone (SQLite planner ignores single low-cardinality indexes).
2. **Duplicate Index Prefixes**: Creating `idx_notes_subject` and `idx_notes_subject_status` (the second index makes the first redundant).
3. **Random UUID v4 on High-Write Tables**: Causing severe B-Tree page splitting on append-heavy logs.

---

## Future Enhancements

- **Partial Indexes**: Utilizing SQLite partial indexes (`CREATE INDEX ... WHERE deleted_at IS NULL`) to reduce index storage size for soft-deleted tables.

---

## References

- [SQLite Indexing & Query Optimizer Guide](https://www.sqlite.org/optoverview.html)
- [Cloudflare D1 Index Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Padhaku-Core Key Strategy](./key-strategy.md)
- [Padhaku-Core Physical Design](./physical-design.md)
