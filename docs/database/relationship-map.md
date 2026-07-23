# Relationship Map

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-data%20model-blue)

## Overview

This document describes the relationships between all major entity groups in Padhaku-Core. Relationships are described in plain English, with cardinalities, and visualized as a Mermaid entity-relationship diagram. Column-level details are intentionally omitted — this is a structural map, not a schema definition.

For entity attribute details, see [Entity Overview](./entity-overview.md).

---

## Relationship Principles

The following conventions apply throughout this document:

| Symbol | Meaning |
|---|---|
| `||--o{` | One-to-many (one record on the left relates to zero or many on the right) |
| `||--||` | One-to-one (exactly one on each side) |
| `}o--o{` | Many-to-many (resolved via a junction entity) |
| `||--o|` | One-to-zero-or-one (optional one-to-one) |

All many-to-many relationships are resolved through explicit **junction entities** rather than array columns, maintaining normalized relational integrity within D1.

---

## Relationship Descriptions

### User → Platform (Product Enrollment)

- One **user** may be enrolled in **many products** via `product_users`.
- One **product** has **many enrolled users**.
- This is a many-to-many relationship resolved through `product_users`.
- Each `product_users` record carries an independent role, enrollment date, and active status — a teacher on Padhaku Portal might be a student on an AI Tutor product.

### User → Profile Extension (Specialization)

- One **user** has **zero or one** `students` profile.
- One **user** has **zero or one** `teachers` profile.
- One **user** has **zero or one** `admins` profile.
- One **user** has **zero or one** `parents` profile.
- These are optional one-to-one extensions. A user may hold multiple profiles (e.g., a teacher-student), but most users have a single role.

### User → Subscription

- One `product_users` record (enrollment) has **zero or one** active `subscriptions`.
- Subscriptions are scoped to a specific product enrollment — not the user globally.

### Parent → Student (Guardian Link)

- One **parent** is linked to **one or more students** (their children).
- One **student** may have **one or more parents/guardians** linked.
- This is a many-to-many relationship resolved through a junction entity.

### Knowledge Hierarchy (Taxonomy)

- One **subject** contains **many topics**.
- One **topic** contains **many subtopics**.
- One **curriculum map** contains **many syllabus chapters**.
- One **syllabus chapter** references **one topic** and optionally **one subtopic**.
- Topics may have **prerequisite** topics (self-referencing, many-to-many via junction).

### Content → Knowledge (Tagging)

- One **question** references **one subject**, **one topic**, and **one subtopic**.
- One **note** references **one subject** and **one topic** (subtopic is optional).
- One **study material** references **one subject** and optionally **one topic**.
- One **DPP sheet** is associated with a **subject** and optionally a **topic**.

### Content → Teacher (Authorship)

- One **teacher** creates **many questions**, **many notes**, and **many assignments**.
- One **question** has **one primary author** (teacher or AI agent).
- Notes and study materials support **multiple co-authors** via a junction entity.

### Assignment / Quiz → Questions (Composition)

- One **assignment** contains **many questions** (ordered, via a junction entity carrying position and marks).
- One **quiz** contains **many questions** (ordered, via a junction entity carrying position and marks).
- One **DPP sheet** contains **many questions** (ordered, via a junction entity).
- One **question** may appear in **many assignments**, **many quizzes**, and **many DPP sheets**.

### Content → Pipeline (Lifecycle)

- One content entity (question, note, study material, etc.) triggers **many `content_jobs`** over its lifetime (one per significant update).
- One content entity has **zero or one** active `review_queue` entry (only one active review at a time).
- One content entity accumulates **many `revision_history`** records (one per saved change).

### Pipeline → Review (Review Workflow)

- One **review queue entry** is assigned to **one reviewer** (teacher or admin).
- One **reviewer** may have **many review queue entries** assigned simultaneously.
- A review queue entry progresses through statuses: pending → under_review → approved/rejected/revision_requested.
- A rejected or revision-requested entry may re-enter the queue as a new round.

### Assessment → User + Content

- One **student** makes **many quiz attempts**.
- One **quiz attempt** records **many quiz responses** (one per question in the quiz).
- One **quiz response** references **one question**.
- One **student** has **many assignment submissions** (one per assignment they were assigned).
- One **student** + one **topic** → **one `progress_tracking`** record (upserted on activity).
- One **student** accumulates **many `scores`** records across all assessment contexts.

### System → Audit Log

- Every **mutating action** across any entity group generates **one `audit_log`** entry.
- Audit log entries reference the actor (user, admin, or agent) and the entity affected.
- Audit log is append-only — no updates or deletes in D1; older entries are archived to R2.

