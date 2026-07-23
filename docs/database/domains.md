# Database Domain Architecture — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-domain%20architecture-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1-orange)

## Overview

This document presents the **Domain-Driven Database Architecture** for **Padhaku-Core**. Padhaku-Core structures its data architecture around explicit, loosely coupled, domain-driven boundaries. Each logical domain represents a cohesive area of capability within the Padhaku Education Ecosystem, defining the scope, responsibilities, entity boundaries, and cross-domain data dependencies.

While all core metadata is co-located within Cloudflare D1 to leverage edge performance and relational integrity, domain boundaries are strictly enforced conceptually and architecturally to prevent tight coupling, simplify future micro-database refactoring (e.g., progressive database isolation per domain/product), and facilitate autonomous AI agent operations.

---

## Purpose

The purpose of this document is to:
1. Establish a single authoritative map of all database domains in Padhaku-Core.
2. Define the explicit boundaries, responsibilities, and entity memberships for every domain.
3. Document cross-domain relationship patterns, data dependencies, and boundary rules.
4. Guide database schema growth, ensuring new tables align with domain principles.
5. Highlight domain-specific best practices and common anti-patterns to prevent data degradation over time.

---

## Scope

This document applies to all database entities and relationships across the Padhaku Education Ecosystem, including **Padhaku Portal** (higher education), **Padhaku Juniors** (K-12), and future platform vertical expansions (Competitive Exams, Government Exams, AI Tutor, Placement Prep, Coding Platform).

---

## Architecture Notes

### Domain Isolation & Bounded Contexts
Each domain operates as a **Bounded Context** under Domain-Driven Design (DDD) principles:
- Entities inside a domain own their state and lifecycle.
- Cross-domain references occur exclusively via explicit foreign keys (IDs) or junction tables.
- No domain may directly mutate another domain's internal entities outside established operational contracts.
- High-volume event data (e.g., Analytics, Raw Audit Logs) is decoupled from core transactional domains and tiered out to Cloudflare R2 or dedicated event streams.

### Domain Topology Overview

```
                          ┌──────────────────────────┐
                          │     Identity Domain      │
                          └────────────┬─────────────┘
                                       │
            ┌──────────────────────────┼──────────────────────────┐
            ▼                          ▼                          ▼
 ┌────────────────────┐     ┌────────────────────┐     ┌────────────────────┐
 │  Academics Domain  │     │ Platform / Product │     │ Admin Domain       │
 └──────────┬─────────┘     └──────────┬─────────┘     └────────────────────┘
            │                          │
            ▼                          ▼
 ┌────────────────────┐     ┌────────────────────┐     ┌────────────────────┐
 │   Content Domain   │     │ Notifications Dom. │     │ Gamification Dom.  │
 └──────────┬─────────┘     └────────────────────┘     └────────────────────┘
            │
 ┌──────────┴─────────┬──────────────────────────┐
 ▼                    ▼                          ▼
┌──────────────────┐ ┌────────────────────┐ ┌────────────────────┐
│ Review System    │ │ Assessment Domain  │ │ Storage Domain     │
└──────────┬───────┘ └──────────┬─────────┘ └────────────────────┘
           │                    │
           ▼                    ▼
┌──────────────────┐ ┌────────────────────┐ ┌────────────────────┐
│    AI Domain     │ │ Analytics Domain   │ │ Future Products    │
└──────────────────┘ └────────────────────┘ └────────────────────┘
```

---

## Domain Definitions

---

### 1. Identity Domain

#### Purpose
Manages user identity, authentication profile extensions, actor roles, guardian relationships, and credential metadata across the entire Padhaku platform ecosystem.

#### Responsibilities
- Centralized user account identity (single sign-on across all Padhaku products).
- Role-specific profile extensions (`students`, `teachers`, `admins`, `parents`).
- Parent-student (guardian-to-child) relationship mapping for Padhaku Juniors.
- Verification status, account lifecycle states, and security profile tracking.

