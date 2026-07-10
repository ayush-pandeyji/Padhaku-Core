# Review Agent Specification

This document defines the interface, schemas, protocols, and technical constraints for the **Review Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Candidate Content for Review)
The agent accepts a JSON payload representing a drafted learning resource.

```json
{
  "content_id": "item-abc-12345",
  "source_agent": "quiz-agent",
  "content_type": "quiz-question",
  "payload": {
    "question_text": "Solve for $x$: $2x + 5 = 15$.",
    "options": [
      {"id": "A", "text": "$x = 5$"},
      {"id": "B", "text": "$x = 10$"},
      {"id": "C", "text": "$x = 15$"},
      {"id": "D", "text": "$x = -5$"}
    ],
    "correct_option_id": "A",
    "explanation": "Subtract 5 from both sides: $2x = 10$. Divide by 2: $x = 5$."
  },
  "metadata": {
    "subject": "Mathematics",
    "topic": "Linear Equations",
    "grade_level": 8,
    "cognitive_level": "Apply"
  }
}
```

### 1.2 Outputs (Review Report)
The agent publishes a review report detailing its findings, scores, and decision state.

```json
{
  "review_id": "rev-98765-xyz",
  "content_id": "item-abc-12345",
  "decision_state": "Approve",
  "confidence_score": 0.96,
  "metrics": {
    "pedagogical_clarity_score": 0.98,
    "difficulty_alignment_score": 0.95,
    "factuality_score": 1.00
  },
  "feedback": [],
  "metadata": {
    "reviewed_at": "2026-07-10T14:00:00Z",
    "reviewer_model": "gpt-4o-mini-v1",
    "policy_version": "v2.1"
  }
}
```

If the status is `Needs Revision` or `Reject`, the feedback list contains actionable annotations:

```json
{
  "review_id": "rev-98765-xyz",
  "content_id": "item-abc-12345",
  "decision_state": "Needs Revision",
  "confidence_score": 0.62,
  "metrics": {
    "pedagogical_clarity_score": 0.50,
    "difficulty_alignment_score": 0.80,
    "factuality_score": 0.90
  },
  "feedback": [
    {
      "field": "payload.explanation",
      "severity": "Warning",
      "message": "The explanation is too brief. Provide a step-by-step breakdown of the substitution.",
      "code": "EXPLANATION_INSOLVENT"
    }
  ],
  "metadata": {
    "reviewed_at": "2026-07-10T14:00:30Z",
    "reviewer_model": "gpt-4o-mini-v1",
    "policy_version": "v2.1"
  }
}
```

---

## 2. Configuration Parameters

The agent's runtime parameters are defined via environment variables and static configurations:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `MIN_CLARITY_SCORE` | Float | `0.75` | Minimum pedagogical clarity score required for automated approval. |
| `MIN_ALIGNMENT_SCORE` | Float | `0.80` | Minimum score for difficulty/topic mapping alignment. |
| `AUTO_REJECT_THRESHOLD` | Float | `0.40` | Any review score below this triggers an immediate `Reject` status. |
| `LLM_EVALUATION_MODEL` | String | `gpt-4o` | Model used for semantic and educational content review. |
| `HUMAN_IN_THE_LOOP_ENABLED` | Boolean | `true` | Route borderline cases (score between `0.40` and `0.75`) to manual reviewer queue. |

---

## 3. Communication Rules

The Review Agent is strictly event-driven. It subscribes to and publishes messages on the message broker.

### 3.1 Topics Subscribed
- `content.validation.passed`: Fired by Content Validator Agent. Triggers the review process.

### 3.2 Topics Published
- `content.reviewed`: Published when a review is complete. Consumers:
  - `publisher-agent` (listens for `Approve`)
  - `quiz-agent` or `study-material-agent` (listens for `Needs Revision` and `Reject` to update work queue).

### 3.3 Protocol Specs
- **Event Schema**: CloudEvents v1.0 standard wrapper.
- **RPC Support**: HTTP POST `/api/v1/review` for synchronous ad-hoc evaluations.

---

## 4. Metrics & Logging

### 4.1 Log Schema
Structured logs in JSON format must include:
- `timestamp` (ISO 8601)
- `log_level` (`INFO`, `WARN`, `ERROR`)
- `content_id`, `review_id`
- `decision_state`
- `latency_ms`

### 4.2 Core Metrics Tracked
- `review_duration_ms`: Total execution time per evaluation.
- `approval_rate`: Ratio of approved content drafts to total content drafts.
- `revision_rate`: Ratio of content needing revision to total content.
- `human_override_count`: Count of manual admin overrides on agent decisions.

---

## 5. Security Posture
- **Access Control**: Only authorized service accounts with role `ContentReviewer` can publish to `content.validation.passed`.
- **PII Scrubbing**: Inputs are run through a regex-based PII scrubber to prevent uploading names, emails, or phone numbers to external LLM providers.
- **Audit Logging**: Every state change (especially manual overrides) is logged permanently to PostgreSQL database with user metadata.

---

## 6. Acceptance Criteria
1. The agent must parse and complete evaluation of a question structure in less than 3.5 seconds under a load of 50 requests/sec.
2. Content containing vulgarity or toxic terms must be assigned the `Reject` decision state with 100% precision.
3. Every `Needs Revision` report must contain at least one descriptive item in the `feedback` array.

## 7. Definition of Done (DoD)
- Code passes all repository pylint rules.
- Test coverage for evaluation algorithms and handlers is above 92%.
- The schema is fully registered in the centralized schema store.
- Both SPECIFICATION.md and DOCUMENTATION.md are updated and verified.