---

## Entity Relationship Diagram

The following Mermaid ER diagram shows the major entities and their relationships. Column definitions are excluded by design — this is a structural overview only.

```mermaid
erDiagram
    users ||--o| students : "has profile"
    users ||--o| teachers : "has profile"
    users ||--o| admins : "has profile"
    users ||--o| parents : "has profile"
    users ||--o{ product_users : "enrolled in"
    products ||--o{ product_users : "enrolls"
    product_users ||--o| subscriptions : "has subscription"

    parents }o--o{ students : "guardian of"

    subjects ||--o{ topics : "contains"
    topics ||--o{ subtopics : "contains"
    curriculum_maps ||--o{ syllabus_chapters : "defines"
    syllabus_chapters }o--|| topics : "references"

    subjects ||--o{ questions : "categorizes"
    topics ||--o{ questions : "categorizes"
    subtopics ||--o{ questions : "categorizes"
    subjects ||--o{ notes : "categorizes"
    topics ||--o{ notes : "categorizes"
    subjects ||--o{ study_materials : "categorizes"

    teachers ||--o{ questions : "authors"
    teachers ||--o{ notes : "authors"
    teachers ||--o{ assignments : "creates"

    assignments }o--o{ questions : "contains"
    quizzes }o--o{ questions : "contains"
    dpp_sheets }o--o{ questions : "contains"

    questions ||--o{ content_jobs : "triggers"
    notes ||--o{ content_jobs : "triggers"
    study_materials ||--o{ content_jobs : "triggers"

    questions ||--o| review_queue : "queued for review"
    notes ||--o| review_queue : "queued for review"
    review_queue }o--|| teachers : "assigned to"

    questions ||--o{ revision_history : "tracks changes"
    notes ||--o{ revision_history : "tracks changes"

    students ||--o{ quiz_attempts : "makes"
    quizzes ||--o{ quiz_attempts : "receives"
    quiz_attempts ||--o{ quiz_responses : "contains"
    questions ||--o{ quiz_responses : "answered in"

    students ||--o{ assignment_submissions : "submits"
    assignments ||--o{ assignment_submissions : "receives"

    students ||--o{ progress_tracking : "has"
    topics ||--o{ progress_tracking : "tracks"

    students ||--o{ scores : "earns"
    users ||--o{ notifications : "receives"
    users ||--o{ audit_log : "actor in"
```

---

## Cross-Domain Relationship Summary

The following table summarizes key cross-group relationships for quick reference:

| From Group | To Group | Relationship | Type |
|---|---|---|---|
| Users | Platform | Enrolled via `product_users` | Many-to-many |
| Users | Assessment | Students make quiz attempts and submissions | One-to-many |
| Knowledge | Content | Content is tagged to subjects, topics, subtopics | Many-to-one |
| Content | Pipeline | Content mutations trigger jobs and review | One-to-many |
| Pipeline | Users | Review assigned to teachers/admins | Many-to-one |
| Assessment | Knowledge | Progress tracked per topic per student | Many-to-one |
| All groups | Pipeline (`audit_log`) | All mutations logged | One-to-many |

---

## Design Decisions

### Why No Array Columns for Multi-Valued Relationships?

D1 (SQLite) supports JSON columns, which could theoretically store arrays of references. However, Padhaku-Core uses explicit junction entities for all multi-valued relationships because:

1. **Queryability** — Junction rows can be indexed, filtered, and joined. JSON arrays cannot be efficiently queried at the row level.
2. **Integrity** — Junction rows can carry foreign key constraints; JSON arrays cannot enforce referential integrity.
3. **Auditability** — Additions and removals to a junction table generate discrete, auditable rows.

### Why Is `progress_tracking` a Separate Entity?

Progress data could theoretically be derived by aggregating `quiz_responses` and `assignment_submissions`. However, materialized progress tracking is preferred because:

- Aggregation queries over millions of assessment rows are expensive at read time.
- Progress is updated incrementally (upsert on activity), making it cheap to maintain.
- It enables fast rendering of progress dashboards without full aggregation scans.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Database Domain Architecture](./domains.md)
- [Entity Overview](./entity-overview.md)
- [Primary Key Strategy](./key-strategy.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Indexing Strategy](./indexing-strategy.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Audit Strategy](./audit-strategy.md)
- [Multi-Platform Support](./multi-platform-support.md)
- [Future Expansion](./future-expansion.md)

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Mermaid ER Diagram Syntax](https://mermaid.js.org/syntax/entityRelationshipDiagram.html)