#### Entities
- `users`: Core account identity (email, phone, security status, status flags).
- `students`: Learner profile extension (class/year, target exam, board/university, streak count, subscription tier).
- `teachers`: Educator profile extension (subjects taught, institution affiliation, verification tier, bio).
- `admins`: Platform administrative profile extension (admin role, access scope, 2FA status).
- `parents`: Guardian profile extension (linked child accounts, notification preferences, parental consent flags).
- `parent_student_links`: Junction table linking parents to children with guardian permissions.

#### Relationships
- `users` (1) ── (0..1) `students`
- `users` (1) ── (0..1) `teachers`
- `users` (1) ── (0..1) `admins`
- `users` (1) ── (0..1) `parents`
- `parents` (1) ── (0..*) `parent_student_links` (0..*) ── (1) `students`

#### Dependencies
- None (Root Foundation Domain).

#### Future Expansion
- Federated identity providers (OAuth2 / OIDC links for Google, Apple).
- Institutional Single Sign-On (SAML 2.0 / LTI 1.3 integrations for partner schools and universities).
- Fine-grained RBAC/ABAC permission matrix tables.

#### Best Practices
- Keep core identity (`users`) agnostic of product-specific business logic.
- Use explicit 1-to-1 extension tables for role data rather than polymorphic null-heavy columns.

#### Common Mistakes
- Storing student academic progress inside the `users` table.
- Hardcoding user roles as string enums on `users` without profile extension tables.

---

### 2. Academics Domain

#### Purpose
Defines the taxonomic backbone of academic knowledge, curriculum structures, subject hierarchies, and exam mapping standards.

#### Responsibilities
- Maintaining canonical subject, topic, and subtopic hierarchies.
- Mapping educational boards, standards, and competitive exam syllabi.
- Establishing topic dependency graphs (prerequisite subtopics).
- Serves as standard tagging target for Content and Assessment domains.

#### Entities
- `subjects`: Top-level academic disciplines (Physics, Chemistry, Mathematics).
- `topics`: Major chapters or units within a subject.
- `subtopics`: Granular concepts within a topic.
- `topic_prerequisites`: Self-referencing junction mapping topic/subtopic prerequisites.
- `curriculum_maps`: Board/exam-specific syllabus structure definitions (e.g., JEE Main 2026, CBSE Class 12).
- `syllabus_chapters`: Chapter mappings tied to curriculum maps and topics.

#### Relationships
- `subjects` (1) ── (0..*) `topics` (1) ── (0..*) `subtopics`
- `topics` (1) ── (0..*) `topic_prerequisites` (0..*) ── (1) `topics`
- `curriculum_maps` (1) ── (0..*) `syllabus_chapters` (0..*) ── (1) `topics`

#### Dependencies
- None (Primary Reference Data Domain).

#### Future Expansion
- Dynamic Knowledge Graph nodes and edges for adaptive learning paths.
- Skill and competency ontology mapping (Blooms taxonomy levels per subtopic).

#### Best Practices
- Heavily cache Academics reference data at the edge via Cloudflare KV (read-heavy, write-rare).
- Use numerical ordering indices for sequential syllabus display.

#### Common Mistakes
- Deleting academic taxonomy entities that have active content attached.
- Coupling curriculum structures directly to specific product implementations.

---

### 3. Content Domain

#### Purpose
Stores, organizes, and versions all educational content items including questions, study notes, assignments, quizzes, and practice problem sets.

#### Responsibilities
- Multi-format educational content management (MCQs, subjective notes, video references).
- Content attribution and author tracking (teachers or AI agents).
- Aggregating content collections into assignments, quizzes, and Daily Practice Problem (DPP) sheets.
- Maintaining content metadata (difficulty, target product, review status).

