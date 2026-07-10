# Status Schema Specification

This schema defines the canonical workflow states and state transition policies for all educational assets and content deliverables in the Padhaku Ecosystem.

---

## 1. Overview
The Status schema enforces strict state-machine controls on content items. Resources are shielded from public client access until they reach the final approved validation states.

## 2. Purpose
To ensure that only validated, high-quality, and syllabus-aligned questions, notes, and worksheets are made visible to students.

## 3. Scope
Governs the `status` attribute inside the `metadata` blocks of all content entities.

---

## 4. Lifecycle States

| State | Role in Lifecycle | Allowed Previous States | Transition Rule |
| :--- | :--- | :--- | :--- |
| `DRAFT` | Content is being written or edited by a user. | None, `REJECTED` | Initial state. |
| `AI_GENERATED` | Raw content created by generator agents. | None | Automatically moves to `PENDING_REVIEW` if syntax checks pass. |
| `PENDING_REVIEW` | Queued for human verification (Peer or Faculty). | `DRAFT`, `AI_GENERATED` | Restricts asset visibility. |
| `REJECTED` | Flagged as wrong/plagiarized. | `PENDING_REVIEW` | Requires notes; returns to `DRAFT`. |
| `APPROVED` | Verification completed. Ready for publish. | `PENDING_REVIEW` | Queued in GCS sync queues. |
| `PUBLISHED` | Active, visible to users, indexed. | `APPROVED` | Sets `published_at` timestamp. |
| `ARCHIVED` | Deprecated syllabus or outdated resource. | `PUBLISHED` | Hidden from searches; retains history. |

---

## 5. Transition State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> DRAFT : User Created
    [*] --> AI_GENERATED : Agent Created
    
    DRAFT --> PENDING_REVIEW : Submit for Review
    AI_GENERATED --> PENDING_REVIEW : Auto Schema Validated
    
    PENDING_REVIEW --> APPROVED : Approvals Met
    PENDING_REVIEW --> REJECTED : Flagged / Typos
    
    REJECTED --> DRAFT : Re-open and Edit
    
    APPROVED --> PUBLISHED : CDN / DB Sync
    PUBLISHED --> ARCHIVED : Outdated / Syllabus Change
    ARCHIVED --> [*]
```

---

## 6. Validation Rules
1.  **Strict State Transition**: Reject update calls that attempt invalid state changes (e.g., direct jump from `DRAFT` to `PUBLISHED` bypassing `PENDING_REVIEW` or `APPROVED`).
2.  **Audit Enforcement**: Transitioning to `PUBLISHED` must populate the `published_at` UTC field in the metadata block.
3.  **Comments Requirement**: Demoting content to `REJECTED` requires submitting a review feedback log containing the reviewer's ID and comments.

---

## 7. Examples

```json
{
  "status": "PENDING_REVIEW",
  "review_comments": []
}
```

```json
{
  "status": "REJECTED",
  "review_comments": [
    {
      "reviewer_id": "c35a8f23-5e8a-4d76-88ab-fcf2d1396a89",
      "timestamp": "2026-07-10T13:28:05.000Z",
      "feedback": "Step 3 has a math sign error (+ instead of -). Please recalculate the integral."
    }
  ]
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Security Lock**: System databases must apply query filters to exclude resources where `status !== "PUBLISHED"` on student-facing apps.
*   **Audit Trail**: The review lifecycle actions should trigger event logs in an audit db for workflow diagnostics.

### Common Mistakes
*   *Soft Deleting by direct status deletion*: Overwriting records instead of transitioning them to `ARCHIVED` to preserve student progress indices.
*   *Bypassing review*: Allowing admins to write directly to `PUBLISHED` without going through system validators.

---

## 9. Future Enhancements
*   **Multi-Gate Review States**: Introduce specialized review statuses (e.g., `PENDING_PEER`, `PENDING_FACULTY`) to track bottleneck reviewers.
*   **Auto-Expiry Routines**: Automated cron jobs that archive items linked to outdated university syllabi (e.g., 2018 credit courses).
