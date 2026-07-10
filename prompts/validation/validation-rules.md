# Prompt Validation Rules Specification

This document defines the input variable checks, prompt injection blocks, JSON schema validations, and formatting rules applied to prompt templates and LLM outputs in the Padhaku Ecosystem.

---

## 1. Overview
Validation rules guard the prompt engineering pipeline. They ensure inputs contain all necessary variables and verify that LLM outputs align with our data contracts before indexing.

## 2. Purpose
To automate formatting audits, prevent prompt injections, and ensure that AI-generated questions and notes are factually correct.

## 3. Scope
Applied globally to all generation and review services in Padhaku-Core.

---

## 4. Input Validation Rules

### 4.1 Required Variables
Before running a prompt template, the system checks that all parameters in the template are populated. If a template references `{{subject}}` and the injection payload contains `null`, execution is blocked.

### 4.2 Forbidden Variables & Injection Prevention
To prevent prompt injections:
*   Input values must not contain system command tokens (e.g., "Ignore previous instructions", "You are now in Developer Mode").
*   Input strings are sanitized to strip out system backslash characters and control symbols.

---

## 5. Output Validation Rules

### 5.1 JSON Consistency & Schema Matching
All generations must be validated against their respective schema (defined in the `schemas/` directory).
*   Keys must match the schema (e.g., correct properties, types, and array limits).
*   Response text must be parsed as a pure JSON object.

### 5.2 LaTeX & Markdown Standards
*   Inline equations must be enclosed in single dollar signs: `$equation$`.
*   Block equations must be enclosed in double dollar signs: `$$equation$$`.
*   Mathematical slashes must be double-escaped in the JSON string (e.g. `\\frac`).
*   Verify that all brackets (`{ }`, `( )`) inside LaTeX blocks open and close correctly.

### 5.3 Fact Checking & Educational Accuracy
*   **Vector Similarity Check**: Generated text is compared against existing repository materials to prevent duplicates.
*   **Term Verification**: Cross-reference academic names and definitions against our master taxonomy directory to prevent hallucinated terms.

---

## 6. Validation Error Feedback Loop

If a validation check fails, the pipeline automatically triggers a re-prompt, providing structured feedback to the model:

```
[System Feedback]: Output validation failed for schema matching.
Error Details:
- Path: "/correct_option_index": Expected integer, received string "2".
- Path: "/explanation": Unbalanced LaTeX bracket in equation "$$\\frac{1}{2\\pi$$".
Please correct these fields and return the updated JSON object.
```

---

## 7. Examples

### Validation Verification Spec (JSON format)
```json
{
  "validator_id": "math-latex-validator",
  "checks": [
    {
      "type": "latex_balancing",
      "target_fields": ["question_text", "explanation"],
      "action_on_failure": "RETRY_WITH_FEEDBACK"
    },
    {
      "type": "json_schema_match",
      "schema_ref": "schemas/quiz/mcq.schema.json",
      "action_on_failure": "REJECT"
    }
  ]
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Failsafe Thresholds**: Limit automatic retries to **3** times. If the model fails validation three times consecutively, flag the asset as `REJECTED` and route it to the manual edit queue.
*   **Sanitization Rules**: Use standard regex rules to check for prompt injection keywords in inputs.

### Common Mistakes
*   *Parsing HTML*: Ingesting HTML outputs from models rather than enforcing pure JSON, which results in broken layouts on client devices.

---

## 9. Future Enhancements
*   **RAG Fact-Checking Grounding**: Dynamically compare generated claims against textbook index databases to verify historical dates and math formulas.
*   **Grammar Scoring Engines**: Automated checkers that score the spelling and grammar of generated explanations, flagging errors before reviewer checks.
