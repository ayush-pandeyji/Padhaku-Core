# Padhaku Ecosystem Shared Content Schema Library

Welcome to the canonical data contract vault for the **Padhaku Ecosystem**. This directory defines the structural rules, data formats, and entity relationships governing every educational resource, student interaction, and system event processed by the platform.

---

## 1. Overview
The Padhaku Shared Content Schema Library serves as the single source of truth for backend services, AI generation prompts (such as Gemini prompts), relational or document databases, client web apps, and native mobile apps. By establishing these documentation-first schemas, we prevent fragmentation and guarantee that AI agents generate content matching strict contract interfaces.

## 2. Folder Purpose
This library is structured into functional domain subdirectories:
*   `common/`: Reusable, structural helper components (audit metadata, difficulty parameters, tag taxonomies, content statuses) inherited by main entities.
*   `quiz/`: Standard MCQs, question choices, marks, negative grading, and conceptual explanation blocks.
*   `assignment/`: Formal student coursework assignments, grading rubrics, attachments, and submissions.
*   `notes/`: Academic study notes, formulas, concept summaries, references, and revisions.
*   `dpp/`: Daily Practice Problems incorporating specific question selections and difficulty profiles.
*   `current-affairs/`: High-stakes periodic current affairs digests and exam preparation news.
*   `notifications/`: Dynamic messaging envelopes, priority queues, and target client endpoints.
*   `leaderboard/`: Streaks, XP values, user badge arrays, and score trackers.
*   `users/`: Profiles, roles, progress metrics, and academic enrollments.
*   `analytics/`: Engagement telemetry logs, average scoring rates, and performance statistics.

## 3. Design Philosophy
*   **Dry and Inherited**: Common metadata, difficulty, status, and tags are defined once under `common/` and referenced by other schemas.
*   **Validation Centric**: Every schema specifies strict data formats (e.g., UUIDv4, ISO 8601 timestamps, enum arrays).
*   **Model Agnostic**: Design files to represent pure domain data, independent of physical database choices (PostgreSQL, MongoDB, Redis) or application languages (NodeJS, Python).
*   **AI Optimised**: Explicitly document constraints (word counts, LaTeX bounds, list size limits) so they translate directly into system prompts for generation agents.

## 4. File Descriptions
*   [validation-rules.md](file:///a:/GitHub/Padhaku-Core/schemas/validation-rules.md): Naming, type limits, and duplicate-prevention vectors.
*   [common/](file:///a:/GitHub/Padhaku-Core/schemas/common/): Reusable elements (`metadata`, `difficulty`, `status`, `tags`).
*   [quiz/](file:///a:/GitHub/Padhaku-Core/schemas/quiz/): Assessment schemas (`quiz`, `mcq`).
*   [assignment/](file:///a:/GitHub/Padhaku-Core/schemas/assignment/): Homework and submission schemas.
*   [notes/](file:///a:/GitHub/Padhaku-Core/schemas/notes/): Study notes and revisions.
*   [dpp/](file:///a:/GitHub/Padhaku-Core/schemas/dpp/): Practice sheets.
*   [current-affairs/](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/): Periodic news digests.
*   [notifications/](file:///a:/GitHub/Padhaku-Core/schemas/notifications/): Alert structures.
*   [leaderboard/](file:///a:/GitHub/Padhaku-Core/schemas/leaderboard/): Streak and XP tracking models.
*   [users/](file:///a:/GitHub/Padhaku-Core/schemas/users/): Profile layouts.
*   [analytics/](file:///a:/GitHub/Padhaku-Core/schemas/analytics/): Telemetry structures.

## 5. Examples
For visual mapping of schema structures and relationships, please consult [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To add a new content entity (e.g., `flashcards`):
1.  Review global rules in [validation-rules.md](file:///a:/GitHub/Padhaku-Core/schemas/validation-rules.md).
2.  Create a folder `schemas/flashcard/` with a `README.md`.
3.  Design the properties in `flashcard.schema.md`, inheriting `common/metadata.schema.md`.
4.  Reference the new schema in related databases or client models.

## 7. Best Practices
1.  **Strict snake_case**: Use lowercase snake_case for all JSON object property keys.
2.  **UTC Dates Only**: Enforce ISO 8601 strings ending in `Z` for all datetime values.
3.  **Links Over Copies**: Do not replicate metadata properties in other files. Link to `common/metadata.schema.md`.
