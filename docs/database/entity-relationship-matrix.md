# Entity Relationship Matrix & Constraint Specification — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-relationship%20matrix-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the canonical **Entity Relationship Matrix, Cardinality Specification, and Constraint Guide** for all entities in the Padhaku-Core database. It details explicit parent-child ownership boundaries, referential integrity rules (`ON DELETE CASCADE`, `ON DELETE RESTRICT`, `ON DELETE SET NULL`), cardinality patterns (1:1, 1:N, N:M), check constraints, soft delete policies, and versioning mechanics across all 10 platform domains.

---

## Purpose

To provide backend and data engineers with an unambiguous, implementation-ready reference matrix specifying how database entities connect, constrain, and propagate deletion actions in Cloudflare D1.

---

## Scope

This specification covers all 47 entities documented under `docs/database/entities/`.

---

## Relationship & Integrity Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ENTITY RELATIONSHIP MATRIX                                           │
├────────────────────┬────────────────────┬─────────────┬───────────┬────────────────────┬───────────────┤
│ Parent Entity      │ Child / Related    │ Cardinality │ Ownership │ Foreign Key Constraint│ Delete Behavior│
├────────────────────┼────────────────────┼─────────────┼───────────┼────────────────────┼───────────────┤
│ users              │ students           │ 1 : 0..1    │ Parent    │ user_id -> users   │ CASCADE       │
│ users              │ teachers           │ 1 : 0..1    │ Parent    │ user_id -> users   │ CASCADE       │
│ users              │ sessions           │ 1 : 0..*    │ Parent    │ user_id -> users   │ CASCADE       │
│ users              │ api_keys           │ 1 : 0..*    │ Parent    │ owner_id -> users  │ CASCADE       │
│ universities       │ colleges           │ 1 : 0..*    │ Parent    │ univ_id -> univ    │ RESTRICT      │
│ programs           │ branches           │ 1 : 0..*    │ Parent    │ prog_id -> prog    │ RESTRICT      │
│ programs           │ semesters          │ 1 : 0..*    │ Parent    │ prog_id -> prog    │ CASCADE       │
│ subjects           │ topics             │ 1 : 0..*    │ Parent    │ subj_id -> subj    │ RESTRICT      │
│ subjects           │ notes              │ 1 : 0..*    │ Categorizer│ subj_id -> subj   │ RESTRICT      │
│ subjects           │ quizzes            │ 1 : 0..*    │ Categorizer│ subj_id -> subj   │ RESTRICT      │
│ subjects           │ questions          │ 1 : 0..*    │ Categorizer│ subj_id -> subj   │ RESTRICT      │
│ notes              │ note_versions      │ 1 : 0..*    │ Parent    │ note_id -> notes   │ CASCADE       │
│ assignments        │ assignment_files   │ 1 : 0..*    │ Parent    │ asgn_id -> asgn    │ CASCADE       │
│ quizzes            │ quiz_attempts      │ 1 : 0..*    │ Container │ quiz_id -> quizzes │ RESTRICT      │
│ quiz_questions     │ question_options   │ 1 : 0..*    │ Parent    │ q_id -> questions  │ CASCADE       │
│ quiz_attempts      │ answers            │ 1 : 0..*    │ Parent    │ att_id -> attempts │ CASCADE       │
│ quiz_attempts      │ results            │ 1 : 0..1    │ Parent    │ att_id -> attempts │ CASCADE       │
│ ai_jobs            │ ai_generations     │ 1 : 0..*    │ Parent    │ job_id -> jobs     │ SET NULL      │
│ badges             │ achievements       │ 1 : 0..*    │ Target    │ badge_id -> badges │ CASCADE       │
│ notifications      │ notification_logs  │ 1 : 0..*    │ Parent    │ notif_id -> notif  │ CASCADE       │
│ uploaded_files     │ r2_objects         │ 1 : 0..*    │ Metadata  │ file_id -> files   │ CASCADE       │
└────────────────────┴────────────────────┴─────────────┴───────────┴────────────────────┴───────────────┘
```

---

## Detailed Constraint & Integrity Policies

### 1. Primary & Foreign Key Constraints
- **Surrogate Keys**: Primary keys use UUID v4 (36 chars) for public identity/content models and UUID v7 for high-write append-only logs (`quiz_attempts`, `answers`, `audit_logs`, `ai_jobs`, `notifications`).
- **Foreign Key Enforcement**: `PRAGMA foreign_keys = ON;` is enforced on all D1 database connections.
- **Cascade Policy Rules**:
  - `ON DELETE CASCADE`: Used when the child entity cannot exist independently of the parent (e.g. `quiz_attempts` -> `answers`, `notes` -> `note_versions`, `uploaded_files` -> `r2_objects`).
  - `ON DELETE RESTRICT`: Used when deleting a parent entity would destroy active content or taxonomy data (e.g. deleting a `subject` when `questions` exist, or deleting a `user` when `notes` authored by them exist).
  - `ON DELETE SET NULL`: Used for non-critical optional metadata links (e.g. `students.university_id`).

---

### 2. Check Constraints Standard
SQLite `CHECK` constraints validate enum columns and numeric boundaries at the database engine level:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CHECK CONSTRAINT EXAMPLES                       │
├────────────────────┬───────────────────────────────────────────────────┤
│ Target Entity      │ SQLite Check Rule Syntax                          │
├────────────────────┼───────────────────────────────────────────────────┤
│ users              │ CHECK (status IN ('pending', 'active', 'suspended'))│
│ roles              │ CHECK (is_system IN (0, 1))                      │
│ quizzes            │ CHECK (pass_marks <= total_marks)                 │
│ quiz_questions     │ CHECK (difficulty IN ('easy','medium','hard'))   │
│ review_queue       │ CHECK (priority IN ('low','normal','high'))      │
│ subscriptions      │ CHECK (billing_period IN ('monthly','annual'))   │
└────────────────────┴───────────────────────────────────────────────────┘
```

---

### 3. Soft Delete & Versioning Rules

#### Soft Delete Pattern
- Entities supporting soft deletion carry `deleted_at TEXT` (nullable ISO 8601 UTC timestamp).
- Active queries MUST include `WHERE deleted_at IS NULL`.
- Unique indexes on soft-deleted entities include `WHERE deleted_at IS NULL` to allow re-registration of unique slugs/emails after deletion.

#### Versioning Pattern
- Entities with version control (`notes`, `prompt_templates`, `questions`) carry an integer `version DEFAULT 1`.
- Every mutating write increments `version = version + 1` and inserts a version snapshot into the corresponding `_versions` table.

---

## References

- [Padhaku-Core Entity Documentation Directory](./entities/README.md)
- [Padhaku-Core Key Strategy](./key-strategy.md)
- [Padhaku-Core Naming Conventions](./naming-conventions.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
