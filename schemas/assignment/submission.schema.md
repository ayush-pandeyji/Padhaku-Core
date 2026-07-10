# Coursework Submission Schema Specification

This schema defines the structure for student submission files, grading evaluations, rubrics scores, and feedback parameters in the Padhaku Ecosystem.

---

## 1. Overview
The Submission schema records a student's attempt at an assignment, tracks grading status, and houses evaluations from human teachers or AI-assisted graders.

## 2. Purpose
To standardize student coursework data, support automatic grade calculators, and manage late-delivery penalties.

## 3. Scope
Linked directly to Assignments and student dashboards.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit block. Status maps submission states. |
| `assignment_id` | String | UUIDv4 format | **Yes** | Reference to the parent assignment task. |
| `student_id` | String | UUIDv4 format | **Yes** | Reference to the student profile ID. |
| `submitted_at` | DateTime | ISO 8601 UTC | **Yes** | Timestamp of upload. Used to check deadlines. |
| `files` | Array | File upload items | **Yes** | List of uploaded student answer files. |
| `evaluation_status`| String | Enum: `SUBMITTED`, `GRADING`, `GRADED` | **Yes** | Current status of grading pipeline. |
| `graded_at` | DateTime | ISO 8601 UTC (or null) | No | Timestamp when grader signed off. |
| `graded_by` | String | UUIDv4 (or null) | No | Grader User ID or AI Agent ID. |
| `rubric_scoring` | Array | Score items (see below) | No | Score breakout matching assignment rubrics. |
| `late_penalty` | Float | Minimum: 0.0 | **Yes** | Calculated marks penalty. |
| `final_score` | Float | Range: 0.0 to assignment max | No | Final score after late penalty deductions. |
| `plagiarism_score` | Float | Range: 0.0 to 1.0 | No | Semantic text similarity score. |

### `files` Array Item
*   `file_name` (String, **Req**): Original uploaded filename.
*   `file_url` (String, **Req**): Cloud storage path.
*   `size_bytes` (Integer, **Req**): Size checking.

### `rubric_scoring` Array Item
*   `criteria` (String, **Req**): Criteria name matching assignment rubric.
*   `score_awarded` (Float, **Req**): Points scored in this criteria.
*   `feedback` (String, **Req**): Specific notes explaining this score.

---

## 5. Validation Rules
1.  **Date Flow Check**: `submitted_at` must be greater than or equal to `metadata.created_at`.
2.  **Grading Completeness**: If `evaluation_status` is `GRADED`, `graded_at`, `graded_by`, `rubric_scoring`, and `final_score` must be populated.
3.  **Score Bound**: `final_score` must strictly be less than or equal to the linked assignment's `max_marks` minus `late_penalty`.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md).
*   `assignment_id` references [assignment.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/assignment.schema.md).
*   `student_id` and `graded_by` reference [user.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/users/user.schema.md).

---

## 7. Examples

### Submitted (Ungraded) Example
```json
{
  "metadata": {
    "id": "s95d9c24-5e8a-4d76-88ab-fcf2d1396a11",
    "platform": "padhaku-portal",
    "created_by": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-15T10:00:00.000Z",
    "updated_at": "2026-07-15T10:00:00.000Z",
    "published_at": null,
    "version": 1,
    "language": "en",
    "status": "PENDING_REVIEW",
    "visibility": "PRIVATE",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9833"
  },
  "assignment_id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
  "student_id": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "submitted_at": "2026-07-15T10:00:00.000Z",
  "files": [
    {
      "file_name": "MyLR1ParserTable.pdf",
      "file_url": "https://storage.padhakuportal.com/submissions/compiler-design/student-s25/LR1Table.pdf",
      "size_bytes": 85400
    }
  ],
  "evaluation_status": "SUBMITTED",
  "graded_at": null,
  "graded_by": null,
  "rubric_scoring": null,
  "late_penalty": 0.0,
  "final_score": null,
  "plagiarism_score": 0.05
}
```

### Graded Example
```json
{
  "metadata": {
    "id": "s95d9c24-5e8a-4d76-88ab-fcf2d1396a11",
    "platform": "padhaku-portal",
    "created_by": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-15T10:00:00.000Z",
    "updated_at": "2026-07-16T14:30:00.000Z",
    "published_at": null,
    "version": 2,
    "language": "en",
    "status": "APPROVED",
    "visibility": "PRIVATE",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9833"
  },
  "assignment_id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
  "student_id": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "submitted_at": "2026-07-15T10:00:00.000Z",
  "files": [
    {
      "file_name": "MyLR1ParserTable.pdf",
      "file_url": "https://storage.padhakuportal.com/submissions/compiler-design/student-s25/LR1Table.pdf",
      "size_bytes": 85400
    }
  ],
  "evaluation_status": "GRADED",
  "graded_at": "2026-07-16T14:30:00.000Z",
  "graded_by": "t25e4c23-5e8a-4d76-88ab-fcf2d1396a22",
  "rubric_scoring": [
    {
      "criteria": "LR(1) Items Graph",
      "score_awarded": 9.0,
      "feedback": "Graph is mostly correct, missed one transition from state 4 to state 7."
    },
    {
      "criteria": "Parsing Table Representation",
      "score_awarded": 10.0,
      "feedback": "Perfect table parsing alignment."
    }
  ],
  "late_penalty": 0.0,
  "final_score": 19.0,
  "plagiarism_score": 0.05
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Immutable Submission Files**: The URL to a student's PDF should never be updated. If the student resubmits, create a new submission record with incremented version controls.
*   **Late Policy Execution**: The grading engine calculations must subtract the late penalty from the total score:
    $$\text{Final Score} = \text{Score Awarded} - \left( \text{Max Marks} \times \frac{\text{Late Days} \times \text{Daily Penalty Percent}}{100} \right)$$

### Common Mistakes
*   *Modifying assignments directly*: Attempting to store the student's submission files array directly within the assignment configuration, causing database document sizing issues.

---

## 9. Future Enhancements
*   **Audio Feedback Attachments**: Support recording audio commentary from teachers (`teacher_audio_feedback_url: "/audio/..."`).
*   **AI Auto-Grader Integration**: Triggers for automated code grading systems that automatically evaluate submission files and populate rubric scores.