#### Entities
- `questions`: Atomic question items (body, options, solution, difficulty, type).
- `notes`: Long-form study material and markdown notes.
- `study_materials`: Reference files, video metadata, and PDF links.
- `assignments`: Task collections created for batches or students.
- `assignment_questions`: Ordered junction mapping questions to assignments.
- `quizzes`: Timed assessment containers with scoring rules.
- `quiz_questions`: Ordered junction mapping questions to quizzes with score weights.
- `dpp_sheets`: Daily Practice Problem sheet containers.
- `dpp_questions`: Ordered junction mapping questions to DPP sheets.

#### Relationships
- `questions` / `notes` / `study_materials` (0..*) ── (1) `subjects` / `topics` / `subtopics` (Academics)
- `teachers` (1) ── (0..*) `questions` / `notes` / `assignments` (Identity)
- `assignments` (1) ── (0..*) `assignment_questions` (0..*) ── (1) `questions`
- `quizzes` (1) ── (0..*) `quiz_questions` (0..*) ── (1) `questions`
- `dpp_sheets` (1) ── (0..*) `dpp_questions` (0..*) ── (1) `questions`

#### Dependencies
- `Identity Domain` (Authorship references).
- `Academics Domain` (Taxonomic categorization).

#### Future Expansion
- Dynamic multi-language localized content variants.
- Versioned question banks with automated difficulty recalibration based on student analytics.

#### Best Practices
- Ensure content entities are tagged with `product_id` for multi-platform scoping.
- Separate question metadata from candidate responses (`quiz_responses`).

#### Common Mistakes
- Embedding question option lists as unstructured un-indexed JSON strings when normalization is required for grading.
- Hard-deleting content items referenced in historical quiz attempts.

---

### 4. Assessment Domain

#### Purpose
Captures real-time student evaluation data, quiz attempts, question-level responses, assignment submissions, performance scores, and topic-level progress.

#### Responsibilities
- Recording student interactions with quizzes and assignments.
- Storing timing, confidence levels, and raw responses per question.
- Maintaining materialized student learning progress per topic for instant dashboard rendering.
- Aggregating performance scores for leaderboards and progress analytics.

#### Entities
- `quiz_attempts`: Instance of a student taking a quiz (status, timing, total score).
- `quiz_responses`: Granular response per question within an attempt (selected option, time taken, score earned).
- `assignment_submissions`: Student submission state for assignments (submission link, status, score, grade feedback).
- `progress_tracking`: Materialized mastery tracker per student per topic (questions attempted, accuracy, mastery stage).
- `scores`: Historical score records across all assessment contexts.

#### Relationships
- `students` (1) ── (0..*) `quiz_attempts` (1) ── (0..*) `quiz_responses` (0..*) ── (1) `questions`
- `students` (1) ── (0..*) `assignment_submissions` (0..*) ── (1) `assignments`
- `students` (1) + `topics` (1) ── (1) `progress_tracking`

#### Dependencies
- `Identity Domain` (`students`).
- `Content Domain` (`quizzes`, `assignments`, `questions`).
- `Academics Domain` (`topics`).

#### Future Expansion
- Adaptive testing state persistence (Item Response Theory parameters per student response).
- Real-time proctoring event logs and focus metrics.

#### Best Practices
- Design `quiz_responses` as an write-optimized table with minimal indexes.
- Upsert `progress_tracking` asynchronously to prevent blocking quiz submission response loops.

#### Common Mistakes
- Dynamically computing overall student topic mastery via full table scans on `quiz_responses` on every page load.
- Omitting attempt numbers or submission timestamps.

---

### 5. AI Domain

#### Purpose
Orchestrates background AI operations, automated content generation, embedding workflows, semantic search indexes, and autonomous agent tasks (Hermes agent system).

#### Responsibilities
- Tracking AI processing jobs triggered by content creation or updates.
- Managing agent activity logs, prompt execution contexts, and model response metadata.
- Interfacing with Cloudflare Vectorize for 768-dimension semantic embeddings and duplicate detection.

