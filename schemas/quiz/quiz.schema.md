# Quiz Schema Specification

This schema defines the structure, timing parameters, gamification hooks, and analytical counters for complete quiz assessments in the Padhaku Ecosystem.

---

## 1. Overview
The Quiz model acts as a container that groups individual question units into a structured test. It manages total scoring boundaries, negative penalization, and tracking statistics.

## 2. Purpose
To serve as the contract for generating timed quizzes, recording student grades, and calculating gamified experience points (XP).

## 3. Scope
Used across Padhaku Portal and Padhaku Juniors client apps to render quiz views.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and lifecycle tracking block. |
| `difficulty` | Object | See [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md) | **Yes** | Core cognitive difficulty level of the quiz. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Academic positioning tags. |
| `title` | String | 5 to 150 characters | **Yes** | Display title for search listings. |
| `description` | String | 10 to 500 characters | **Yes** | Instructions and scope description. |
| `questions` | Array | References UUIDs (or embeds) | **Yes** | Ordered array of MCQ IDs or nested MCQs. |
| `total_marks` | Float | Minimum: 1.0 | **Yes** | Sum of marks across all contained questions. |
| `negative_marking` | Object | Fields: `enabled`, `penalty` | **Yes** | Defines deductions for incorrect responses. |
| `duration_minutes` | Integer | Range: 1 to 180 | **Yes** | Time limit allocated to complete the quiz. |
| `xp_reward` | Integer | Range: 10 to 1000 | **Yes** | Gamified XP points awarded on completion. |
| `attempt_statistics`| Object | Analytics fields (see below) | No | Embedded summary of student attempts. |

### `negative_marking` Block
*   `enabled` (Boolean, **Req**): Toggle to turn penalty calculations on or off.
*   `penalty_per_question` (Float, **Req**): Positive value representing mark deduction (e.g. `0.25` for GATE/JEE style marking).

### `attempt_statistics` Block
*   `total_attempts` (Integer, **Req**): Count of times the quiz was taken.
*   `average_score` (Float, **Req**): Mean score calculated across all attempts.
*   `completion_rate` (Float, **Req**): Percentage of attempts completed within time bounds.

---

## 5. Validation Rules
1.  **Scoring Alignment**: The `total_marks` value must match the exact sum of individual question `marks` specified in the `questions` list.
2.  **No Empty Quizzes**: The `questions` array must contain at least 1 item and no more than 100 items.
3.  **Positive Penalty Bounds**: If `negative_marking.enabled` is `true`, `penalty_per_question` must be a positive float strictly less than the minimum individual question marks (typically $1/4$ or $1/3$ of the question score).

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md), [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md), and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   `questions` references list items defined in [mcq.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/mcq.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "e85d9c24-5e8a-4d76-88ab-fcf2d1396a88",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  },
  "difficulty": {
    "level": "MEDIUM",
    "score_multiplier": 1.5,
    "bloom_level": "APPLY"
  },
  "tags": {
    "subject": "Electrical Engineering",
    "branch": "EEE",
    "chapter": "AC Circuits",
    "semester": 2,
    "university": "vtu",
    "curriculum": null,
    "exam": null,
    "topic": "Resonance",
    "keywords": ["resonance", "rlc circuits", "frequency", "impedance"]
  },
  "title": "RLC Series Resonance Quiz",
  "description": "Evaluate your understanding of resonance conditions, quality factor, and bandwidth in series RLC circuits.",
  "questions": [
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a01",
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a02",
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a03"
  ],
  "total_marks": 15.0,
  "negative_marking": {
    "enabled": true,
    "penalty_per_question": 1.25
  },
  "duration_minutes": 30,
  "xp_reward": 150,
  "attempt_statistics": {
    "total_attempts": 245,
    "average_score": 10.45,
    "completion_rate": 0.92
  }
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Separation of Attempts**: Do not write student attempt payloads inside this file. Attempt statistics are summarized periodically by analytics pipelines, preserving read performance on the core quiz schema.
*   **Gamification**: The `xp_reward` is set proportional to the quiz duration and difficulty level multiplier.

### Common Mistakes
*   *Sum Mismatch*: Hardcoding `total_marks` without verifying that it matches the combined marks of the linked questions.
*   *Embedded vs Referenced Questions*: Embedding complete question blocks rather than storing references. Storing references makes it easy to reuse questions in DPPs and exams.

---

## 9. Future Enhancements
*   **Team Challenge Mode**: Support fields for group-based quiz challenges (`is_multiplayer`, `team_match_id`).
*   **Adaptive Question Routing**: Introduce logical routing rules (`if question_1 correct branch to question_3, else branch to question_2`).
