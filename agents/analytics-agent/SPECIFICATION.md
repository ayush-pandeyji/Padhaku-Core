# Analytics Agent Specification

This document details data contracts, metrics collection methods, and data governance policies for the **Analytics Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Raw Quiz Completion Event)
The agent consumes events from the messaging system whenever a student completes a learning activity.

```json
{
  "event_id": "evt-77665-abc",
  "event_type": "quiz.session.completed",
  "timestamp": "2026-07-10T14:00:00Z",
  "student_id": "student-12345",
  "quiz_id": "quiz-math-99",
  "score": 4,
  "max_score": 5,
  "duration_seconds": 320,
  "answers": [
    {
      "question_id": "item-abc-1",
      "selected_option": "A",
      "is_correct": true,
      "time_spent_seconds": 45,
      "concept_tags": ["Linear Equations", "Algebra"]
    },
    {
      "question_id": "item-abc-2",
      "selected_option": "C",
      "is_correct": false,
      "time_spent_seconds": 120,
      "concept_tags": ["System of Equations", "Algebra"]
    }
  ]
}
```

### 1.2 Outputs (User Mastery Matrix)
Aggregated outputs are published to keep the recommendation system aligned.

```json
{
  "student_id": "student-12345",
  "last_updated": "2026-07-10T14:01:15Z",
  "mastery_matrix": {
    "subject": "Mathematics",
    "concepts": [
      {
        "concept_name": "Linear Equations",
        "mastery_score": 0.88,
        "total_attempts": 12,
        "correct_attempts": 10,
        "average_response_time_sec": 42.5
      },
      {
        "concept_name": "System of Equations",
        "mastery_score": 0.45,
        "total_attempts": 8,
        "correct_attempts": 3,
        "average_response_time_sec": 110.2
      }
    ]
  }
}
```

---

## 2. Configuration Parameters

The agent leverages environment configurations to process data streams:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `ANALYTICS_DB_TYPE` | String | `clickhouse` | Underlying storage engine for raw activity logs. |
| `AGGREGATION_WINDOW_MIN` | Integer | `15` | Size of sliding time window in minutes to run micro-batch aggregates. |
| `MASTERY_DECAY_RATE` | Float | `0.02` | Score decay percentage applied daily to account for forgetting. |
| `MIN_ITEMS_FOR_MASTERY` | Integer | `5` | Minimum attempts in a concept tag before setting a reliable mastery score. |

---

## 3. Communication Rules

### 3.1 Topics Subscribed
- `quiz.session.completed`: Published by quiz-agent.
- `session.telemetry.batch`: Batch logs from web application clients.

### 3.2 Topics Published
- `analytics.mastery.updated`: Broadcast on topic exchange. Consumed by `recommendation-agent`.
- `analytics.dashboard.refresh`: Dispatched to notify websocket servers to refresh client dashboard displays.

---

## 4. Metrics & Logging

### 4.1 Logs
Structured logging includes:
- `student_id`, `event_type`
- `processed_records_count`
- `aggregation_latency_ms`

### 4.2 Metrics
- `event_processing_rate`: Average number of student activity events processed per second.
- `db_write_latency_ms`: Response times when committing master data updates to PostgreSQL/ClickHouse.
- `running_mastery_average`: Global average student mastery coefficient.

---

## 5. Security & Privacy Posture
- **Data Anonymization**: Student IDs are hashed via SHA-256 before logs are committed to public dashboard caches or used for external analytics tools.
- **Access Rights**: Dashboard aggregation endpoints restrict access to roles matching `Educator` or `SystemAdministrator` using JWT signature validation.
- **GDPR / Privacy Compliance**: Endpoints support `/api/v1/privacy/delete-user` to purge ClickHouse and PostgreSQL analytics logs for compliance requests.

---

## 6. Acceptance Criteria
1. Event aggregation delay (ingest to mastery update publication) must be under $2.0$ seconds.
2. The mastery score computation must correctly apply the decay function:
   $$M_{\text{new}} = M_{\text{old}} \times (1 - \text{DECAY\_RATE})^{\text{days}}$$
3. Missing or null concept tags in input quiz events must not trigger processing failures (null fields should fall back to a `General` tag classification).

## 7. Definition of Done (DoD)
- Database schema changes committed to ClickHouse migrations directory.
- Mastery decay cron schedules configured and tested.
- End-to-end integration tests tracking event propagation from Quiz Agent to Analytics Agent completed.