#### Entities
- `content_jobs`: Background AI job queue (job type, status, worker/agent ID, payload, retries).
- `ai_agent_executions`: Log of autonomous agent actions, tool calls, and model tokens used.
- `ai_generation_requests`: Prompts, parameters, and outputs for AI-assisted question/note generation.
- `vector_index_sync`: Tracking synchronization status between D1 content and Cloudflare Vectorize embeddings.

#### Relationships
- `content_jobs` (0..*) ── (1) Content Entities (`questions`, `notes`, `study_materials`).
- `ai_agent_executions` (0..*) ── (1) `content_jobs` or `users`.

#### Dependencies
- `Content Domain`.
- `Identity Domain` (for agent/user attribution).

#### Future Expansion
- Multi-agent orchestration state graphs (LangGraph/Hermes multi-step execution persistence).
- AI prompt template versioning and A/B test outcome metrics.

#### Best Practices
- Store large LLM prompt/completion payloads in Cloudflare R2 and reference them via R2 key in D1.
- Treat `content_jobs` as an idempotent job queue with explicit retry counters.

#### Common Mistakes
- Storing vector embeddings directly inside SQLite TEXT columns instead of Cloudflare Vectorize.
- Polling `content_jobs` without index support on `(status, created_at)`.

---

### 6. Review System Domain

#### Purpose
Provides human-in-the-loop quality control, peer review, revision tracking, and approval workflows for all educational content.

#### Responsibilities
- Routing newly created or AI-generated content into reviewer queues.
- Capturing reviewer feedback, approval/rejection decisions, and revision notes.
- Maintaining an immutable version history of all content modifications for rollback and auditability.

#### Entities
- `review_queue`: Active review tasks assigned to teachers or admins (priority, status, reviewer ID, round).
- `review_feedback`: Detailed reviewer comments, feedback tags, and line-item corrections.
- `revision_history`: Immutable full snapshot log of content entity changes (version number, author, snapshot payload).

#### Relationships
- `review_queue` (0..1) ── (1) Content Entities (`questions`, `notes`).
- `review_queue` (1) ── (0..*) `review_feedback`.
- `review_queue` (0..*) ── (1) `teachers` / `admins` (Reviewer).
- `revision_history` (0..*) ── (1) Content Entities.

#### Dependencies
- `Content Domain`.
- `Identity Domain` (`teachers`, `admins`).

#### Future Expansion
- Multi-stage peer review workflows (e.g., SME review -> Language Editor review -> Legal compliance check).
- Reviewer SLA tracking and automated work redistribution.

#### Best Practices
- Ensure `revision_history` snapshot writes are executed within the same atomic batch transaction as content updates.
- Keep active review queue separate from historical review logs.

#### Common Mistakes
- Overwriting content directly without persisting a `revision_history` snapshot.
- Allowing unapproved content to bypass `review_queue` directly to published status in production.

---

### 7. Notifications Domain

#### Purpose
Handles multi-channel communication delivery, reminder scheduling, push notifications, and user notification preference management.

#### Responsibilities
- Storing in-app notification state (read/unread, click action deep links).
- Queueing outgoing notifications across channels (in-app, push, email, SMS).
- Managing delivery status, channel dispatches, and user notification preference masks.

#### Entities
- `notifications`: In-app notification messages assigned to users (type, title, body, deep link, read status).
- `notification_dispatches`: Delivery state tracking per channel (push, email, SMS) and gateway response code.
- `notification_preferences`: User channel preference settings (daily digest, quiz alerts, parent updates).

#### Relationships
- `users` (1) ── (0..*) `notifications` (1) ── (0..*) `notification_dispatches`
- `users` (1) ── (0..1) `notification_preferences`

#### Dependencies
- `Identity Domain` (`users`).

#### Future Expansion
- Automated batching and smart frequency capping algorithms to avoid user notification fatigue.
- Rich interactive push notification payload state management.

