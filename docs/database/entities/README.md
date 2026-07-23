# Master Entity Specifications Directory — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-entity%20specifications-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This directory contains the **Implementation-Ready Entity Specifications** for every database entity in **Padhaku-Core**. Each entity specification document provides complete column definitions, data types, nullability rules, validation criteria, business rules, lifecycle state machines, security considerations, and sample JSON records.

These specifications are detailed enough that an engineer or automated agent can generate exact SQLite D1 SQL migration schemas without ambiguity.

---

## Master Entity Inventory by Domain

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       MASTER ENTITY INVENTORY (47 ENTITIES)                 │
├─────────────────┬─────────────────────────────┬─────────────────────────────┤
│ Domain          │ Entity Specification File   │ Core Purpose & Description  │
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Identity**    │ [users.md](./users.md)       │ Root user account identity  │
│                 │ [roles.md](./roles.md)       │ RBAC access role definitions│
│                 │ [permissions.md](./permissions.md) │ Fine-grained permissions  │
│                 │ [sessions.md](./sessions.md) │ Auth sessions & refresh tokens│
│                 │ [api_keys.md](./api_keys.md) │ Developer & service API keys│
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Academics**   │ [universities.md](./universities.md) │ Academic boards & universities│
│                 │ [colleges.md](./colleges.md) │ Affiliated institutes/colleges│
│                 │ [programs.md](./programs.md) │ Degree & prep program tracks│
│                 │ [branches.md](./branches.md) │ Academic streams & branches │
│                 │ [semesters.md](./semesters.md) │ Academic terms & grade levels│
│                 │ [subjects.md](./subjects.md) │ Top-level course subjects   │
│                 │ [teachers.md](./teachers.md) │ Educator profile extensions │
│                 │ [students.md](./students.md) │ Learner profile extensions  │
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Content**     │ [notes.md](./notes.md)       │ Long-form markdown notes    │
│                 │ [note_versions.md](./note_versions.md) │ Historical note versions  │
│                 │ [assignments.md](./assignments.md) │ Assignment task containers  │
│                 │ [assignment_files.md](./assignment_files.md) │ Attachment PDF references │
│                 │ [dpp_sheets.md](./dpp_sheets.md) │ Daily Practice Problem sheets│
│                 │ [current_affairs.md](./current_affairs.md) │ Daily exam news digests  │
│                 │ [magazines.md](./magazines.md) │ Monthly PDF digest editions │
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Assessment**  │ [quizzes.md](./quizzes.md)   │ Timed assessment containers │
│                 │ [quiz_questions.md](./quiz_questions.md) │ Atomic question items      │
│                 │ [question_options.md](./question_options.md) │ MCQ response candidate options│
│                 │ [quiz_attempts.md](./quiz_attempts.md) │ Student quiz execution sessions│
│                 │ [answers.md](./answers.md)   │ Item-level student responses│
│                 │ [results.md](./results.md)   │ Materialized scorecards & ranks│
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **AI**          │ [ai_jobs.md](./ai_jobs.md)   │ Background worker job queue │
│                 │ [ai_generations.md](./ai_generations.md) │ LLM prompt & token logs   │
│                 │ [prompt_templates.md](./prompt_templates.md) │ Versioned prompt instructions│
│                 │ [review_queue.md](./review_queue.md) │ Human review approval queue │
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Gamification**│ [xp_ledger.md](./xp_ledger.md) │ Transactional XP points log │
│                 │ [badges.md](./badges.md)     │ Achievement badge definitions│
│                 │ [achievements.md](./achievements.md) │ Unlocked student badges   │
│                 │ [streaks.md](./streaks.md)   │ Materialized streak state   │
│                 │ [leaderboard_snapshots.md](./leaderboard_snapshots.md) │ Pre-computed rank snapshots│
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Notifications**│ [notifications.md](./notifications.md) │ In-app user notifications │
│                 │ [notification_logs.md](./notification_logs.md) │ Multi-channel dispatch logs│
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Storage**     │ [uploaded_files.md](./uploaded_files.md) │ File metadata registry    │
│                 │ [r2_objects.md](./r2_objects.md) │ Physical R2 object mappings │
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Analytics**   │ [analytics_events.md](./analytics_events.md) │ Product usage telemetry events│
│                 │ [search_history.md](./search_history.md) │ Search query execution logs │
│                 │ [page_views.md](./page_views.md) │ Web/app screen navigation logs│
├─────────────────┼─────────────────────────────┼─────────────────────────────┤
│ **Administration**│ [audit_logs.md](./audit_logs.md) │ System mutation audit log   │
│                 │ [activity_logs.md](./activity_logs.md) │ User activity feed events   │
│                 │ [system_settings.md](./system_settings.md) │ Dynamic runtime settings    │
│                 │ [bookmarks.md](./bookmarks.md) │ User saved content bookmarks│
│                 │ [saved_content.md](./saved_content.md) │ Mobile offline package state│
└─────────────────┴─────────────────────────────┴─────────────────────────────┘
```

---

## Guidelines for Maintaining Entity Specifications

1. **Standard Structure Required**: Every entity file under `docs/database/entities/` must maintain all 10 standard sections:
   - Overview
   - Purpose
   - Business Responsibilities
   - Columns (Table: Name, Type, Nullable, Default, Validation Rules, Description)
   - Relationships (Primary Key, Foreign Keys, Unique Constraints, Indexes)
   - Business Rules
   - Lifecycle (Creation, Update, Review, Archive, Restore, Deletion)
   - Security Considerations
   - Future Expansion
   - Example Record (JSON)

2. **No Code / No SQL in Entity Specs**: Entity specification files define business specifications and data structures conceptually. Keep SQL code confined to `migrations/` files.

3. **Align Column Types with SQLite D1**: Use standard D1 SQLite column types: `TEXT` (strings, ISO timestamps, UUIDs), `INTEGER` (integers, booleans `0/1`), `REAL` (floating point metrics).

---

## Related Documents

- [Database Blueprint (README)](../README.md)
- [Entity Relationship Matrix](../entity-relationship-matrix.md)
- [Database Domain Architecture](../domains.md)
- [Primary Key Strategy](../key-strategy.md)
- [Database Naming Conventions](../naming-conventions.md)
- [Cloudflare D1 Guidelines](../cloudflare-d1-guidelines.md)
