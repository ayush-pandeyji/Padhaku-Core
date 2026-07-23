# Database Naming Conventions — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-database%20standards-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document defines the official **Database Naming Conventions and Schema Standards** for Padhaku-Core. Strict, predictable naming conventions across tables, columns, primary keys, foreign keys, indexes, constraints, timestamps, booleans, enums, soft deletes, and JSON structures ensure developer clarity, prevent subtle SQL bugs in SQLite D1, streamline TypeScript ORM/query mapping, and support seamless autonomous AI agent database operations.

---

## Purpose

The purpose of this document is to:
1. Establish a uniform naming standard for all database artifacts across Padhaku-Core.
2. Prevent naming ambiguities, casing mismatches, and dialect incompatibilities in SQLite D1.
3. Provide explicit rules and examples for every column type and relationship constraint.
4. Align database column names with Hono TypeScript service model mappings.
5. Ensure long-term maintainability as the team and codebase scale.

---

## Scope

These conventions apply to all existing and future database tables, views, indexes, triggers, and migrations across all environment stages (`dev`, `staging`, `prod`) in the Padhaku Education Ecosystem.

---

## Architecture Notes

### Core Casing Rule: `snake_case` Everywhere
- **All database identifiers in SQLite D1 MUST use lowercase `snake_case`**.
- Never use `camelCase`, `PascalCase`, or `UPPERCASE` for table names, column names, index names, or constraint names.
- SQLite is case-insensitive for identifiers in SQL queries, but maintaining strict lowercase `snake_case` in migration files avoids cross-platform OS bugs, JSON key mapping errors, and TypeScript property translation friction.

---

## Standardized Naming Rules & Conventions

---

### 1. Table Naming

- **Rule**: Table names must be **plural**, written in **lowercase `snake_case`**.
- **Rule**: Domain junction tables must combine constituent entity names in logical order, joined by an underscore.
- **Rule**: Product-specific or domain-specific tables must use explicit prefixes if not part of shared models.

#### Examples
| Category | Standard Pattern | Correct Example | Incorrect Example |
|---|---|---|---|
| Core Entity | Plural noun | `users`, `questions`, `quizzes` | `user`, `Question`, `tbl_quiz` |
| Extension Entity | Plural role noun | `students`, `teachers`, `parents` | `student_profile`, `Teacher` |
| Junction Entity | `entity_entity` (plural) | `quiz_questions`, `product_users` | `quiz_has_questions`, `ProductUser` |
| Pipeline / Audit | Domain noun + type | `content_jobs`, `audit_log` | `contentJobs`, `audit_logging` |

---

### 2. Column Naming

- **Rule**: Column names must be **singular**, written in **lowercase `snake_case`**.
- **Rule**: Avoid reserved SQL keywords (e.g., `user`, `group`, `order`, `key`, `select`, `where`).

#### Examples
| Data Type | Standard Pattern | Correct Example | Incorrect Example |
|---|---|---|---|
| Text / String | Singular noun/adjective | `full_name`, `title`, `description` | `name_string`, `titles` |
| Numeric | Quantity/Count noun | `duration_minutes`, `retry_count` | `duration`, `retries_num` |
| Score / Marks | Explicit metric | `max_score`, `marks_awarded` | `score1`, `total` |

---

### 3. Primary Key Naming

- **Rule**: Primary key columns in standard surrogate tables MUST be named `id`.
- **Rule**: Composite primary key columns in junction tables MUST use the target entity foreign key names (`<entity>_id`).

#### Examples
```sql
-- Standard Table Primary Key
CREATE TABLE questions (
    id TEXT PRIMARY KEY NOT NULL, -- Named 'id'
    title TEXT NOT NULL
);

-- Junction Table Composite Primary Key
CREATE TABLE quiz_questions (
    quiz_id TEXT NOT NULL,       -- Constituent FK 1
    question_id TEXT NOT NULL,   -- Constituent FK 2
    PRIMARY KEY (quiz_id, question_id)
);
```

---

### 4. Foreign Key Naming

- **Rule**: Foreign key columns MUST follow the pattern `<singular_referenced_table_name>_id`.
- **Rule**: If a table has multiple foreign keys referencing the same parent entity, prefix with the role/context: `<role>_<singular_referenced_table_name>_id`.

#### Examples
| Relationship | Foreign Key Column | Reference Target |
|---|---|---|
| Question -> Topic | `topic_id` | `topics.id` |
| Quiz Attempt -> Student | `student_id` | `students.user_id` |
| Review Queue -> Reviewer | `assigned_reviewer_id` | `users.id` (Teacher/Admin) |
| Content -> Author | `author_id` | `users.id` |
| Topic -> Parent Topic | `parent_topic_id` | `topics.id` (Self-referencing) |