#### Best Practices
- Enforce strict retention policies on `notifications` (purge or archive in-app notifications older than 30 days).
- Index `notifications` on `(user_id, is_read, created_at)` for sub-millisecond inbox queries.

#### Common Mistakes
- Keeping millions of read notification logs indefinitely in hot D1 storage.
- Synchronously blocking API worker responses while calling external email/push gateways.

---

### 8. Storage Domain

#### Purpose
Governs object storage metadata, Cloudflare R2 file mappings, media assets, uploads, and download access security.

#### Responsibilities
- Mapping D1 database entities to raw media files stored in Cloudflare R2 (PDFs, video streams, audio, images).
- Storing file metadata (MIME type, byte size, checksum, storage bucket, R2 object key).
- Tracking upload sessions, presigned URL access grants, and file lifecycle policies.

#### Entities
- `file_objects`: Central file metadata registry (R2 object key, bucket name, original filename, file size, mime_type, hash).
- `entity_attachments`: Generic attachment mapping linking `file_objects` to domain entities (`notes`, `questions`, etc.).
- `upload_sessions`: Pending chunked upload session state and presigned URL token validation.

#### Relationships
- `file_objects` (1) ── (0..*) `entity_attachments` (0..*) ── (1) Domain Entities.
- `users` (1) ── (0..*) `file_objects` (Uploader attribution).

#### Dependencies
- `Identity Domain`.
- All domains requiring file asset attachments.

#### Future Expansion
- Automatic media transcoding pipeline tracking (HLS video stream chunk metadata in R2).
- Automatic image thumbnail generation and WebP variant tracking.

#### Best Practices
- Store only file metadata and R2 object keys in D1 — NEVER binary file blobs.
- Enforce cryptographic hashes (SHA-256) on `file_objects` for deduplication and integrity verification.

#### Common Mistakes
- Storing raw base64 encoded media strings in D1 database text columns.
- Hardcoding direct public R2 URLs without presigned URL token security mapping.

---

### 9. Analytics Domain

#### Purpose
Aggregates platform usage telemetry, study session durations, feature usage metrics, and business intelligence indicators.

#### Responsibilities
- Capturing aggregate usage trends, daily active user (DAU) summaries, and feature interaction counters.
- Storing pre-computed cohort metrics for administrative dashboards.
- Offloading event-level raw telemetry streams to Cloudflare R2 for long-term analytical query engines.

#### Entities
- `daily_active_metrics`: Pre-aggregated daily student activity stats (study duration, quizzes completed, streaks).
- `product_usage_summaries`: Aggregate monthly metrics per Padhaku product vertical.
- `cohort_retention`: Weekly/monthly user cohort retention summaries.

#### Relationships
- `products` (1) ── (0..*) `product_usage_summaries`
- `students` (1) ── (0..*) `daily_active_metrics`

#### Dependencies
- `Identity Domain`.
- `Platform Domain`.

#### Future Expansion
- Integration with Cloudflare Analytics Engine or external Data Warehouses (BigQuery / ClickHouse) via R2 export.
- AI-driven drop-off risk prediction scores per student cohort.

#### Best Practices
- Keep D1 analytics entities strictly summarized/aggregated; stream raw clickstream logs to R2.
- Compute daily summaries using automated background scheduled cron Workers during low-traffic windows.

#### Common Mistakes
- Attempting real-time analytical aggregation across un-indexed event tables during live student API calls.
- Mixing operational transactional state with analytical time-series logs.

---

### 10. Administration Domain

#### Purpose
Enforces platform operational governance, admin auditing, feature flag configuration, system settings, and multi-platform tenancy policies.

#### Responsibilities
- Platform-wide feature flag configuration and dynamic operational toggles.
- System-wide immutable audit logging for security, compliance, and regulatory traceability.
- Multi-product registry and enrollment management (`products`, `product_users`, `subscriptions`).

