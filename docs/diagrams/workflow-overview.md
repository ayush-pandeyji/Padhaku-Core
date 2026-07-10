# Workflow Overview

> **Scope:** Complete content lifecycle state machine — from the initial generation request through validation, human review, and final publication or rejection.

---

## Diagram

```mermaid
stateDiagram-v2
    [*] --> REQUESTED : "Teacher / Cron triggers job"

    REQUESTED --> GENERATING : "Agent dispatched by Hermes"
    GENERATING --> VALIDATING : "Content produced"
    GENERATING --> FAILED : "Agent error / timeout"

    VALIDATING --> DEDUP_CHECK : "Content passes quality check"
    VALIDATING --> FAILED : "Quality check fails"

    DEDUP_CHECK --> REVIEW_QUEUE : "No duplicate found"
    DEDUP_CHECK --> FAILED : "Duplicate detected"

    REVIEW_QUEUE --> APPROVED : "Auto-approve (score >= threshold)"
    REVIEW_QUEUE --> MANUAL_REVIEW : "Score below threshold"

    MANUAL_REVIEW --> APPROVED : "Admin approves"
    MANUAL_REVIEW --> NEEDS_EDIT : "Admin requests revision"
    MANUAL_REVIEW --> REJECTED : "Admin rejects"

    NEEDS_EDIT --> MANUAL_REVIEW : "Content revised and resubmitted"

    APPROVED --> PUBLISHING : "Publisher agent triggered"
    PUBLISHING --> PUBLISHED : "Content persisted and distributed"
    PUBLISHING --> FAILED : "Publish error"

    FAILED --> REQUESTED : "Manual retry"
    REJECTED --> [*]
    PUBLISHED --> [*]
```

---

## Explanation

The content lifecycle state machine defines every possible state a piece of AI-generated content can be in, and every valid transition between those states. It is the contract that all agents, pipeline services, and review interfaces must honour.

**Generation Phase** — A job begins in `REQUESTED` when a teacher submits a generation request or a scheduled cron job fires. Hermes dispatches the appropriate agent, moving the job to `GENERATING`. If the agent encounters an error or exceeds its timeout budget, the job transitions to `FAILED`. On success, the raw content moves to `VALIDATING`.

**Validation Phase** — The `content-validator-agent` evaluates the generated content against a rubric of quality criteria including curriculum alignment, factual plausibility, formatting standards, and language quality. Content that passes moves to `DEDUP_CHECK`, where the `duplicate-checker-agent` performs a semantic similarity search against the existing content corpus. Duplicate content is rejected by transitioning to `FAILED` with a duplicate-detected reason code.

**Review Phase** — Content that clears both validation gates enters `REVIEW_QUEUE`. If the validator's confidence score meets or exceeds a configurable threshold, the content is auto-approved without human intervention. Content scoring below the threshold enters `MANUAL_REVIEW`, where an admin may approve it, request edits (`NEEDS_EDIT`), or reject it outright. Edited content re-enters `MANUAL_REVIEW` for a final decision.

**Publication Phase** — Approved content transitions to `PUBLISHING`, where the `publisher-agent` persists the content to the production database and triggers downstream consumers (social media, search index updates, notification delivery). A successful publish results in the terminal `PUBLISHED` state. Failed publishes can be manually retried.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Dedup check after validation | Avoids expensive embedding search on content that fails basic quality gates |
| Auto-approve threshold | Reduces admin workload while preserving human oversight for low-confidence content |
| `NEEDS_EDIT` loop | Allows iterative refinement without full re-generation, saving LLM quota |
| `FAILED` retryable | All failure states are recoverable by design; no content is silently dropped |

---

## Related Documents

- [Review Pipeline](./review-pipeline.md)
- [Agent Architecture](./agent-architecture.md)
- [Database Overview](./database-overview.md)
- [← Diagrams Index](./README.md)
