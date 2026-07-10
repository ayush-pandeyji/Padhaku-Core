# DPP Agent Architectural Documentation

This documentation covers the design patterns, processing pipelines, prompting structures, and verification flows for the DPP Agent.

---

## 1. System Architecture & Data Flows
The DPP Agent compiles daily practice worksheets from existing databases and generates detailed solution keys.

```mermaid
graph TD
    A[Daily Cron / API Trigger] --> B[Parse Topics & Cohort Cohorts]
    B --> C[Query MongoDB MCQ Collection]
    C -- Sufficient Questions Found --> D[Select Random Balanced Set]
    C -- Insufficient Question Pool --> E[Invoke Quiz Agent API]
    E --> C
    D --> F[LLM Solution Key & Derivations Compiler]
    F --> G[JSON Parser & Validator]
    G -- Validation Pass --> H[Compute XP & Time Constraints]
    G -- Validation Fail --> I[Repair Solution Text]
    I --> G
    H --> J[Publish Event & Save DPP Records]
```

### Execution Steps
1.  **Request Parsing**: Validates request parameters and extracts target dates.
2.  **MCQ Selection**: Queries the MCQ database collections for questions matching chapter tags and difficulty ratios.
3.  **On-Demand Generation**: If the question pool is insufficient, calls the `quiz-agent` to generate new MCQs.
4.  **Solution Synthesis**: Uses the LLM to write step-by-step math derivations for all selected questions.
5.  **Constraints Balancing**: Calculates XP values and duration parameters.
6.  **Validation**: Ensures question IDs align with solutions and dates format matches.
7.  **Asset Publication**: Emits completion notifications.

---

## 2. Prompts & Prompt Templates
The prompts guide the LLM to structure step-by-step solution derivations without formatting errors.

### System Prompt Template
```text
You are an expert compiler design grader. Your task is to write detailed, step-by-step mathematical solutions for the following question IDs:
- Question 1 ID: {q1_id}
  Question Text: {q1_text}

Follow these instructions strictly:
1. SOLUTION TEXT: Write detailed derivations, tracking set computations or transitions.
2. FORMULAS: Use LaTeX formatting for all mathematical equations. DELIMITERS: Use '$' for inline math and '$$' for block equations.
3. JSON FORMAT: Return the solutions as a structured JSON array. Double-escape all backslashes inside equations (e.g. use "First(A) = \\{a, \\epsilon\\}" in JSON strings).
```

---

## 3. Complete Examples
Below is an example of a compiled DPP on Syntax Analysis, detailing First and Follow Sets in Compiler Design:

### Generated DPP Payload Example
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
  "xp_reward": 40
}
```

---

## 4. Validation Rules in Action
*   **Distribution Sum Match**:
    $$\text{easy\_count} + \text{medium\_count} + \text{hard\_count} = 1 + 2 + 0 = 3$$
    This matches the `questions` array length (3 items) exactly.
*   **Solutions Mapping**:
    Every question ID (`c85d9c24-...11`, `c85d9c24-...12`, `c85d9c24-...13`) has a corresponding entry in the `solutions` array.
*   **Future Target Date Check**:
    $$\text{target\_date (2026-07-11)} > \text{compilation\_date (2026-07-10)} \implies \text{Valid}$$

---

## 5. Future Improvements
*   **Personalized DPPs**: Dynamic selection based on the student's historical weak areas.
*   **PDF Compiler Hooks**: Automatic pipelines that compile the daily DPP into an A4 PDF sheet for printing.

---

## 6. Acceptance Criteria
*   The generated JSON payload passes schema validation without warnings.
*   Question count match and solution mappings check out successfully.
*   All math expressions must render in KaTeX without compiler warnings.

---

## 7. Definition of Done
*   All unit and integration tests under `tests/` execute with 100% success rate.
*   API endpoints are documented and integrated with Swagger UI.
*   Peer architectural review is completed and signed off.