---

### 5. Index Naming

- **Rule**: Index names MUST follow a deterministic, explicit naming structure:
  - Standard Index: `idx_<table_name>_<column_name(s)>`
  - Unique Index: `uq_<table_name>_<column_name(s)>`
- **Rule**: For composite indexes, append column names in index order, separated by `_`.

#### Examples
```sql
-- Standard single-column index
CREATE INDEX idx_users_email ON users(email);

-- Unique index
CREATE UNIQUE INDEX uq_users_phone ON users(phone);

-- Composite index matching filter query pattern
CREATE INDEX idx_questions_topic_status_difficulty 
ON questions(topic_id, status, difficulty);

-- Queue index for Workers
CREATE INDEX idx_content_jobs_status_created 
ON content_jobs(status, created_at);
```

---

### 6. Constraint Naming

- **Rule**: Explicitly named constraints MUST use standard prefixes:
  - Foreign Key Constraint: `fk_<source_table>_<target_table>`
  - Unique Constraint: `uq_<source_table>_<column_name>`
  - Check Constraint: `chk_<source_table>_<condition>`

#### Examples
```sql
CREATE TABLE subscriptions (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    billing_period TEXT NOT NULL,
    CONSTRAINT fk_subscriptions_users FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT chk_subscriptions_period CHECK (billing_period IN ('monthly', 'annual', 'lifetime'))
);
```

---

### 7. Timestamp Naming

- **Rule**: Timestamps MUST use `_at` suffix and be stored as UTC ISO 8601 strings (`TEXT`) formatted via `datetime('now')`.
- **Rule**: Every table MUST include `created_at` and `updated_at`.

#### Standard Timestamp Columns
| Column Name | Purpose | Example Value |
|---|---|---|
| `created_at` | Record creation timestamp | `2026-07-23T15:30:00Z` |
| `updated_at` | Record last modification timestamp | `2026-07-23T15:30:00Z` |
| `submitted_at` | Action timestamp (submissions) | `2026-07-23T15:35:10Z` |
| `completed_at` | Job/quiz completion timestamp | `2026-07-23T15:40:00Z` |
| `expires_at` | Subscription/token expiration | `2027-07-23T00:00:00Z` |
| `deleted_at` | Soft delete timestamp | `2026-07-23T16:00:00Z` |

---

### 8. Boolean Fields Naming

- **Rule**: Boolean columns MUST be prefixed with `is_`, `has_`, or `can_`.
- **Rule**: Stored as SQLite `INTEGER` (`0` for false, `1` for true).

#### Examples
| Intent | Correct Column Name | Stored Values | Incorrect Examples |
|---|---|---|---|
| User active state | `is_active` | `0` or `1` | `active`, `status_bool` |
| Published state | `is_published` | `0` or `1` | `published`, `isPublished` |
| Parent consent | `has_consent` | `0` or `1` | `consent_given` |
| Verification | `is_verified` | `0` or `1` | `verified_flag` |

---

### 9. Status & Enum Fields Naming

- **Rule**: Status state columns MUST be named `status` (or `<domain>_status` if multiple exist).
- **Rule**: Enum values stored in `TEXT` columns MUST be lowercase `snake_case` string literals.
- **Rule**: Must be validated via SQLite `CHECK` constraints.

#### Examples
```sql
-- Standard status column definition
CREATE TABLE review_queue (
    id TEXT PRIMARY KEY NOT NULL,
    status TEXT NOT NULL CHECK (
        status IN ('pending', 'under_review', 'approved', 'rejected', 'revision_requested')
    ) DEFAULT 'pending'
);
```

---

### 10. Audit Columns Standard

- **Rule**: Audit fields track who made modifications and from where.

#### Standard Audit Columns
| Column Name | Data Type | Description |
|---|---|---|
| `created_by` | `TEXT` | `user_id` or `agent_id` that created the row |
| `updated_by` | `TEXT` | `user_id` or `agent_id` that last modified the row |
| `actor_type` | `TEXT` | Enum: `'USER'`, `'AGENT'`, `'SYSTEM'` |
| `ip_address` | `TEXT` | Originating request client IP address |

---

### 11. Soft Delete Fields Standard

- **Rule**: Tables supporting soft deletion MUST use `deleted_at` (`TEXT` timestamp, nullable).
- **Rule**: Active queries MUST filter `WHERE deleted_at IS NULL`.
- **Rule**: Do NOT use a separate boolean `is_deleted` column if `deleted_at` exists (avoid redundant data).

#### Pattern Example
```sql
-- Soft delete active query pattern
SELECT id, title FROM notes 
WHERE topic_id = 'top-123' 
  AND deleted_at IS NULL;
```

---

### 12. Version Fields Standard

