# Recommendation Agent Specification

This document details the recommendation criteria, spaced repetition formulas, database schemas, and integration protocols for the **Recommendation Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Recommendation Request)
Usually requested via API endpoint or triggered when a student loads a dashboard view.

```json
{
  "request_id": "rec-req-1122-abc",
  "student_id": "student-12345",
  "subject": "Mathematics",
  "target_grade": 8,
  "max_recommendations": 3
}
```

### 1.2 Outputs (Learning Path recommendations)
The agent returns structured recommendations categorized by priority.

```json
{
  "request_id": "rec-req-1122-abc",
  "student_id": "student-12345",
  "subject": "Mathematics",
  "generated_at": "2026-07-10T14:00:10Z",
  "recommendations": [
    {
      "priority": 1,
      "recommendation_type": "concept_revision",
      "concept_name": "System of Equations",
      "reason": "Mastery score is low (0.45). Directed revision suggested.",
      "prerequisites_missing": ["Linear Equations"],
      "recommended_item_ids": ["doc-sys-eq-theory", "quiz-sys-eq-basic"]
    },
    {
      "priority": 2,
      "recommendation_type": "spaced_repetition",
      "concept_name": "Linear Equations",
      "reason": "Spaced repetition review due (last review 5 days ago).",
      "prerequisites_missing": [],
      "recommended_item_ids": ["quiz-linear-eq-medium"]
    }
  ]
}
```

---

## 2. Recommendation Algorithms & Thresholds

The recommendation model prioritizes actions based on weaknesses, syllabus graphs, and memory decay.

### 2.1 Identifying Weak Topics
- **Weakness Threshold**: A student is flagged as weak in a concept if their calculated mastery score $M < 0.60$.
- **Trigger**: Weak concepts are sorted by priority:
  $$\text{Priority Score} = (0.60 - M) \times \text{Concept Importance Weight}$$

### 2.2 Prerequisite Check Algorithm
- The agent cross-references the syllabus dependency graph stored in PostgreSQL.
- A weak concept cannot be recommended if any of its *prerequisite* nodes have a mastery score $M < 0.70$.
- If prerequisites are weak, the recommendation agent dynamically switches target focus to recommend the prerequisite nodes instead, creating a corrective **Revision Path**.

### 2.3 Spaced Repetition Scheduling
For concepts where $M \ge 0.70$, review intervals are calculated using the **SuperMemo-2 (SM-2)** algorithm parameters:

- **Interval ($I$) calculation**:
  - $I(1) = 1$ day
  - $I(2) = 6$ days
  - $I(n) = I(n-1) \times EF$ for $n > 2$
- **Easiness Factor ($EF$) update**:
  - $EF_{\text{new}} = EF_{\text{old}} + (0.1 - (5 - q) \times (0.08 + (5 - q) \times 0.02))$
  - Where $q$ is quality of response ($0$ to $5$ scale, mapped from student accuracy on the concept).
  - Minimum $EF$ value allowed is $1.3$.

---

## 3. Communication Rules

### 3.1 Topics Subscribed
- `analytics.mastery.updated`: Broadcast on topic exchange. Updates local database recommendation tables.

### 3.2 Protocols
- **Sync Endpoints**: REST API POST `/api/v1/recommend` is the primary interface for web services.
- **Async Events**: Dispatches `recommendation.ready` notifications when a background scheduler identifies that a spaced repetition item is due.

---

## 4. Metrics & Logging

### 4.1 Logs
Structured log fields:
- `student_id`, `subject`
- `active_recommendations_count`
- `calculation_latency_ms`

### 4.2 Metrics
- `recommendation_click_through_rate`: Ratio of clicked/attempted recommendations to suggested recommendations.
- `mastery_improvement_delta`: Average student mastery increase within 7 days of completing a recommended revision path.

---

## 5. Security & Privacy Posture
- **Access Control**: Recommendations endpoints can only be accessed using JWT tokens mapping to the target student's ID or their classroom teacher's account.
- **Anonymized Processing**: The calculation thread operates using IDs; no student personal names, grades, or email data are passed to the recommendation engine.

---

## 6. Acceptance Criteria
1. Recommending items for a standard student profile must process in under $150$ milliseconds.
2. Recommending a topic where the student hasn't completed prerequisites is blocked; the system must recommend the prerequisite topic first.
3. SM-2 intervals must calculate and store updates correctly without drift.

## 7. Definition of Done (DoD)
- SM-2 logic unit tests passing.
- Pre-populated concept dependency graphs written to PostgreSQL migrations database.
- Benchmark validation runs showing recommendations generated for 10,000 active student records under 30 seconds.
