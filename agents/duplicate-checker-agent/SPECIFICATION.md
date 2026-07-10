# Duplicate Checker Agent Specification

This document details the interface, configurations, and vector threshold boundaries for the **Duplicate Checker Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Duplicate Check Request)
Agents requesting duplication screening send the candidate content text and target taxonomy tags.

```json
{
  "request_id": "dup-check-7711-xyz",
  "content_id": "item-new-456",
  "content_type": "question",
  "text_to_embed": "Calculate the limits: $\\lim_{x \\to 0} \\frac{\\sin(x)}{x}$.",
  "metadata": {
    "subject": "Calculus",
    "grade_level": 11
  }
}
```

### 1.2 Outputs (Collision Scorecard)
The agent returns the status of similarity evaluation along with references to potential duplicates.

```json
{
  "request_id": "dup-check-7711-xyz",
  "content_id": "item-new-456",
  "is_duplicate": false,
  "verdict": "Unique",
  "highest_similarity": 0.58,
  "collisions": []
}
```

If the similarity score exceeds similarity thresholds:

```json
{
  "request_id": "dup-check-7711-xyz",
  "content_id": "item-new-456",
  "is_duplicate": true,
  "verdict": "Duplicate",
  "highest_similarity": 0.94,
  "collisions": [
    {
      "colliding_content_id": "item-existing-101",
      "similarity_score": 0.94,
      "preview_text": "Find the limit: $\\lim_{x \\to 0} \\frac{\\sin x}{x}$.",
      "status": "active"
    }
  ]
}
```

---

## 2. Cosine Vector Bounds & Math

The agent computes the cosine similarity between the candidate vector $\mathbf{A}$ and database vectors $\mathbf{B}$:

$$\text{Cosine Similarity} = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \|\mathbf{B}\|}$$

The system operates under three distinct threshold bands:

| Similarity Score ($S$) | Classification | Action/Resolution Path |
|-----------------------|----------------|-----------------------|
| $S \ge 0.85$ | **Duplicate** | Immediately flag as duplicate. Block publishing. Reject the draft. |
| $0.70 \le S < 0.85$ | **Near-Duplicate** | Flag for human reviewer revision queue. Let a human review if it offers unique pedagogical value. |
| $S < 0.70$ | **Unique** | Auto-approve deduplication phase. Pass to validator/reviewer pipeline. |

---

## 3. Embedding & Vector DB Configuration

- **Embedding Model**: `text-embedding-3-small` (1536 dimensions) or `all-MiniLM-L6-v2` locally.
- **Distance Metric**: Cosine (equivalent to Dot Product if vectors are normalized).
- **Vector Database**: Qdrant running on port `6333`.
- **Index Type**: HNSW index with scalar quantization to maintain sub-10ms search times.

---

## 4. Communication Rules

### 4.1 Topics Subscribed
- `content.validation.passed`: Emitted by Content Validator Agent.

### 4.2 Topics Published
- `content.deduplicated.passed`: Published when the verdict is `Unique` (or approved by HITL override).
- `content.deduplicated.failed`: Published if verdict is `Duplicate`. Sent back to generator agents.

---

## 5. Metrics & Logging

### 5.1 Logs
Structured logs must contain:
- `content_id`, `request_id`
- `highest_similarity`
- `verdict` (`Unique` / `Near-Duplicate` / `Duplicate`)
- `qdrant_query_latency_ms`

### 5.2 Metrics
- `average_similarity_coefficient`: Rolling average of content similarities.
- `deduplication_failure_count`: Total blocked duplicate counts.
- `embedding_api_latency_ms`: Response time of embedding generation.

---

## 6. Security Posture
- **Vector Injection Protection**: Payloads are checked to prevent prompt injection attempts aimed at manipulating the embedding representation.
- **TLS encryption**: All connections to the Qdrant cluster are encrypted using TLS 1.3 with client certificate authentication.

---

## 7. Acceptance Criteria
1. The duplicate check must complete in < 200ms (including embedding generation and vector search).
2. Exactly identical text (whitespace normalized) must result in a similarity score of $1.00$ and be marked as `Duplicate`.
3. If Qdrant is unavailable, fall back to cached local metadata matches without blocking the entire pipeline.

## 8. Definition of Done (DoD)
- Qdrant index creation scripts written and verified in `operations/`.
- Unit tests cover all similarity threshold conditions.
- Vector search latency is benchmarked and documented in DOCUMENTATION.md.
