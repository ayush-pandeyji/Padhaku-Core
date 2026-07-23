# Entity Overview

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-data%20model-blue)

## Overview

This document describes all major **entity groups** in the Padhaku-Core database. Each entity group represents a logical domain of the platform. Descriptions are conceptual — covering purpose, key attributes in plain English, relationships to other entities, and expected data volume. No SQL is included in this document.

For the visual relationship map, see [Relationship Map](./relationship-map.md).

---

## Table of Contents

1. [Users](#1-users)
2. [Content](#2-content)
3. [Pipeline](#3-pipeline)
4. [Knowledge](#4-knowledge)
5. [Assessment](#5-assessment)
6. [Platform](#6-platform)

---

## 1. Users

### Purpose

The Users group is the identity and role foundation of Padhaku-Core. It represents every human actor in the system: learners, educators, administrators, and guardians. User records are **shared across products** — a single user identity can participate in multiple Padhaku platforms (Portal, Juniors, etc.) via the Platform entity group.

### Entity: `users`

Represents an authenticated individual in the system.

**Key Attributes:**
- Unique identifier (UUID)
- Full name and display name
- Email address (unique, used for login)
- Phone number (optional, for OTP login on mobile)
- Account status (active, suspended, deleted)
- Preferred language and locale
- Timestamps: account created, last login, last updated

### Entity: `students`

Extends `users` with learner-specific profile data.

**Key Attributes:**
- Reference to the parent `users` record
- Current class or year of study
- Target exam (JEE, NEET, UPSC, etc.)
- Enrolled board or university
- Learning streak count and last active date
- Subscription tier (free, pro, premium)

### Entity: `teachers`

Extends `users` with educator-specific profile data.

**Key Attributes:**
- Reference to the parent `users` record
- Subjects they are qualified to teach (stored as references to the Knowledge group)
- Institution or organization affiliation
- Verification status (unverified, verified, expert)
- Content contribution count
- Bio and profile visibility flag

### Entity: `admins`

Extends `users` with administrative access information.

**Key Attributes:**
- Reference to the parent `users` record
- Admin role (super_admin, content_admin, platform_admin, support)
- Scope of access (product-level or global)
- Two-factor authentication status
- Last privilege escalation timestamp

### Entity: `parents`

Extends `users` with guardian profile data, primarily used in Padhaku Juniors.

**Key Attributes:**
- Reference to the parent `users` record
- List of linked student accounts (children)
- Notification preferences (weekly report, daily activity, exam alerts)
- Parental consent flag and consent date

### Relationships

- One `users` record → zero or one `students`, `teachers`, `admins`, or `parents` profile
- One `parents` record → many `students` records (guardian-to-child links)
- One `users` record → many `product_users` records (across platforms)

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Growth Pattern |
|---|---|---|
| `users` | 50,000–200,000 | Grows with acquisition campaigns |
| `students` | 45,000–180,000 | ~90% of users |
| `teachers` | 500–2,000 | Curated onboarding |
| `admins` | 10–50 | Controlled provisioning |
| `parents` | 5,000–20,000 | Driven by Juniors adoption |

---

## 2. Content

### Purpose

The Content group holds all educational material created, reviewed, and served by the platform. Content spans multiple formats and is linked to the Knowledge group (subjects, topics) for discoverability and curriculum alignment.

### Entity: `questions`

Individual question items — the atomic unit of assessment content.

**Key Attributes:**
- Unique identifier (UUID)
- Question body (rich text or markdown)
- Question type (MCQ, multi-select, integer, subjective, fill-in-the-blank)
- Difficulty level (easy, medium, hard, expert)
- Language of the question
- Reference to subject, topic, and subtopic
- Solution body and explanation
- Source (teacher-created, AI-generated, imported)
- Review status (draft, in_review, approved, rejected)
- Product scope (which platforms this question is available on)
- Tags for search and filtering
- Timestamps: created, updated, last reviewed

### Entity: `notes`

Long-form study notes and reading material.

**Key Attributes:**
- Unique identifier
- Title and slug (URL-safe identifier)
- Body content (markdown or rich text)
- Reference to subject, topic, and optional subtopic
- Author (teacher or AI agent)
- Visibility (public, enrolled_only, private)
- Estimated reading time in minutes
- Version number (for revision tracking)
- Review and publication status

### Entity: `assignments`

Collections of questions or tasks assigned to students.

**Key Attributes:**
- Unique identifier
- Title and description
- Creator reference (teacher or admin)
- Due date and available-from date
- Target audience (class, batch, individual student, or product-wide)
- Grading policy (auto-graded, manual, ungraded)
- Maximum marks
- Status (draft, published, closed)

### Entity: `quizzes`

Timed assessments containing a curated set of questions.

**Key Attributes:**
- Unique identifier
- Title and description
- Duration in minutes
- Total marks and passing marks
- Question list with ordering and marks-per-question
- Shuffle questions flag
- Show results immediately flag
- Availability window (start and end datetime)
- Creator reference and product scope

### Entity: `study_materials`

Reference materials such as PDFs, videos, slides, and external links.

**Key Attributes:**
- Unique identifier
- Title and description
- Material type (pdf, video, slide, link, image)
- Storage reference (R2 object key or external URL)
- File size and MIME type (for R2-stored materials)
- Reference to subject and topic
- Access tier (free or paid)
- Download allowed flag

### Entity: `dpp_sheets`

Daily Practice Problem sheets — curated sets of questions for daily student practice.

**Key Attributes:**
- Unique identifier
- Sheet title and date of publication
- Scheduled date (the day students are expected to attempt it)
- Ordered list of question references
- Difficulty breakdown (e.g., 3 easy, 4 medium, 3 hard)
- Target product and batch
- Creator reference

### Relationships

- One `subjects` → many `questions`, `notes`, `study_materials`, `dpp_sheets`
- One `topics` → many `questions`, `notes`, `study_materials`
- One `teachers` → many `questions`, `notes`, `assignments`
- One `assignments` → many `questions` (junction)
- One `quizzes` → many `questions` (junction)
- One `dpp_sheets` → many `questions` (junction)
- Content entities → `content_jobs` (Pipeline group) upon creation or update

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Growth Pattern |
|---|---|---|
| `questions` | 100,000–500,000 | High — AI-assisted generation |
| `notes` | 5,000–20,000 | Moderate |
| `assignments` | 2,000–10,000 | Teacher-driven |
| `quizzes` | 1,000–5,000 | Platform-curated |
| `study_materials` | 10,000–50,000 | Includes R2-backed files |
| `dpp_sheets` | 365–1,500/year | One per day per product |

---

## 3. Pipeline

### Purpose

The Pipeline group governs the lifecycle of content from creation to publication. Every piece of content passes through a structured workflow — AI enrichment, human review, and version control — before it reaches students. Pipeline entities enable traceability, rollback, and quality assurance.

### Entity: `content_jobs`

Tracks background processing tasks triggered when content is created or updated.

**Key Attributes:**
- Unique identifier
- Reference to the source entity (question, note, study_material, etc.)
- Source entity type
- Job type (ai_enrichment, deduplication_check, embedding_generation, thumbnail_generation)
- Status (pending, running, succeeded, failed, skipped)
- Worker or agent that processed the job
- Started at, completed at timestamps
- Error message (if failed)
- Retry count

### Entity: `review_queue`

Manages the human review workflow for content requiring approval.

**Key Attributes:**
- Unique identifier
- Reference to the content entity and its type
- Assigned reviewer (teacher or admin reference)
- Review priority (low, normal, high, urgent)
- Status (pending, under_review, approved, rejected, revision_requested)
- Reviewer notes and feedback
- Submitted at, reviewed at timestamps
- Round of review (first, second, final)

### Entity: `revision_history`

Immutable log of all changes made to content entities.

**Key Attributes:**
- Unique identifier
- Reference to the content entity and its type
- Version number at the time of this revision
- Author of the change (user or agent)
- Change description (human-readable summary)
- Complete snapshot of the entity's state before the change (stored as JSON in D1 or R2 for large payloads)
- Timestamp of the revision

### Entity: `audit_log`

System-wide immutable record of all significant actions. See [Audit Strategy](./audit-strategy.md) for detailed coverage.

**Key Attributes:**
- Unique identifier
- Entity type and entity ID affected
- Action performed (create, update, delete, approve, reject, publish, etc.)
- Actor ID and actor type (user, admin, agent, system)
- Before and after state snapshots (JSON, anonymized)
- IP address of the request origin
- Worker name that processed the action
- Timestamp (UTC)

### Relationships

- One content entity → many `content_jobs` (each save can trigger jobs)
- One content entity → one `review_queue` entry (active review)
- One content entity → many `revision_history` entries
- All mutating actions → one `audit_log` entry

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Notes |
|---|---|---|
| `content_jobs` | 500,000–2,000,000 | High — one or more per content create/update |
| `review_queue` | 10,000–50,000 | Active queue; completed entries archived |
| `revision_history` | 200,000–1,000,000 | Grows with content edits; older entries cold-stored in R2 |
| `audit_log` | 1,000,000–5,000,000 | Hot: 90 days in D1; cold: 1 year in R2 |

---

## 4. Knowledge

### Purpose

The Knowledge group is the **taxonomic backbone** of Padhaku-Core. It defines the academic curriculum structure — subjects, topics, subtopics, and curriculum maps — that all content is organized around. This group is primarily reference data: written once, read many times, and cached aggressively.

### Entity: `subjects`

Top-level academic disciplines.

**Key Attributes:**
- Unique identifier
- Name (e.g., Physics, Mathematics, Biology, History)
- Code (short unique code, e.g., `PHY`, `MATH`, `BIO`)
- Applicable education levels (e.g., Class 6–12, undergraduate, competitive)
- Product scope
- Icon or illustration reference (R2 key)
- Active flag

### Entity: `topics`

Chapters or major sections within a subject.

**Key Attributes:**
- Unique identifier
- Name (e.g., Thermodynamics, Organic Chemistry, Calculus)
- Reference to parent subject
- Ordering index within the subject
- Estimated study hours
- Difficulty classification
- Active flag

### Entity: `subtopics`

Granular units within a topic.

**Key Attributes:**
- Unique identifier
- Name (e.g., First Law of Thermodynamics, SN1 vs SN2 reactions)
- Reference to parent topic
- Ordering index within the topic
- Prerequisite subtopic references (for dependency mapping)
- Active flag

### Entity: `curriculum_maps`

Maps the Knowledge taxonomy to specific exams or academic boards.

**Key Attributes:**
- Unique identifier
- Exam or board name (JEE Main, NEET, CBSE Class 12, ICSE, UPSC Prelims)
- Product scope
- Year of applicability
- Ordered list of subject → topic → subtopic references
- Weightage per topic (percentage of expected exam questions)
- Official source URL or document reference

### Entity: `syllabus_chapters`

Fine-grained chapter definitions aligned to a specific curriculum map.

**Key Attributes:**
- Unique identifier
- Reference to curriculum map
- Reference to subject and topic
- Chapter number and title as per official syllabus
- Coverage completeness flag (fully covered, partially covered, not covered)

### Relationships

- One `subjects` → many `topics`
- One `topics` → many `subtopics`
- One `curriculum_maps` → many `syllabus_chapters`
- One `syllabus_chapters` → references specific `topics` and `subtopics`
- `questions`, `notes`, `study_materials` → reference `subjects`, `topics`, `subtopics`

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Notes |
|---|---|---|
| `subjects` | 50–200 | Small, stable; KV-cached |
| `topics` | 500–2,000 | Moderate, stable; KV-cached |
| `subtopics` | 5,000–20,000 | Larger, evolves with new content |
| `curriculum_maps` | 20–100 | One per exam/board per year |
| `syllabus_chapters` | 500–5,000 | Driven by curriculum map count |

---

## 5. Assessment

### Purpose

The Assessment group captures all learner interactions with content: quiz attempts, assignment submissions, scores, and progress data. This is the highest-volume write domain in the system and is the primary source for analytics, adaptive learning signals, and performance reports.

### Entity: `quiz_attempts`

Records a single student's attempt at a quiz.

**Key Attributes:**
- Unique identifier
- Reference to the quiz and the student
- Start time and end time
- Time spent in seconds
- Status (in_progress, submitted, timed_out, abandoned)
- Total score and percentage
- Attempt number (1st, 2nd, etc.)
- Device type (web, mobile, app)

### Entity: `quiz_responses`

Individual question-level responses within a quiz attempt.

**Key Attributes:**
- Unique identifier
- Reference to the quiz attempt
- Reference to the question
- Student's selected answer or entered value
- Correct answer flag
- Marks awarded
- Time taken on this question in seconds
- Confidence level (if collected)

### Entity: `assignment_submissions`

A student's completed or in-progress assignment.

**Key Attributes:**
- Unique identifier
- Reference to the assignment and the student
- Submission timestamp
- Status (not_started, in_progress, submitted, late_submitted, graded)
- Score awarded and feedback from the reviewer
- Graded by (auto-grader agent or teacher reference)
- Graded at timestamp

### Entity: `scores`

Aggregated performance records for reporting and leaderboards.

**Key Attributes:**
- Unique identifier
- Reference to the student
- Score context (quiz, assignment, dpp_sheet, mock_test)
- Context entity ID
- Raw score and maximum possible score
- Percentile rank (if computed)
- Subject and topic references (for subject-level aggregation)
- Recorded at timestamp

### Entity: `progress_tracking`

Long-term learning progress per student per topic.

**Key Attributes:**
- Unique identifier
- Reference to student and topic
- Completion percentage for the topic
- Number of questions attempted and correct in this topic
- Mastery level (not_started, learning, practicing, mastered)
- Last activity timestamp for this topic
- Streak days on this topic

### Relationships

- One `students` → many `quiz_attempts`
- One `quiz_attempts` → many `quiz_responses`
- One `students` → many `assignment_submissions`
- One `students` + one `topics` → one `progress_tracking` record
- `scores` → references `students`, `subjects`, `topics`

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Notes |
|---|---|---|
| `quiz_attempts` | 500,000–2,000,000 | High write frequency |
| `quiz_responses` | 5,000,000–20,000,000 | ~10 responses per attempt |
| `assignment_submissions` | 200,000–1,000,000 | Moderate |
| `scores` | 1,000,000–5,000,000 | Aggregated; some recomputed |
| `progress_tracking` | 500,000–2,000,000 | One row per student-topic pair |

---

## 6. Platform

### Purpose

The Platform group manages the business and operational layer of Padhaku-Core. It handles multi-product enrollment, subscription management, and user notification delivery. This group is the bridge between the identity layer (Users) and the product surfaces (Padhaku Portal, Padhaku Juniors, etc.).

### Entity: `products`

Registry of all Padhaku platform products.

**Key Attributes:**
- Unique identifier
- Product name and slug (e.g., `padhaku-portal`, `padhaku-juniors`)
- Status (active, beta, coming_soon, deprecated)
- Target audience description
- Primary domain URL
- Feature flags (JSON object of enabled/disabled features)

### Entity: `product_users`

Links a user to the specific products they are enrolled in.

**Key Attributes:**
- Unique identifier
- Reference to `users` and `products`
- Enrollment date
- Role within this product (student, teacher, admin)
- Enrollment source (organic, invited, imported)
- Active flag
- Last accessed timestamp

### Entity: `subscriptions`

Tracks paid or trial subscription status for product access.

**Key Attributes:**
- Unique identifier
- Reference to the user and product
- Subscription plan (free, pro, premium, institutional)
- Billing period (monthly, quarterly, annual, lifetime)
- Start date and expiry date
- Status (trialing, active, past_due, cancelled, expired)
- Payment gateway reference ID (Razorpay, Stripe, etc.)
- Auto-renewal enabled flag

### Entity: `notifications`

Stores in-app and push notification records.

**Key Attributes:**
- Unique identifier
- Reference to the target user
- Notification type (dpp_reminder, assignment_due, quiz_result, system_alert, teacher_feedback)
- Title and body text
- Deep link URL for the notification action
- Delivery channels (in_app, push, email, sms)
- Status per channel (pending, sent, delivered, failed)
- Read flag and read timestamp
- Created at and scheduled_for timestamps

### Relationships

- One `products` → many `product_users`
- One `users` → many `product_users` (multi-product enrollment)
- One `product_users` → zero or one active `subscriptions`
- One `users` → many `notifications`

### Data Volume Estimates

| Entity | Expected Record Count (Year 1) | Notes |
|---|---|---|
| `products` | 7–15 | Small, stable; KV-cached |
| `product_users` | 100,000–500,000 | Grows with user × product matrix |
| `subscriptions` | 50,000–200,000 | Subset of active enrolled users |
| `notifications` | 2,000,000–10,000,000 | High volume; aggressively purged after 30 days |

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Database Domain Architecture](./domains.md)
- [Relationship Map](./relationship-map.md)
- [Primary Key Strategy](./key-strategy.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Indexing Strategy](./indexing-strategy.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Migration Strategy](./migration-strategy.md)
- [Audit Strategy](./audit-strategy.md)
- [Multi-Platform Support](./multi-platform-support.md)
- [Future Expansion](./future-expansion.md)

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Padhaku-Core Architecture Overview](../architecture/README.md)

