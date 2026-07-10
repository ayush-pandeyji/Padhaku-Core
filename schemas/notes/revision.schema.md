# Revision Notes Schema Specification

This schema defines the structure for condensed revision cards, high-yield summaries, key formulas, and common student mistakes for exam preparation in the Padhaku Ecosystem.

---

## 1. Overview
The Revision schema structures short-form study aids. It provides bulleted concepts and alerts about common mistakes, supporting rapid review.

## 2. Purpose
To serve as the contract for generating quick study cards, populating mobile revision widgets, and training AI revision summarization models.

## 3. Scope
Used across Padhaku Portal and Padhaku Juniors mobile and web apps for revision modes.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard metadata auditing block. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Standard academic taxonomy tag block. |
| `parent_notes_id` | String | UUIDv4 format | **Yes** | Reference pointing to the detailed notes parent. |
| `quick_summary` | String | 10 to 500 characters | **Yes** | A 2-sentence summary of the topic. |
| `bullet_points` | Array | Strings, 3 to 10 items | **Yes** | Core takeaways, definitions, and rules. |
| `essential_formulas`| Array | Formula items (see below) | No | Mapped mathematical equations for quick lookup. |
| `common_mistakes` | Array | Pitfall items (see below) | **Yes** | Warnings about typical errors made by students. |
| `review_time_seconds`| Integer | Range: 30 to 300 | **Yes** | Time estimate in seconds to review this card. |

### `essential_formulas` Array Item
*   `name` (String, **Req**): Target equation name.
*   `latex_code` (String, **Req**): Mathematical expression in LaTeX format.

### `common_mistakes` Array Item
*   `pitfall` (String, **Req**): Typical error made by students (e.g., "Forgetting to check boundary conditions").
*   `correction` (String, **Req**): Recommended fix or rule (e.g., "Always verify if $n \\ge 1$").

---

## 5. Validation Rules
1.  **Strict Size Cap**: The `bullet_points` array must not exceed 10 items to prevent the revision card from turning into a detailed notes file.
2.  **Reading Speed Bounds**: `review_time_seconds` must be between 30 and 300 seconds, computed based on total words (typically target is 2 minutes).
3.  **Parent Validation**: The `parent_notes_id` must reference a valid Note asset.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   `parent_notes_id` references [notes.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/notes.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "r95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9813"
  },
  "tags": {
    "subject": "Discrete Mathematics",
    "branch": "CSE",
    "chapter": "Graph Theory",
    "semester": 4,
    "university": "vtu",
    "curriculum": null,
    "exam": "gate",
    "topic": "Graph Coloring",
    "keywords": ["graphs", "chromatic number"]
  },
  "parent_notes_id": "n95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
  "quick_summary": "Graph coloring assigns colors to vertices such that adjacent nodes have distinct colors. The minimum colors needed is the Chromatic Number ($\\chi(G)$).",
  "bullet_points": [
    "Chromatic number $\\chi(G)$ represents the minimum vertex color set.",
    "A graph with chromatic number $\\le 2$ is bipartite.",
    "Odd cycle graphs $C_{2k+1}$ always have $\\chi(C) = 3$.",
    "Even cycle graphs $C_{2k}$ always have $\\chi(C) = 2$."
  ],
  "essential_formulas": [
    {
      "name": "Chromatic Number of Cycle Graph",
      "latex_code": "$$\\chi(C_n) = 2 \\text{ (even } n\\text{), } 3 \\text{ (odd } n\\text{)}$$"
    }
  ],
  "common_mistakes": [
    {
      "pitfall": "Assuming bipartite graphs require 3 colors.",
      "correction": "Bipartite graphs are 2-colorable by definition. Verify connectivity."
    }
  ],
  "review_time_seconds": 90
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Mobile Optimizations**: Limiting character counts ensures revision blocks fit entirely within a standard mobile screen viewport without scrollbars.
*   **High Contrast Warning**: Pitfalls and corrections should be flagged with warning colors (e.g. Amber/Red backgrounds) in client applications to draw attention.

### Common Mistakes
*   *Replicating detailed concepts*: Writing paragraphs of text in `bullet_points` instead of short, single-sentence takeaways.

---

## 9. Future Enhancements
*   **Flashcard Conversion Hooks**: System prompts that automatically extract Q&A flashcards from the revision `bullet_points` and `common_mistakes` arrays.
*   **Revision Reminders**: Triggers to push these cards to students via Telegram/Push channels 24 hours before their scheduled college exams.
