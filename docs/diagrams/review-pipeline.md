# Review Pipeline

> **Scope:** Detailed human-in-the-loop review process — from automated AI scoring through conditional manual review to final admin disposition.

---

## Diagram

```mermaid
flowchart TD
    A["Content enters\nREVIEW_QUEUE"] --> B["content-validator-agent\nscores content"]

    B --> C{"Score >= threshold?\n(configurable, default 0.85)"}

    C -->|"Yes"| D["Auto-Approve\nNo human intervention"]
    C -->|"No"| E["Assign to\nManual Review Queue"]

    D --> F["Transition to APPROVED\nNotify publisher-agent"]

    E --> G["Admin Dashboard\nshows pending review"]
    G --> H["Admin reads content\nand AI score report"]

    H --> I{"Admin Decision"}

    I -->|"Approve"| J["Mark APPROVED\nLog audit entry"]
    I -->|"Request Edit"| K["Mark NEEDS_EDIT\nNotify original requester"]
    I -->|"Reject"| L["Mark REJECTED\nLog rejection reason"]

    K --> M["Requester edits\nor AI re-generates section"]
    M --> E

    J --> F
    L --> N["Send rejection\nnotification"]
    N --> O["Terminal: REJECTED"]

    F --> P["publisher-agent\npublishes content"]
    P --> Q["Terminal: PUBLISHED"]

    style D fill:#22c55e,color:#fff
    style J fill:#22c55e,color:#fff
    style L fill:#ef4444,color:#fff
    style O fill:#ef4444,color:#fff
    style Q fill:#3b82f6,color:#fff
```

---

## Explanation

The review pipeline implements a **tiered quality gate** that balances throughput with editorial integrity. Its core principle is that high-confidence content should never be blocked by manual review bottlenecks, while low-confidence content must always receive human oversight.

**Automated Scoring** — Every piece of content that completes generation passes through `content-validator-agent`, which produces a composite score between 0.0 and 1.0. The score reflects a weighted rubric covering curriculum alignment, factual plausibility, language quality, formatting compliance, and pedagogical appropriateness. The exact weighting per content type is configurable in the platform's runtime settings.

**Auto-Approve Path** — Content scoring at or above the configured threshold (default 0.85) bypasses the manual queue entirely and transitions directly to `APPROVED`. An audit entry is still written for every auto-approval, and the approval is attributed to the validation system rather than a human actor, preserving a complete audit trail.

**Manual Review Path** — Content below the threshold is assigned to the Manual Review Queue and surfaced in the Admin Dashboard alongside the full AI score report, which includes per-criterion breakdowns and the model's confidence rationale. Admins can take one of three actions: **Approve** (overriding the low AI score), **Request Edit** (returning the content to the requester for revision), or **Reject** (with a mandatory rejection reason).

**Edit Loop** — The `NEEDS_EDIT` path is designed to be lightweight. The original requester (or an AI re-generation pass) addresses the admin's feedback, and the revised content re-enters the manual queue for a final decision. This loop can repeat, but each iteration is logged to prevent infinite revision cycles.

**Notification and Audit** — Every terminal state (Approved, Rejected) triggers a notification to the relevant stakeholders via `notification-agent`, and a corresponding entry is written to the immutable `AUDIT_LOG`.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Configurable threshold | Allows teams to tighten or relax the auto-approve bar by content type or subject area |
| Per-criterion score breakdown | Gives admins actionable context, not just a pass/fail result |
| Mandatory rejection reason | Feeds back into agent prompt tuning and quality metrics over time |
| Audit entry on auto-approvals | Ensures compliance-grade traceability regardless of path taken |

---

## Related Documents

- [Workflow Overview](./workflow-overview.md)
- [Agent Architecture](./agent-architecture.md)
- [Database Overview](./database-overview.md)
- [Admin Dashboard Guide](../workflows/review-process.md)
- [← Diagrams Index](./README.md)
