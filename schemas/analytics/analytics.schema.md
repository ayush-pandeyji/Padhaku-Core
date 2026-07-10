# Content Analytics Schema Specification

This schema defines the structure for tracking student page views, quiz attempts, correct answer ratios, time spent, difficulty distribution performances, and growth metrics in the Padhaku Ecosystem.

---

## 1. Overview
The Analytics schema structures content engagement logs. It records student interaction metrics per asset (quiz, notes, assignment), enabling BI reports and personalization engines.

## 2. Purpose
To analyze resource quality, adjust AI-tutor recommendations, and track ecosystem-wide student participation statistics.

## 3. Scope
Linked directly to educational assets (quizzes, assignments, notes, and DPPs).

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `target_asset_id` | String | UUIDv4 format | **Yes** | Reference to the Quiz, Assignment, or Note ID. |
| `views_count` | Integer | Minimum: 0 | **Yes** | Number of times the asset was loaded. |
| `attempts_count` | Integer | Minimum: 0 | **Yes** | Number of completed quiz or assignment actions. |
| `average_score` | Float | Range: 0.0 to 100.0 | No | Average score scored (quizzes/assignments). |
| `completion_rate` | Float | Range: 0.0 to 1.0 | **Yes** | Ratio of starts to successful completions. |
| `avg_duration_sec` | Integer | Minimum: 0 | **Yes** | Average time spent in seconds on this asset. |
| `correct_ratio` | Float | Range: 0.0 to 1.0 | No | Overall correct answer ratio on this asset. |
| `engagement_score` | Float | Range: 0.0 to 10.0 | **Yes** | Calculated score combining views, times, and repeats. |
| `difficulty_accuracy`| Object | Accuracies (see below) | No | Correct ratios partitioned by question difficulty. |
| `growth_metrics` | Object | Growth metrics (see below) | **Yes** | Trajectory metrics over the last 7 days. |

### `difficulty_accuracy` Block
*   `easy_correct_ratio` (Float, **Req**): Correct answer ratio for EASY questions.
*   `medium_correct_ratio` (Float, **Req**): Correct answer ratio for MEDIUM questions.
*   `hard_correct_ratio` (Float, **Req**): Correct answer ratio for HARD questions.

### `growth_metrics` Block
*   `weekly_view_growth_percent` (Float, **Req**): Percent change in views compared to previous week.
*   `active_users_7d` (Integer, **Req**): Unique users interacting with this asset in last 7 days.

---

## 5. Validation Rules
1.  **Logical Ratio Bounds**: Ratios (`completion_rate`, `correct_ratio`, and difficulty accuracies) must strictly fall between `0.00` and `1.00`.
2.  **Attempts vs Views**: `attempts_count` must be less than or equal to `views_count` (a quiz cannot be attempted without being viewed).
3.  **Accuracy Bounds**: If the target asset is a Note, `average_score` and `difficulty_accuracy` must be set to `null` (notes do not have scores).

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md).
*   `target_asset_id` references [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md), [assignment.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/assignment.schema.md), or [notes.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/notes.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a55",
    "platform": "padhaku-portal",
    "created_by": "analytics-aggregation-worker",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": null,
    "version": 1,
    "language": "en",
    "status": "APPROVED",
    "visibility": "INTERNAL",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9819"
  },
  "target_asset_id": "e85d9c24-5e8a-4d76-88ab-fcf2d1396a88",
  "views_count": 1250,
  "attempts_count": 890,
  "average_score": 72.45,
  "completion_rate": 0.89,
  "avg_duration_sec": 480,
  "correct_ratio": 0.74,
  "engagement_score": 8.4,
  "difficulty_accuracy": {
    "easy_correct_ratio": 0.92,
    "medium_correct_ratio": 0.71,
    "hard_correct_ratio": 0.45
  },
  "growth_metrics": {
    "weekly_view_growth_percent": 12.5,
    "active_users_7d": 340
  }
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Asynchronous Updates**: Ratios should be calculated asynchronously by background workers (e.g. Spark/ClickHouse jobs) and written to the database periodically. Avoid running SQL sums on transactions on every page load.
*   **Engagement Score Formula**: Enforce a standardized mathematical model for the `engagement_score` (e.g. $Score = \frac{Attempts}{Views} \times 5 + \frac{TimeSpent}{TargetDuration} \times 5$, capped at 10.0).

### Common Mistakes
*   *Real-time aggregate calculations*: Calculating raw sums and averages on request threads, slowing down page loads.
*   *Adding User Names*: Attempting to store lists of user IDs inside this schema, creating massive document growths.

---

## 9. Future Enhancements
*   **Kafka Stream Mappings**: Direct schema mappings for streaming telemetry pipelines (e.g. track clickstream logs before aggregations).
*   **Predictive Dropout Warning**: Hooking engagement declines directly into notifications to alert teachers when engagement scores drop below 3.0.
