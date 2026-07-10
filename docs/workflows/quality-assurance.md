# Quality Assurance and Validation Workflow

This document details the quality assurance processes, validation metrics, automated check pipelines, and manual verification thresholds enforced across Padhaku-Core.

---

## 1. Overview
Educational content must maintain an absolute standard of technical and academic accuracy. Inaccurate calculations, broken formula rendering, and grammatical mistakes degrade the student learning experience. Padhaku-Core implements a multi-tiered Quality Assurance (QA) workflow that combines automated schema checks, algorithmic validation (vector similarity), heuristic scoring models, and human-in-the-loop overrides.

---

## 2. Purpose
The purpose of the Quality Assurance Workflow is to:
- **Guarantee Syntactic Soundness**: Ensure all generated content complies with standardized JSON schemas and LaTeX rendering specifications.
- **Prevent AI Hallucinations**: Implement algorithmic controls and cross-model checks to verify academic facts and historical timelines.
- **Enforce Academic Integrity**: Exclude duplicate or highly similar questions using vector embeddings.
- **Establish Quality Benchmarks**: Define objective metrics and scoring thresholds for automated publishing.

---

## 3. Scope
This workflow regulates:
- Code linting, JSON schema validation, and math equation formatting checks.
- Fact verification pipelines and reference verification steps.
- The scoring heuristics used to route content to the Admin Review Queue.

---

## 4. Quality Assurance Pipeline
The following Mermaid diagram outlines the automated and manual verification stages that all content must pass:

```mermaid
flowchart TD
    Start[AI Agent Generates JSON] --> Stage1{JSON Schema Validator}
    Stage1 -->|Fail| Err1[ERR_JSON_SCHEMA_VIOLATION]
    Stage1 -->|Pass| Stage2{LaTeX Syntax Parser}
    Stage2 -->|Fail| Err2[ERR_LATEX_SYNTAX_ERROR]
    Stage2 -->|Pass| Stage3{Similarity Engine}
    Stage3 -->|Cosine > 85%| Err3[ERR_DUPLICATE_FOUND]
    Stage3 -->|Pass| Stage4{Hallucination Checker}
    Stage4 -->|Verified Facts = No| Err4[ERR_HALLUCINATION_DETECTED]
    Stage4 -->|Pass| Stage5{QA Scoring Engine}
    
    Stage5 -->|Score >= 90| AutoPublish[Auto-Publish Engine]
    Stage5 -->|Score < 90| ReviewQueue[Admin Review Queue]
    
    ReviewQueue --> ManualCheck{Manual Verification}
    ManualCheck -->|Approve| AutoPublish
    ManualCheck -->|Reject| Regenerate[Regenerate / Fix Prompt]
    
    Err1 & Err2 & Err3 & Err4 --> Regenerate
```

---

## 5. QA Metrics and Thresholds

| Metric | Target / Threshold | Evaluator Agent | Failure Action | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Accuracy** | 100% correct answers/math | Content Validator | Reject & Regenerate | Verifies that MCQ answer keys map to correct choices and equations yield correct values. |
| **Formatting** | Valid JSON & Strict LaTeX | Content Validator | Reject & Regenerate | Checks schema syntax and ensures math formulas (LaTeX) render without syntax exceptions. |
| **Grammar** | Zero critical errors | QA Heuristics Engine | Route to Review Queue | Audits text clarity, style guidelines, spelling errors, and educational readability metrics. |
| **AI Hallucinations** | Zero unverified claims | Fact Checker Agent | Reject & Regenerate | Cross-references historical dates, scientific facts, and terminology with a trusted knowledge base. |
| **References** | Verified textbooks/sources | Notes Agent | Route to Review Queue | Assures that study notes cite valid academic curricula (e.g., NCERT, CBSE, university syllabus). |
| **Manual Verification**| Score < 90% | Reviewer / Moderator | Edit / Approve / Delete | Requires human validation before publishing any content tagged as borderline or low-quality. |

---

## 6. Concrete Examples

### 6.1 Failed Content Examples

#### Example A: Malformed JSON Schema
- **Error Code**: `ERR_JSON_SCHEMA_VIOLATION`
- **Why it failed**: Missing required field `correct_option` inside a quiz question block.
- **Failed JSON Output**:
```json
{
  "question_id": "q-1902-88a",
  "question_text": "What is the derivative of sin(x)?",
  "options": [
    { "key": "A", "text": "cos(x)" },
    { "key": "B", "text": "-cos(x)" }
  ]
  // Missing "correct_option": "A"
}
```

