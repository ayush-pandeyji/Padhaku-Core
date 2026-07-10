# Prompt Quality Standards Specification

This document defines the quality metrics, validation benchmarks, model independence criteria, and educational integrity guidelines for prompts in the Padhaku Ecosystem.

---

## 1. Overview
The Prompt Quality Standards serve as the grading rubric for prompt assets. Every prompt template committed to the repository must satisfy these quality metrics to prevent degradation of LLM generations.

## 2. Purpose
To ensure that prompt structures remain clear, accurate, consistent, and model-independent, safeguarding educational quality.

## 3. Scope
Applied to all prompt audits, PR reviews, and automated prompt testing systems.

---

## 4. Quality Metric Definitions

### 4.1 Clarity & Specificity
*   **Definition**: Instructions must be written with zero ambiguity. Avoid vague directives like "write a nice question".
*   **Standards**: Specify target word counts, exact structure parameters, and positive/negative boundaries.

### 4.2 Educational Accuracy & Integrity
*   **Definition**: Generated content must strictly match the academic syllabus.
*   **Standards**: AI prompts must mandate factuality, cite source pages, and refuse to guess if information is missing.

### 4.3 Output Consistency & Determinism
*   **Definition**: Ensuring the model returns identical structures across runs.
*   **Standards**: System prompts must specify JSON shapes, balance brackets, and enforce strict format constraints.

### 4.4 Model Independence
*   **Definition**: Prompts must run reliably across different LLM providers (Google, Anthropic, OpenAI) without redesign.
*   **Standards**: Avoid model-specific jargon or APIs. Rely on standard markdown formats.

### 4.5 Maintainability & Reusability
*   **Definition**: Prompt design must be modular, utilizing reusable variables and roles.
*   **Standards**: Restrict templates to single responsibilities. Decouple variables from the instructions.

---

## 5. Quality Compliance Rating Rubric

| Metric | Target Standard | Assessment Method | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **Clarity** | Detailed step-by-step instructions. | Peer review checklist. | 100% compliance |
| **Determinism** | Structured output parsing (JSON). | Automated schema test. | Zero validation errors |
| **Accuracy** | Syllabus match & factual correctness. | Subject expert audit. | $>98\%$ error-free rating |
| **Model Independence** | Provider-agnostic text. | Cross-model testing. | Passes on 2+ model providers |

---

## 6. Examples

### Compliant Clear Prompt Layout
```yaml
# Good: High specificity, structured constraints, no model biases
id: "generate-notes-section"
system_instructions: |
  You are an academic textbook editor. Write a conceptual summary of {{topic}}.
  - Enforce a word limit of 400 to 500 words.
  - Detail three distinct applications of this concept.
  - Return the response as a JSON object matching NotesSchema.
```

### Non-Compliant Layout
```yaml
# Bad: Vague, hardcoded topics, model-dependent terminology
id: "write-some-notes"
system_instructions: |
  Hey Gemini, write me some notes on shift-reduce parsing. Make it short and easy.
```

---

## 7. Design Considerations & Best Practices

### Design Considerations
*   **Syllabus Guardrails**: Include warnings inside prompts to prevent models from introducing out-of-syllabus concepts (e.g., explaining college-level calculus to a Class 6 student).
*   **Structured Outputs**: Leverage the model's structured response configurations rather than trying to parse JSON from unstructured conversational text.

### Common Mistakes
*   *Conversational Filler*: Adding phrases like "please", "thank you", or "you are a very smart AI" to prompt templates, wasting tokens and reducing instruction clarity.

---

## 8. Future Enhancements
*   **Automatic Quality Audits**: AI classifiers that analyze new prompt PRs and score them against this document's rubric before allowing commits.
*   **Dynamic Response Grading**: Real-time validation workflows that calculate accuracy metrics and route issues back to the prompt engineering team.
