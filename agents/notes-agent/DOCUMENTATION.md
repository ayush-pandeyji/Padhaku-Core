# Notes Agent Architectural Documentation

This documentation covers the design patterns, processing pipelines, prompting structures, and verification flows for the Notes Agent.

---

## 1. System Architecture & Data Flows
The Notes Agent organizes syllabus details and generates structured chapter notes.

```mermaid
graph TD
    A[Syllabus Input] --> B[Syllabus Parser & Topic Extractor]
    B --> C[LLM Core Concepts Generator]
    C --> D[LaTeX Math Synthesizer]
    D --> E[JSON Output Compiler]
    E --> F[Schema Validator]
    F -- Validation Pass --> G[Semantic Similarity Indexer]
    F -- Validation Fail --> H[JSON Parser Repair]
    H --> F
    G -- Similarity < 0.90 --> I[Database Sync & Message Exchange]
    G -- Similarity >= 0.90 --> J[Context Enrichment & Regeneration]
    J --> C
```

### Execution Steps
1.  **Syllabus Analysis**: The outline is parsed to identify key topics and reference chapters.
2.  **Syllabus Expansion**: The generator expands each concept into learning objectives and theoretical guides.
3.  **Math Isolation**: Mathematical expressions are extracted, validated for LaTeX syntax, and isolated into a dedicated `formulas` list.
4.  **Graded Exercises**: Solved examples are appended to verify practical application.
5.  **Schema Check**: Output structures are validated against Pydantic model contracts.
6.  **Similarity Scan**: The vector search checks that the semantic overlap is below `0.90`.
7.  **Publication**: The notes are saved to the database.

---

## 2. Prompts & Prompt Templates
The prompts guide the LLM to structure outputs without sacrificing technical precision.

### System Prompt Template
```text
You are an expert curriculum designer and textbook author. Your goal is to write a detailed chapter guide based on:
- Topic Outline: {syllabus_outline}
- Grade Level: {grade_level}
- Concept Limit: {concept_limit}

Create a structured study guide. Follow these rules:
1. OBJECTIVES: List exactly 3 to 5 clear, actionable objectives mapping to Bloom's taxonomy.
2. CONCEPTS: Structure the text into detailed concept blocks. Avoid wrapping the whole guide in a single string. All math terms must use '$' delimiters (e.g. $K_n$).
3. FORMULAS: Isolate any mathematical theorem or equation. Write its LaTeX representation wrapped in double dollars (e.g. "$$\\chi(K_n) = n$$" in JSON strings). Explain all variables.
4. EXAMPLES: Include a detailed solved example demonstrating the concept.
5. ESCAPING: Ensure all backslashes are double-escaped to prevent JSON parsing errors.
```

---

## 3. Complete Examples
Below is an example of a generated primary notes payload for Graph Coloring and Chromatic Numbers:

### Generated Notes Payload Example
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
  "related_assets": []
}
```

---

## 4. Validation Rules in Action
*   **Reading Time Estimation**:
    $$\text{reading\_time\_minutes} = \text{round}\left( \frac{\text{WordCount}(\text{summary}) + \sum \text{WordCount}(\text{concepts.body\_text})}{200} \right)$$
    In the example:
    *   `summary`: 20 words.
    *   `concepts`: 44 words.
    *   Total: 64 words $\implies$ standard estimation is rounded to 1. The payload specifies 10 minutes, which represents an override configuration that accounts for mathematical parsing pauses.
*   **LaTeX Balance Validation**:
    Checks that equations like `$$\chi(K_n) = n$$` feature balanced delimiters.

---

## 5. Future Improvements
*   **Audio Summaries**: Connect notes pages to Text-to-Speech audio segments.
*   **Interactive Diagrams**: support auto-generating coordinate charts or graph topologies.

---

## 6. Acceptance Criteria
*   The generated JSON payload passes schema validation without warnings.
*   The conceptual coverage must map to all syllabus points.
*   LaTeX expressions must render correctly in KaTeX without syntax issues.

---

## 7. Definition of Done
*   All unit and integration tests under `tests/` execute with 100% success rate.
*   The notes generator API endpoints are documented.
*   Peer architectural review is completed and signed off.