#### Entities
- `products`: Platform vertical registry (Padhaku Portal, Padhaku Juniors, etc.).
- `product_users`: Multi-product enrollment junction linking users to products with specific roles.
- `subscriptions`: User/Product subscription lifecycle (plan, status, billing dates, gateway reference).
- `feature_flags`: Dynamic feature flags and targeting rules per product or environment.
- `system_settings`: Platform runtime settings and configuration parameters.
- `audit_log`: System-wide immutable security and mutation log (actor, action, target entity, before/after snapshots).

#### Relationships
- `products` (1) ── (0..*) `product_users` (0..*) ── (1) `users` (Identity)
- `product_users` (1) ── (0..1) `subscriptions`
- `users` (1) ── (0..*) `audit_log`

#### Dependencies
- `Identity Domain`.

#### Future Expansion
- Role-Based Access Control (RBAC) fine-grained permission assignment matrix.
- Automated compliance data residency & data retention execution policies.

#### Best Practices
- Ensure `audit_log` is strictly write-only in D1 and archived to Cloudflare R2 after 90 days (hot/cold tiering).
- Cache `feature_flags` and `system_settings` in Cloudflare KV with zero-latency edge invalidation.

#### Common Mistakes
- Allowing API endpoints to update `audit_log` records or lacking PII stripping on audit snapshots.
- Missing `product_id` discriminator context on multi-platform tenant queries.

---

### 11. Gamification Domain

#### Purpose
Drives student engagement, learning habits, streak preservation, achievement badges, and reward point balances.

#### Responsibilities
- Calculating and maintaining daily learning streaks and freeze protection mechanisms.
- Awarding achievement badges based on learning milestones (e.g., 50 quizzes completed, 10-day streak).
- Tracking reward points (Padhaku Coins) and redemption activity.

#### Entities
- `streaks`: Student streak counters, current streak length, longest streak, last active date, streak freezes available.
- `badges`: Platform achievement badge definitions (name, icon, trigger criteria, points value).
- `student_badges`: Junction recording badges unlocked by students (unlocked at timestamp).
- `point_ledger`: Transactional log of points earned or spent (amount, transaction context, reason).

#### Relationships
- `students` (1) ── (0..1) `streaks`
- `students` (1) ── (0..*) `student_badges` (0..*) ── (1) `badges`
- `students` (1) ── (0..*) `point_ledger`

#### Dependencies
- `Identity Domain` (`students`).
- `Assessment Domain` (Triggers badge unlocks and streak updates).

#### Future Expansion
- Seasonal student leaderboards and peer competition challenges.
- Avatar customization unlocked via gamification points.

#### Best Practices
- Perform streak updates atomically when students submit daily practice or quiz attempts.
- Use transactional ledger model (`point_ledger`) for point balances rather than arbitrary column increments without audit capability.

#### Common Mistakes
- Recalculating streak state on every request instead of updating the materialized `streaks` record.
- Failing to handle timezone boundaries when evaluating daily streak continuity.

---

### 12. Future Products Domain

#### Purpose
Reserves architectural space and data modeling patterns for upcoming Padhaku platform expansions.

#### Responsibilities
- Facilitating seamless addition of new vertical product entities without breaking core identity or content models.
- Standardizing product expansion schemas (e.g., Coding Platform submission runners, UPSC essay evaluation engines).

#### Entities (Planned / Reserved)
- `coding_challenges`: Programming tasks, language constraints, test cases, and memory limits.
- `code_submissions`: Student code submission entries, execution results, test case pass rates, execution time.
- `interview_simulations`: AI mock interview session logs, transcript references, and evaluation scores.
- `gov_exam_vacancies`: Government recruitment exam notification maps and age/eligibility criteria.

#### Relationships
- Integrates seamlessly via `product_id` discriminator in `Content`, `Assessment`, and `Platform` domains.

#### Dependencies
- All Core Domains (`Identity`, `Academics`, `Content`, `Assessment`, `Platform`).