- **Rule**: Optimistic locking or revision-tracked entities MUST carry an integer `version` column starting at `1`.
- **Rule**: Incremented on every mutating write.

#### Example
```sql
CREATE TABLE questions (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
);
```

---

### 13. JSON Columns Standard

- **Rule**: Columns storing JSON objects MUST end with `_json`, `_metadata`, or `_data`.
- **Rule**: Stored as `TEXT` in D1; validated using SQLite `json_valid()` check constraints if strict structural validity is required.

#### Examples
| Column Name | Purpose | Example Payload |
|---|---|---|
| `feature_flags_json` | Feature toggles map | `{"dark_mode": true, "ai_tutor": false}` |
| `payload_metadata` | Flexible job metadata | `{"model": "gemini-1.5-pro", "tokens": 420}` |
| `before_state_json` | Audit snapshot before write | `{"status": "draft", "version": 1}` |

---

### 14. Future Naming Standards

- **Partition / Shard Discriminator**: `shard_id` or `region_code` (`TEXT`, e.g., `'AP_SOUTH_1'`).
- **Vector Reference**: `vector_id` (`TEXT`, matching Cloudflare Vectorize embedding ID).

---

## Summary Reference Table

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      NAMING CONVENTIONS QUICK SUMMARY                       │
├────────────────────┬──────────────────────┬─────────────────────────────────┤
│ Artifact           │ Casing / Format      │ Example                         │
├────────────────────┼──────────────────────┼─────────────────────────────────┤
│ Table Names        │ plural snake_case    │ `quiz_responses`, `content_jobs`│
│ Primary Keys       │ singular `id`        │ `id`                            │
│ Foreign Keys       │ `<entity>_id`        │ `student_id`, `topic_id`        │
│ Standard Indexes   │ `idx_<table>_<cols>` │ `idx_users_email`               │
│ Unique Indexes     │ `uq_<table>_<cols>`  │ `uq_users_phone`                │
│ Timestamps         │ `<verb>_at` (UTC)    │ `created_at`, `submitted_at`    │
│ Booleans           │ `is_*` / `has_*`     │ `is_active`, `has_consent`      │
│ Enum Values        │ lowercase string     │ `'pending'`, `'approved'`       │
│ JSON Columns       │ `*_json`/`*_metadata`│ `payload_metadata`              │
└────────────────────┴──────────────────────┴─────────────────────────────────┘
```

---

## Best Practices

1. **Be Consistent**: Follow these naming rules without exception across hand-written migrations and ORM schema declarations.
2. **Never Use Reserved Words**: Avoid naming columns `order`, `key`, `group`, `user`, or `index`.
3. **Use Explicit FK Column Names**: Always suffix foreign keys with `_id`.
4. **Enforce Lowercase Enums**: Always store string enum values as lowercase `snake_case` string literals in SQLite.
5. **Always Include Audit Timestamps**: Add `created_at` and `updated_at` to every table.

---

## Common Mistakes

1. **Mixed Casing**: Using `camelCase` in TypeScript and accidentally passing camelCase properties directly into raw SQL queries.
2. **Singular Table Names**: Naming a table `question` instead of `questions`.
3. **Redundant Boolean + Timestamp**: Having both `is_deleted` (boolean) and `deleted_at` (timestamp) on the same table.
4. **Vague FK Names**: Naming a foreign key `target` or `parent` instead of `target_question_id` or `parent_topic_id`.

---

## Code & Architecture Examples

### Canonical Table Definition Example

```sql
-- Complete example demonstrating all naming conventions
CREATE TABLE review_queue (
    id TEXT PRIMARY KEY NOT NULL,
    content_id TEXT NOT NULL,
    content_type TEXT NOT NULL CHECK (content_type IN ('question', 'note', 'study_material')),
    assigned_reviewer_id TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
    status TEXT NOT NULL CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'revision_requested')) DEFAULT 'pending',
    reviewer_notes TEXT,
    review_round INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    metadata_json TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    deleted_at TEXT,
    CONSTRAINT fk_review_queue_reviewer FOREIGN KEY (assigned_reviewer_id) REFERENCES users(id)
);

-- Indexing adhering to standard
CREATE INDEX idx_review_queue_reviewer_status_priority 
ON review_queue(assigned_reviewer_id, status, priority);

CREATE INDEX idx_review_queue_content 
ON review_queue(content_id, content_type);
```

---

## Future Enhancements

- **Linter Automation**: Integrating a custom SQL migration linter into CI/CD pipelines to automatically reject pull requests containing non-compliant database object names.

---

## References

- [SQLite Keyword List](https://www.sqlite.org/lang_keywords.html)
- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Padhaku-Core Key Strategy](./key-strategy.md)
- [Padhaku-Core Entity Overview](./entity-overview.md)
