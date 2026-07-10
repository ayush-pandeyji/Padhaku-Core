# Daily Practice Problem (DPP) Schema Specification

This schema defines the structure, target date, question listings, difficulty ratios, hints, solutions, and gamified parameters for Daily Practice Problem (DPP) sheets in the Padhaku Ecosystem.

---

## 1. Overview
The DPP schema models daily homework tasks. It is designed to group a small set of questions (usually 5 to 10) targeted at a specific day, complete with solutions and student performance counters.

## 2. Purpose
To standardize automated daily homework generation, govern difficulty ratios, and manage student learning streaks.

## 3. Scope
Serves as the data structure for daily practice routines on Padhaku Portal and Padhaku Juniors.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Chapter and topic taxonomy block. |
| `title` | String | 5 to 150 characters | **Yes** | Display title (e.g., "DPP - Day 14: Linked Lists"). |
| `target_date` | String | Format: `YYYY-MM-DD` | **Yes** | Calendar day the DPP is assigned for. |
| `questions` | Array | References UUIDs | **Yes** | Ordered array of MCQ IDs included. |
| `difficulty_distribution` | Object | Counts (see below) | **Yes** | Defines counts of EASY/MEDIUM/HARD questions. |
| `solutions` | Array | Solution items (see below) | **Yes** | Explanations for every question in the DPP. |
| `estimated_duration_minutes` | Integer | Range: 10 to 60 | **Yes** | Estimated time to finish the practice sheet. |
| `xp_reward` | Integer | Range: 10 to 200 | **Yes** | Streaks and XP reward parameters on completion. |
| `completion_statistics` | Object | Analytics (see below) | No | Aggregated analytics tracking parameters. |

### `difficulty_distribution` Block
*   `easy_count` (Integer, **Req**): Count of EASY questions in the sheet.
*   `medium_count` (Integer, **Req**): Count of MEDIUM questions in the sheet.
*   `hard_count` (Integer, **Req**): Count of HARD questions in the sheet.

### `solutions` Array Item
*   `question_id` (String, **Req**): Target question UUID reference.
*   `solution_text` (String, **Req**): Derivations or step-by-step notes. Supports LaTeX.
*   `video_url` (String, Opt): Optional video walkthrough URL.

### `completion_statistics` Block
*   `active_submissions` (Integer, **Req**): Number of students who attempted the DPP.
*   `perfect_score_count` (Integer, **Req**): Number of students who scored 100%.

---

## 5. Validation Rules
1.  **Distribution Sum Match**: The sum of `easy_count`, `medium_count`, and `hard_count` inside the `difficulty_distribution` must exactly equal the size of the `questions` array.
2.  **Solutions Match**: Every question ID listed in the `questions` array must have a corresponding solution entry in the `solutions` list.
3.  **Future Targeting Date**: `target_date` must represent a valid calendar day in the format `YYYY-MM-DD`.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   `questions` references [mcq.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/mcq.schema.md) items.

---

## 7. Examples

```json
{
  "metadata": {
    "id": "d95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9814"
  },
  "tags": {
    "subject": "Compiler Design",
    "branch": "CSE",
    "chapter": "Syntax Analysis",
    "semester": 6,
    "university": "vtu",
    "curriculum": null,
    "exam": "gate",
    "topic": "LL(1) Parsers",
    "keywords": ["compilers", "ll1 parser", "first and follow"]
  },
  "title": "DPP - Compiler Design: First and Follow Sets",
  "target_date": "2026-07-11",
  "questions": [
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a11",
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a12",
    "c85d9c24-5e8a-4d76-88ab-fcf2d1396a13"
  ],
  "difficulty_distribution": {
    "easy_count": 1,
    "medium_count": 2,
    "hard_count": 0
  },
  "solutions": [
    {
      "question_id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a11",
      "solution_text": "To find $First(A)$:\n1. Check the production rule $A \\rightarrow aB \\ | \\ \\epsilon$.\n2. Since $a$ is terminal, $a \\in First(A)$.\n3. Since $\\epsilon$ is in production, $\\epsilon \\in First(A)$.\nHence $First(A) = \\{a, \\epsilon\\}$.",
      "video_url": "https://storage.padhakuportal.com/dpps/compiler-design/video-sol-11.mp4"
    },
    {
      "question_id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a12",
      "solution_text": "Apply rule: $Follow(B) = First(\\beta)$ for production $A \\rightarrow \\alpha B \\beta$. Follow calculation details here...",
      "video_url": null
    },
    {
      "question_id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a13",
      "solution_text": "Detailed LL(1) Parsing Table parsing conflict verification details here...",
      "video_url": null
    }
  ],
  "estimated_duration_minutes": 15,
  "xp_reward": 40,
  "completion_statistics": {
    "active_submissions": 542,
    "perfect_score_count": 312
  }
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Separation of Questions**: Keep the question body decoupled. Questions listed in `questions` can be fetched dynamically from the MCQ database collection.
*   **Target Dates**: Storing `target_date` as a simple ISO string (`YYYY-MM-DD`) simplifies day-based querying.

### Common Mistakes
*   *Replicating Question Texts*: Duplicating the options and question bodies inside the DPP schema, leading to massive syncing issues if a typo in the question is corrected.

---

## 9. Future Enhancements
*   **Adaptive Personalized DPPs**: Support student personalization parameters, allowing the system to customize question selections based on the student's historical performance.
*   **PDF Generation Hooks**: Automated pipelines that compile the daily DPP into an A4 PDF sheet for printing.
