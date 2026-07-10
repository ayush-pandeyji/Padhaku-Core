# Assignment Schema Specification

This schema defines the structure, guidelines, grading rubrics, files, deadlines, and policy rules for coursework assignments in the Padhaku Ecosystem.

---

## 1. Overview
The Assignment schema acts as the teacher's design contract for a coursework task. It maps instructions, deliverables, evaluation criteria, and deadline parameters.

## 2. Purpose
To standardize task specifications, enable AI-generated rubrics, and guide client applications in file uploads.

## 3. Scope
Applicable to all student coursework tasks on Padhaku Portal and Padhaku Juniors.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `difficulty` | Object | See [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md) | **Yes** | Estimated cognitive complexity rating. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Academic tagging and search indexes. |
| `title` | String | 5 to 150 characters | **Yes** | Academic title of the coursework. |
| `instructions` | String | 20 to 10000 characters | **Yes** | Rich markdown instructions and questions. |
| `due_date` | DateTime | ISO 8601 UTC | **Yes** | Coursework submission deadline. |
| `max_marks` | Float | Minimum: 1.0 | **Yes** | Total points available for perfect submission. |
| `allowed_formats` | Array | Mime-type strings | **Yes** | Restricts files (e.g. `application/pdf`). |
| `rubric` | Array | Rubric items (see below) | **Yes** | Grading criteria used by evaluators. |
| `attachments` | Array | Attachment items (see below) | No | Reference study sheets or templates. |
| `late_policy` | Object | Late rules (see below) | **Yes** | Configures late submission penalty rules. |

### `rubric` Array Item
*   `criteria` (String, **Req**): Dimension of evaluation (e.g., "Code correctness", "Mathematical derivations").
*   `description` (String, **Req**): Standards matching specific grades.
*   `weight_marks` (Float, **Req**): Maximum score allocated to this criteria.

### `attachments` Array Item
*   `file_name` (String, **Req**): Human-readable name of the file.
*   `file_url` (String, **Req**): Absolute cloud storage URI.
*   `size_bytes` (Integer, **Req**): File size limit checking.

### `late_policy` Block
*   `allowed` (Boolean, **Req**): Toggles submission acceptance after the due date.
*   `penalty_per_day_percent` (Float, **Req**): Percentage deducted per 24 hours past the deadline.
*   `max_days_allowed` (Integer, **Req**): Hard cutoff after which submissions are blocked.

---

## 5. Validation Rules
1.  **Rubric Score Balance**: The sum of `weight_marks` across all items in the `rubric` array must strictly equal `max_marks`.
2.  **Date Order Check**: The `due_date` must be set in the future relative to `metadata.created_at`.
3.  **Late Cutoff Range**: If `late_policy.allowed` is `false`, `penalty_per_day_percent` and `max_days_allowed` must be set to `0`.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md), [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md), and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   Referenced by student submission logs (defined in [submission.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/submission.schema.md)).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
    "platform": "padhaku-portal",
    "created_by": "t25e4c23-5e8a-4d76-88ab-fcf2d1396a22",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "b2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9811"
  },
  "difficulty": {
    "level": "HARD",
    "score_multiplier": 2.0,
    "bloom_level": "CREATE"
  },
  "tags": {
    "subject": "Compiler Design",
    "branch": "CSE",
    "chapter": "Syntax Analysis",
    "semester": 6,
    "university": "vtu",
    "curriculum": null,
    "exam": null,
    "topic": "LR Parsing Tables",
    "keywords": ["compilers", "lr parsing", "shift-reduce"]
  },
  "title": "LR(1) Parser Table Construction Assignment",
  "description": "Construct the LR(1) collection of items and build the transition table for the grammar provided in the attachments.",
  "instructions": "1. Review the grammar in the attached PDF.\n2. Sketch the LR(1) state transitions.\n3. Fill in the parsing table.\n4. Upload your solution as a single PDF.",
  "due_date": "2026-07-20T23:59:59.000Z",
  "max_marks": 20.0,
  "allowed_formats": [
    "application/pdf"
  ],
  "rubric": [
    {
      "criteria": "LR(1) Items Graph",
      "description": "Correctness of state states and transitions.",
      "weight_marks": 10.0
    },
    {
      "criteria": "Parsing Table Representation",
      "description": "Accurate Shift/Reduce/Accept entries.",
      "weight_marks": 10.0
    }
  ],
  "attachments": [
    {
      "file_name": "Grammar-Specification.pdf",
      "file_url": "https://storage.padhakuportal.com/assignments/compiler-design/grammar-spec-v1.pdf",
      "size_bytes": 102450
    }
  ],
  "late_policy": {
    "allowed": true,
    "penalty_per_day_percent": 10.0,
    "max_days_allowed": 3
  }
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Mime-Type Whitelists**: Client applications must validate uploaded file mime-types on the client side before triggering cloud storage bucket uploads.
*   **Flexible Rubrics**: Designing the rubric as an array of items allows developers to render dynamic input forms for teachers and graders.

### Common Mistakes
*   *Shorthand Rubrics*: Writing a raw text rubric rather than structuring it as an array, making automatic score tallying impossible.
*   *Timestamp Expiry*: Setting due dates without UTC markers, resulting in time drifts across students.

---

## 9. Future Enhancements
*   **Plagiarism Scanning Flag**: Toggles automated code/file similarity check on submission (`plagiarism_check_enabled: true`).
*   **Group Assignment Support**: Fields to register team assignments (`is_group_work`, `max_team_members`).