#### Future Expansion
- Modular plugin architecture allowing third-party educational content providers to host products within Padhaku-Core.

#### Best Practices
- Ensure newly added product entities utilize standard shared domain entities (`users`, `file_objects`, `audit_log`).
- Keep product-specific tables distinct from shared schemas using domain naming prefixes.

#### Common Mistakes
- Modifying core `users` or `questions` tables with product-specific columns for a new vertical instead of creating dedicated extension entities.

---

## Domain Relationship & Matrix Summary

| Domain | Primary Owner | Cross-Domain Dependencies | Key Storage Engine | Cache Strategy |
|---|---|---|---|---|
| **Identity** | Identity Team | None | D1 | KV (User Roles / Sessions) |
| **Academics** | Content Team | None | D1 | Aggressive KV Cache (Read-Heavy) |
| **Content** | Content Team | Identity, Academics | D1 + R2 (Assets) | KV for Published Hot Content |
| **Assessment** | Product Team | Identity, Content, Academics | D1 | Memory / Short-lived Cache |
| **AI** | AI / Hermes Team | Content, Identity | D1 + Vectorize + R2 | Edge Worker Runtime |
| **Review System** | Ops / Quality Team | Content, Identity | D1 | KV for Active Queue Metrics |
| **Notifications** | Platform Team | Identity | D1 | Edge Push Queue |
| **Storage** | Infra Team | Identity, All | D1 Metadata + R2 Objects | CDN Edge Cache for R2 |
| **Analytics** | Data / BI Team | Identity, Platform | D1 (Aggregates) + R2 (Raw) | Batch Aggregated Dashboard |
| **Administration** | Security / Ops Team| Identity | D1 | KV for Feature Flags |
| **Gamification** | Product / Growth | Identity, Assessment | D1 | KV for Badge Definitions |
| **Future Products**| Product Engineering | All Core Domains | D1 | Standard Product Rules |

---

## Best Practices

1. **Domain Boundaries First**: Always determine the owner domain of an entity before introducing new database schemas.
2. **Explicit Foreign Key References**: Maintain clear foreign key links across domain entities to guarantee relational integrity within D1.
3. **Product Scoping**: Always include `product_id` in shared domain entities that are queried within product-specific UI contexts.
4. **Decouple Event Telemetry**: Do not write raw analytics or logging payloads into primary operational domain tables.
5. **Use Extension Tables**: Use profile extensions (`students`, `teachers`, `admins`) attached to `users` to maintain clean domain boundaries.

---

## Common Mistakes

1. **Monolithic Entity Bloat**: Adding fields from 5 different domains into a single `users` or `questions` table.
2. **Bypassing Review System Domain**: Allowing AI or teacher content to bypass `review_queue` directly into published status without snapshotting `revision_history`.
3. **Uncached Taxonomy**: Querying `subjects`, `topics`, and `subtopics` from D1 on every request instead of utilizing Cloudflare KV caching.
4. **Ignoring Storage Abstraction**: Putting direct raw URLs or binary content in D1 text fields instead of utilizing `file_objects` metadata keys for R2.

---

## Future Enhancements

- **Domain Micro-Database Splitting**: Progressive migration of high-volume domains (e.g., Assessment or Analytics) to isolated D1 instances or external Postgres via Cloudflare Hyperdrive as traffic demands.
- **Domain Event Bus Integration**: Integrating Cloudflare Queues for asynchronous event-driven inter-domain communication (e.g., `assessment.quiz_submitted` -> triggers `gamification.streak_update` and `notifications.results_ready`).

---

## References

- [Domain-Driven Design Reference (Eric Evans)](https://domainlanguage.com/ddd/)
- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Cloudflare Workers & Hono Architecture](../architecture/README.md)
- [Padhaku-Core Entity Overview](./entity-overview.md)
- [Padhaku-Core Relationship Map](./relationship-map.md)