#### Example B: Malformed LaTeX Syntax
- **Error Code**: `ERR_LATEX_SYNTAX_ERROR`
- **Why it failed**: Missing closing curly bracket for the fraction (`\frac`).
- **Failed JSON Output**:
```json
{
  "question_id": "q-9912-1a2",
  "question_text": "Solve the integral: $\\int \\frac{1}{x} dx$",
  "explanation": "The solution is $\\ln|x| + C$. We can use the formula $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}." // Missing closing $ delimiter and unbalanced tags.
}
```

#### Example C: AI Hallucination Detected
- **Error Code**: `ERR_HALLUCINATION_DETECTED`
- **Why it failed**: LLM hallucinated the year the Indian Constitution was adopted, stating 1952 instead of 1950.
- **Failed Output**:
```json
{
  "question_id": "q-hist-3891",
  "question_text": "In which year did the Constitution of India come into effect?",
  "options": [
    { "key": "A", "text": "1947" },
    { "key": "B", "text": "1952" }
  ],
  "correct_option": "B", // Inaccurate fact
  "explanation": "The Constitution of India came into effect on 26th January 1952."
}
```

---

### 6.2 Production-Ready Passed Content Example
- **Status**: `PASSED`
- **Metadata**: Verified against JSON schemas and LaTeX syntax checkers.
- **Passed JSON Output**:
```json
{
  "question_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "topic": "Calculus",
  "difficulty": "MEDIUM",
  "question_text": "What is the value of the limit $\\lim_{x \\to 0} \\frac{\\sin x}{x}$?",
  "options": [
    { "key": "A", "text": "0" },
    { "key": "B", "text": "1" },
    { "key": "C", "text": "Undefined" },
    { "key": "D", "text": "Infinity" }
  ],
  "correct_option": "B",
  "explanation": "By applying L'Hôpital's Rule, we differentiate the numerator and denominator: $\\lim_{x \\to 0} \\frac{\\cos x}{1} = \\cos(0) = 1$."
}
```

---

## 7. Best Practices
- **Implement Double-Pass LLM Checks**: For high-difficulty competitive exams, run a secondary "critic" LLM agent to review the solution steps and math logic of the generator agent.
- **Rigorous LaTeX escaping**: When serializing JSON outputs, double-escape all backslashes (e.g., `\\frac` instead of `\frac`) to prevent parser errors in backend and frontend engines.
- **Strict Duplicate Threshold**: Keep cosine similarity threshold at `0.85`. If the similarity score is greater than `0.85` compared to any database quiz question, mark it as `duplicate-reject`.
- **Unit Testing for Prompts**: Run prompt templates against historical golden datasets to check for regression in LLM response formats.

---

## 8. Future Enhancements
- **Formal Verification Systems**: Integrate automated mathematics engines (like Lean or Coq) to verify computational proofs for university physics and chemistry questions.
- **Hallucination Guardrails**: Deploy a real-time Retrieval-Augmented Generation (RAG) filter that cross-references textbook APIs to block inaccurate historical or scientific claims before compiling raw agent output.
- **Telemetry-Driven Fine-Tuning**: Feed student performance and flag reports back into the LLM prompt templates to dynamically modify generation parameters.

---

## 9. Common Mistakes to Avoid
- **Ignoring Escaping in LaTeX**: Storing raw unescaped backslashes, leading to broken mobile screens and app crashes.
- **No Human Review for High Stakes**: Auto-publishing complex GATE/JEE questions without reviewer oversight, resulting in students studying flawed questions.
- **Inadequate Similarity Checking**: Checking only raw text strings for duplicates instead of using vector embeddings, which fails to catch mathematically identical questions written with different wording.
- **Relying solely on LLM self-correction**: Assuming an LLM will always catch its own errors without a programmatic validation parser.

---

## 10. References
- [Ecosystem Content Lifecycle Workflow](../workflow.md)
- [Content Validator Specification](../../agents/content-validator-agent/SPECIFICATION.md)
- [Duplicate Checker Specification](../../agents/duplicate-checker-agent/SPECIFICATION.md)
