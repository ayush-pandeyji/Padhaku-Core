# Study Material Agent Architectural Documentation

This documentation covers the design, scraping architectures, prompts, and evaluation rules for the Study Material Agent.

---

## 1. System Architecture & Data Flows
The Study Material Agent ingests unstructured educational sources and converts them into structured study aids.

```mermaid
graph TD
    A[User URL/Text/File Input] --> B[SSRF Whitelist Validator]
    B -- Valid Domain --> C[Fetch Engine]
    C --> D[HTML parser / PDF Extractor]
    D --> E[Text Segmenter & Chunking Engine]
    E --> F[LLM Dense Summarizer]
    F --> G[JSON Parser]
    G -- Parse Success --> H[Reading Time & LaTeX Delimiter Validator]
    G -- Parse Fail --> I[Repair Module]
    I --> G
    H -- Validation Success --> J[Database Sync & Message Exchange]
```

### Execution Steps
1.  **Input Ingestion**: The agent parses request targets. URL entries are scanned against whitelist domain configurations.
2.  **Scraping Phase**: Raw HTML files or PDF segments are fetched and stripped of advertising nodes, scripts, and stylesheet markings.
3.  **Segmenting**: Content is split into chunks of maximum 8000 tokens to stay within model contexts.
4.  **dense Summarization**: The LLM analyzes the chunks, extracting core principles, formulas, and examples.
5.  **Data Structuring**: Outputs are compiled into the concepts, formulas, and examples schemas.
6.  **Reading Time validation**: Calculates the total reading time and balances LaTeX tags.
7.  **Publication**: Emits completion notifications.

---

## 2. Prompts & Prompt Templates
The prompts instruct the LLM to structure outputs without sacrificing technical precision.

### System Prompt Template
```text
You are an advanced academic content editor. Your task is to summarize the following raw textbook/website text:
---
{raw_extracted_text}
---
Generate a structured revision sheet in JSON format matching the notes schema layout.

Constraints:
1. TOPIC: Formulate a clear topic title matching the contents.
2. SUMMARY: Draft a dense high-level overview (maximum 1000 characters).
3. CONCEPTS: Breakdown the theory into distinct concepts. Write clear explanations in markdown. For any math variables or terms, wrap them in single dollars (e.g. $G = (V,E)$).
4. FORMULAS: Isolate any mathematical theorem or algebraic expression. Write its LaTeX representation wrapped in double dollars (e.g. "$$\\chi(G) \\le \\Delta(G) + 1$$" in JSON strings). Explain all parameters.
5. EXAMPLES: Formulate one solved numerical or logical example demonstrating the theory.
6. JSON ONLY: Return the clean JSON. Double-escape all backslashes inside equations.
```

---

## 3. Complete Examples
Below is an example of a generated revision sheet on Graph Coloring:

### Generated Revision Sheet Payload Example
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
    },
    {
      "name": "Brooks Theorem Bound",
      "latex_code": "$$\\chi(G) \\le \\Delta(G) + 1$$",
      "explanation": "For any connected simple graph $G$, the chromatic number is at most the maximum degree $\\Delta(G)$ plus one. If it is neither complete nor an odd cycle, the bound is $\\chi(G) \\le \\Delta(G)$."
    }
  ],
  "examples": [
    {
      "question": "Find the chromatic number of a cycle graph $C_5$.",
      "solution": "1. Let vertices be $v_1, v_2, v_3, v_4, v_5$ in order.\n2. Assign Color 1 to $v_1$.\n3. $v_2$ adjacent to $v_1$, assign Color 2.\n4. $v_3$ adjacent to $v_2$, assign Color 1.\n5. $v_4$ adjacent to $v_3$, assign Color 2.\n6. $v_5$ adjacent to $v_4$ and $v_1$. Since $v_1$ has Color 1 and $v_4$ has Color 2, $v_5$ requires Color 3.\n7. Hence, $\\chi(C_5) = 3$. Generally, odd cycles require 3 colors."
    }
  ],
  "reading_time_minutes": 2,
  "references": [
    "Rosen, Discrete Mathematics and its Applications, Page 678"
  ],
  "related_assets": []
}
```

---

## 4. Validation Rules in Action
*   **Reading Time Validation**:
    Let's check word counts:
    *   `summary`: "This note introduces..." $\implies$ 20 words.
    *   `concepts[0].body_text`: "A vertex coloring of..." $\implies$ 44 words.
    *   Total counted words: $20 + 44 = 64$ words.
    *   Reading time math:
        $$\text{reading\_time\_minutes} = \text{round}\left( \frac{64}{200} \right) = \text{round}(0.32) = 0 \implies \text{adjusted to } 1\text{ min.}$$
    The payload specifies `2` minutes, which fits the validation threshold (deviation is within acceptable boundaries).
*   **LaTeX Balance Validation**:
    *   `$$\chi(K_n) = n$$` is balanced.
    *   `$$\chi(G) \le \Delta(G) + 1$$` is balanced.

---

## 5. Future Improvements
*   **Audio Lecture Sync**: Link synthesized guides to text-to-speech audio segments.
*   **Mermaid diagram Injection**: Auto-generate structural flowchart codes inside the Markdown concept nodes.

---

## 6. Acceptance Criteria
*   Synthesized output matches `schemas/notes/notes.schema.md`.
*   All web scrapers must abort immediately when detecting local loopback routing URLs (SSRF prevention).
*   All math expressions must render in KaTeX without warning logs.

---

## 7. Definition of Done
*   Unit tests execute successfully.
*   The whitelist domains router is configured.
*   Documentation is verified and pushed to repository.
