# Notes Schema Specification

This schema defines the structure for academic study guides, learning objectives, key concepts, mathematical formulas, and examples in the Padhaku Ecosystem.

---

## 1. Overview
The Notes schema models detailed chapter-level study materials. It partitions learning resources into clean, conceptual nodes rather than long, unformatted documents, enabling responsive frontends to render tabbed views and flashcards.

## 2. Purpose
To standardize academic contents, support formula search indexing, and configure inputs for AI-driven lesson validators.

## 3. Scope
Used to distribute textbook notes, teacher handouts, and lecture resources on Padhaku Portal and Padhaku Juniors.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `difficulty` | Object | See [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md) | **Yes** | Cognitive rating level. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Chapter, topic, and exam tags. |
| `topic_title` | String | 5 to 150 characters | **Yes** | Academic topic header. |
| `learning_objectives` | Array | Strings, Max 10 items | **Yes** | Key skills gained after reading this note. |
| `summary` | String | 50 to 1000 characters | **Yes** | High-level summary of the topic. |
| `concepts` | Array | Concept nodes (see below) | **Yes** | Breakdown of distinct subject theories. |
| `formulas` | Array | Formula items (see below) | No | List of key mathematical definitions. |
| `examples` | Array | Example items (see below) | No | Solved exercises demonstrating concepts. |
| `reading_time_minutes` | Integer | Range: 1 to 60 | **Yes** | Estimated time required to read. |
| `references` | Array | Strings, Max 5 items | No | Academic textbooks and syllabus codes. |
| `related_assets` | Array | UUIDv4 references | No | Links to related quizzes, DPPs, or notes. |

### `concepts` Array Item
*   `concept_title` (String, **Req**): Sub-topic title (e.g., "Pointers vs References").
*   `body_text` (String, **Req**): Core theoretical explanation. Supports Markdown/LaTeX.
*   `visual_prompt` (String, Opt): Alt-text prompt description used by AI to generate graphs.

### `formulas` Array Item
*   `name` (String, **Req**): Algebraic name of the equation (e.g., "Euler's Formula").
*   `latex_code` (String, **Req**): Equation formatted in LaTeX math script.
*   `explanation` (String, **Req**): Meaning of the variables inside the equation.

### `examples` Array Item
*   `question` (String, **Req**): Solved task or calculation statement.
*   `solution` (String, **Req**): Step-by-step solution derivation. Supports LaTeX.

---

## 5. Validation Rules
1.  **Reading Time Estimation**: The `reading_time_minutes` value must be computed using the total word count of `summary` and all `concepts` body texts divided by 200 (standard WPM reading speed), rounded to the nearest integer.
2.  **LaTeX Tag Balance**: Formula structures inside the `formulas` list must strictly wrap equations in double dollar signs (`$$...$$`).
3.  **Unique Concepts**: Every concept in the `concepts` list must contain a unique `concept_title`.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md), [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md), and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   `related_assets` contains references pointing to other Note IDs or Quiz IDs.
*   Linked to [revision.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/revision.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "n95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9812"
  },
  "difficulty": {
    "level": "MEDIUM",
    "score_multiplier": 1.5,
    "bloom_level": "UNDERSTAND"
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
    "keywords": ["graphs", "chromatic number", "coloring"]
  },
  "topic_title": "Graph Coloring and Chromatic Numbers",
  "learning_objectives": [
    "Define chromatic number of a simple graph.",
    "Calculate the chromatic number for standard graph families.",
    "Apply graph coloring algorithms to scheduling problems."
  ],
  "summary": "This note introduces vertex coloring, the definition of chromatic number ($$\\chi(G)$$), properties of colorings, and applications like frequency assignment.",
  "concepts": [
    {
      "concept_title": "Vertex Coloring Definition",
      "body_text": "A **vertex coloring** of a graph $G = (V, E)$ is an assignment of colors to the vertices of $G$ such that no two adjacent vertices share the same color. The minimum number of colors needed is called the **chromatic number**, denoted by $\\chi(G)$."
    }
  ],
  "formulas": [
    {
      "name": "Chromatic Number of Complete Graph",
      "latex_code": "$$\\chi(K_n) = n$$",
      "explanation": "Every vertex in a complete graph $K_n$ is adjacent to all other vertices, requiring $n$ distinct colors."
    }
  ],
  "examples": [
    {
      "question": "Find the chromatic number of a cycle graph $C_5$.",
      "solution": "1. Let vertices be $v_1, v_2, v_3, v_4, v_5$ in order.\n2. Assign Color 1 to $v_1$.\n3. $v_2$ adjacent to $v_1$, assign Color 2.\n4. $v_3$ adjacent to $v_2$, assign Color 1.\n5. $v_4$ adjacent to $v_3$, assign Color 2.\n6. $v_5$ adjacent to $v_4$ and $v_1$. Since $v_1$ has Color 1 and $v_4$ has Color 2, $v_5$ requires Color 3.\n7. Hence, $\\chi(C_5) = 3$. Generally, odd cycles require 3 colors."
    }
  ],
  "reading_time_minutes": 10,
  "references": [
    "Rosen, Discrete Mathematics and its Applications, Page 678"
  ],
  "related_assets": [
    "q95d9c24-5e8a-4d76-88ab-fcf2d1396a55"
  ]
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Granular Concept Nodes**: Storing the concepts in an array rather than a single rich-text string allows mobile clients to render notes in swipeable, bite-sized slides.
*   **Formula Search Indexing**: Isolating the `formulas` block enables search algorithms to index math terms directly into dedicated equation search engines.

### Common Mistakes
*   *Hardcoding LaTeX scripts*: Omitting escape slashes in equations, rendering mathematical content broken on frontend KaTeX engines.
*   *Monolithic text block*: Writing the entire note as a single Markdown string inside a `content` property, blocking mobile layout customization.

---

## 9. Future Enhancements
*   **Interactive Diagram Embeds**: Support rendering structured diagrams (e.g. Mermaid scripts, coordinate schemas) inside concept blocks.
*   **Text-to-Speech Narration Hooks**: Support linking generated audio narration files (`audio_narrative_url: "/assets/audio/..."`) for auditively-assisted learning.
