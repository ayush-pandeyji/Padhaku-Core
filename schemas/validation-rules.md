# Global Data Validation Standards

This document establishes the validation guidelines, field limits, naming rules, and data hygiene standards that every schema in this library must adhere to.

---

## 1. Naming Standards

To ensure compatibility across systems:
*   **JSON Property Keys**: Must strictly use lowercase `snake_case` (e.g., `correct_option_index`, `created_at`).
*   **Filenames**: Must use lowercase kebab-case (e.g., `metadata.schema.md`, `quiz-notes.json`).
*   **Enum Values**: Must use uppercase alphanumeric characters with underscores (e.g., `DRAFT`, `AI_GENERATED`, `EXPERT_REVIEW`).
*   **Schema Titles**: Must use upper PascalCase (e.g., `MetadataSchema`, `QuizSchema`).

---

## 2. Standardized Data Types

| Data Type | Validation Format | Example | Architectural Rationale |
| :--- | :--- | :--- | :--- |
| `UUID` | UUIDv4 (RFC 4122 regex) | `f81d4fae-7dec-11d0-a765-00a0c91e6bf6` | Ensures globally unique keys across microservices. |
| `DateTime` | ISO 8601 UTC string (`YYYY-MM-DDTHH:mm:ss.sssZ`) | `2026-07-10T13:28:00.000Z` | Standardizes timezone math across clients. |
| `LanguageCode` | ISO 639-1 two-character limit | `en`, `hi`, `te` | Restricts translation mappings to standard locales. |
| `WordCount` | Integer (Minimum 1) | `1500` | Prevents generation of empty content fields. |

---

## 3. General Field Constraints & Limits

To prevent database bloating and prompt injection limits, enforce:
*   **ID Length**: Minimum 36 characters (strictly UUIDv4 representation).
*   **Short Text (Titles, Categories)**: 3 to 100 characters.
*   **Paragraph Texts (Questions, Summaries)**: 10 to 1000 characters.
*   **Dense Text (Lecture Notes, Explanations)**: 100 to 10000 characters.
*   **Option Arrays**: Arrays for options must contain between 2 and 6 items (MCQs default to exactly 4).

---

## 4. Required vs. Optional Mappings

*   **Required Fields**: Properties representing database primary keys, audit metadata, and core display strings (e.g., `id`, `created_at`, `title`, `status`) must never be null or missing.
*   **Optional Fields**: Contextual elements (e.g., `hints`, `references`, `late_submission_policy`) must default to empty arrays `[]` or null values in payloads to ensure schema validation stability.

---

## 5. Duplicate Detection Vectors

To prevent generation of redundant learning items:
1.  **Content Hashing**: Text fields are normalized (whitespace removed, lowercase) and processed using SHA-256 to generate a hash string. This is stored under `metadata.content_hash`. Duplicate hashes are rejected immediately.
2.  **Semantic Vector Scoring**: AI-generated notes and questions are processed through text embeddings and compared against existing vectors.
    *   **Quiz Questions**: Similarity threshold limit is **0.85** (Cosine Similarity).
    *   **Lecture Notes**: Similarity threshold limit is **0.90**.

---

## 6. Versioning Policy

Content structures support semantic version tracking under `metadata.version`:
*   **Major version increments**: Alterations to the fundamental structure of an item (e.g., converting a single-answer quiz to a multi-answer quiz).
*   **Minor version increments**: Editorial corrections or tag updates that do not affect structure (e.g., fixing a typo, updating a chapter name).
*   **Tracking**: Revisions are tracked sequentially by retaining parent IDs under a `parent_id` attribute.

---

## 7. Future Extensibility & Forward Compatibility

1.  **No Extra Properties**: By default, validators should run in strict parsing modes in production to reject unknown keys.
2.  **Schema Evolution**: Any new required field must include a default fallback value definition to prevent breaking legacy client applications during updates.
