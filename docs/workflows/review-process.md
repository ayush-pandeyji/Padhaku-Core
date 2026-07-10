# Content Review Process Specification

This document details the standards, routing rules, checklists, and escalation paths for reviewing and validating educational content assets before they are approved for release in the Padhaku Ecosystem.

---

## 1. Overview

Once content passes automated schema checks and duplicate validation, it enters the **Review Phase**. In this phase, human reviewers (peer editors and faculty experts) verify the pedagogical accuracy, alignment, formatting, and safety of the content. This gate ensures that AI-generated artifacts and drafts meet high standards before public release.

---

## 2. Purpose

The review process aims to:
*   Enforce academic accuracy and conceptual clarity.
*   Standardize reviewer workloads and establish Service Level Agreements (SLAs) for content validation.
*   Provide a structured feedback mechanism for items returned to `NEEDS_REVISION`.
*   Establish clear escalation protocols for disputed content decisions.

---

## 3. Scope

This specification governs the activities, queues, and metadata logging associated with the `PENDING_REVIEW` and `NEEDS_REVISION` states. It applies to:
*   **Users**: Subject Matter Experts (SMEs), Faculty Members, Peer Reviewers, and Content Managers.
*   **Systems**: Reviewer Triage Engine, Queue Load Balancer, and Review Portals.

---

## 4. Reviewer Assignment & Triage Engine

The Triage Engine automatically routes content items landing in `PENDING_REVIEW` to specific reviewer queues based on a set of system rules.

```
                  ┌──────────────────────┐
                  │ Content Item enters  │
                  │   PENDING_REVIEW     │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │    Triage Engine     │
                  └──────────┬───────────┘
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
   [High-Stakes Assets]             [Standard Assets]
 (JEE/NEET Mock Questions)       (Daily Practice Problems)
            │                                 │
            ▼                                 ▼
┌──────────────────────┐           ┌──────────────────────┐
│  Double-Blind Queue  │           │  Single-Review Queue │
│ (Assigned to 2 SMEs) │           │  (Assigned to 1 SME) │
└──────────┬───────────┘           └──────────┬───────────┘
           │                                  │
           ├──────────────────────────────────┘
           ▼
┌───────────────────────────────┐
│ Subject Specialty Filtering   │
│ (Matches tags to reviewer)    │
└──────────┬────────────────────┘
           │
           ▼
┌───────────────────────────────┐
│ Load-Balancing & SLA Trigger  │
│ (Max 15 active jobs per SME)  │
└───────────────────────────────┘
```

### Routing and Logic Rules

1.  **Subject Specialty Matching**: The engine reads the `metadata.tags` (e.g., `physics`, `thermodynamics`, `calculus`) and matches them with available reviewer profiles. Reviewers must possess certified credentials for that specific subject cluster.
2.  **Load Balancing**: To prevent reviewer burnout, the system enforces a maximum cap of **15 active review assignments** per reviewer. If a reviewer is at capacity, the engine skips them and assigns the item to the next available reviewer.
3.  **SLA Time-Limits**:
    *   **Standard Review (Peer Review)**: Must be completed within **24 hours** of assignment.
    *   **Expert Review (Faculty Review)**: Must be completed within **48 hours** of assignment.
    *   **Breach Policy**: If a reviewer breaches the SLA, the triage engine revokes the assignment, logs a ticket, re-routes the item to an active reviewer, and issues a Slack alert to the Content Lead.

---

## 5. Review Quality Checklists

Reviewers must complete three distinct sub-checklists before they can transition an asset's state.

### Checklist 1: Pedagogical Quality
*   **Accuracy Check**: Are the statements, formulas, diagrams, and numerical calculations mathematically and scientifically correct?
*   **Explanation Quality**: Does the explanation provide clear, step-by-step reasoning rather than just presenting the final answer?
*   **Difficulty Calibration**: Is the assigned difficulty tag (`EASY`, `MEDIUM`, `HARD`) accurate relative to target syllabus benchmarks?
*   **Cognitive Load**: Is the wording clear and free of unnecessary jargon that might distract students?

### Checklist 2: Formatting & Metadata
*   **Math Rendering**: Are mathematical and chemical equations formatted using LaTeX wrappers (`$...$` for inline, `$$...$$` for block elements)?
*   **Schema Consistency**: Does the payload respect key restrictions (e.g., lowercase snake_case JSON properties)?
*   **Tag Alignment**: Are chapter names, curriculum board profiles, and school levels correctly applied?

### Checklist 3: Safety & Guidelines
*   **Policy Compliance**: Is the question free of promotional text, offensive language, political references, or bias?
*   **Copyright Verification**: Does the content represent original phrasing or is it a copy-paste violation of restricted textbooks?

---

## 6. Decision Rules & Escalation Paths

Once a reviewer evaluates the checklists, they must apply one of the following decision paths:

```
                            ┌───────────────────┐
                            │ Review Evaluation │
                            └─────────┬─────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            ▼                         ▼                         ▼
      [All Passed]             [Minor Defects]           [Major Conflicts]
            │                         │                         │
            ▼                         ▼                         ▼
    ┌───────────────┐         ┌───────────────┐         ┌───────────────┐
    │   State:      │         │   State:      │         │   Escalate:   │
    │  APPROVED     │         │NEEDS_REVISION │         │ HOD Arbiter   │
    └───────────────┘         └───────────────┘         └───────────────┘
```

### A. Transition to `APPROVED`
*   **Criteria**: All elements of the Pedagogical, Formatting, and Safety checklists are marked as **PASSED**.
*   **Requirement**: The reviewer logs their unique UUID, timestamp, and a summary confirmation.

### B. Transition to `NEEDS_REVISION`
*   **Criteria**: Any checklist element is marked as **FAILED**.
*   **Requirement**: The reviewer must select the failing category, specify the exact issue in the comment log, and provide action steps for the editor.
*   **Return Path**: The author edits the item, transitioning the state to `DRAFT` or `SCHEMA_VALIDATION` to restart the verification loop.

### C. Double-Blind and Conflict Resolution
*   **High-Stakes Items**: JEE/NEET mock exam questions undergo double-blind reviews by two independent reviewers.
*   **Conflict Resolution Rule**:
    *   If **both** reviewers approve, the item transitions to `APPROVED`.
    *   If **both** request revisions, the item transitions to `NEEDS_REVISION`.
    *   If reviews conflict (e.g., Reviewer A approves, Reviewer B requests revision), the system escalates the item to the **Head of Department (HOD)** queue for final arbitration.

### D. Auto-Approval Policies
*   **Eligibility**: Only minor typographical corrections (like adding a missing comma or updating metadata tags) made by senior faculty members can bypass peer review.
*   **Translation Syncs**: Content translated from approved base English documents using certified machine-translation engines with a translation confidence score $>98\%$ is automatically marked as `APPROVED`.

---

## 7. Concrete Examples

### Scenario: Peer Review Evaluation Log

This JSON snippet demonstrates a completed checklist audit log attached to an item transitioning to `NEEDS_REVISION` due to a LaTeX error:

```json
{
  "asset_id": "c35a8f23-5e8a-4d76-88ab-fcf2d1396a89",
  "assigned_to": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "review_role": "PEER_REVIEWER",
  "assigned_at": "2026-07-10T09:00:00.000Z",
  "completed_at": "2026-07-10T14:15:30.000Z",
  "checklist_results": {
    "pedagogical_accuracy": {
      "status": "PASSED",
      "comments": "The physics calculation is correct."
    },
    "formatting_latex": {
      "status": "FAILED",
      "comments": "The formula for final velocity was written as plain text 'v = u + at' instead of using LaTeX wrappers: '$v = u + at$'."
    },
    "safety_compliance": {
      "status": "PASSED",
      "comments": "Syllabus aligned."
    }
  },
  "final_decision": "NEEDS_REVISION",
  "escalated": false,
  "action_comments": "Please wrap all variables in $ tags. The subscript equations in step 2 also need formatting."
}
```

---

## 8. Best Practices

1.  **Objective Comments**: Reviewers must point to specific lines or equation blocks in their comments. Avoid vague feedback like `"fix formatting"` or `"re-check calculations"`.
2.  **Separate Review Roles**: Ensure that the user who drafted the content (`created_by`) is blocked by database validation rules from reviewing the same asset.
3.  **Regular Queue Sweeping**: Run automated scheduler tasks twice daily to clean up stale assignments that are approaching SLA limits.
4.  **Math Equation Inspection**: Reviewers should use preview modes to verify that LaTeX equations render correctly on both desktop and mobile layouts.

---

## 9. Common Mistakes

*   **Self-Approving Content**: Bypassing validation settings to let authors approve their own edits, leading to undetected grammatical or logical errors.
*   **Ignoring SLA Escalations**: Letting tasks pile up in reviewer queues past SLA deadlines, causing delays in release schedules.
*   **Vague Feedback Logs**: Transitioning items to `NEEDS_REVISION` with empty feedback fields, leaving the generating agent or editor without context on what to correct.

---

## 10. Future Enhancements

*   **LLM Pre-Triage**: A lightweight LLM model that scans submissions for LaTeX errors and returns them to `NEEDS_REVISION` before human reviewers ever see them.
*   **Reviewer Gamification**: Leaderboards and performance tracking statistics inside the admin dashboard to reward reviewers who meet SLA deadlines.
*   **Dynamic Workload Allocation**: Triage engine adjustments that dynamically lower reviewer limits during university exam seasons to adjust for faculty availability.

---

## 11. References

*   **Global Validation Standards**: [validation-rules.md](file:///a:/GitHub/Padhaku-Core/schemas/validation-rules.md)
*   **Status Transitions**: [content-lifecycle.md](file:///a:/GitHub/Padhaku-Core/docs/workflows/content-lifecycle.md)
*   **Quiz Schema Format**: [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md)
