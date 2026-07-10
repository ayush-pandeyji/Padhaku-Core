# Prompt Examples Standards Specification

This document defines the guidelines, formats, and design rules for few-shot examples and input/output pairs in the Padhaku Ecosystem.

---

## 1. Overview
Few-shot prompting is the most reliable way to guide LLM reasoning and structure output formatting. The Examples Standards ensure that these exemplars are structured cleanly and are decoupled from system instruction assets.

## 2. Purpose
To standardize few-shot payload structures, prevent token bloat, and ensure examples match the ecosystem's JSON schemas.

## 3. Scope
Applies to all few-shot files located in `prompts/examples/` and dynamic injection models.

---

## 4. Few-Shot Structuring Guidelines

Every few-shot asset must follow these strict rules:
1.  **Format Mapping**: Few-shots must use YAML or JSON formats matching the target content schemas.
2.  **Input Simplification**: The `input` properties must contain only the variables required to generate the output (e.g. topic, difficulty).
3.  **Strict Outputs**: The `output` property must match the registered JSON schema, including LaTeX formatting and arrays.
4.  **Representativeness**: Include at least one complex example (e.g., featuring equations or code blocks) to demonstrate handling of edge cases.

---

## 5. Token Optimization Limits

*   **Count Limit**: Enforce a maximum of **3** few-shot examples per prompt file.
*   **Word Count Caps**: Exemplar texts must be concise (e.g., mock questions under 100 words, summaries under 200 words).
*   **Double-Escaping**: Mathematical LaTeX variables inside JSON few-shot strings must be double-escaped (e.g. `\\chi(G)`) to prevent parsing failures.

---

## 6. Examples

### Standard Few-Shot MCQ Exemplar Payload
```json
[
  {
    "input": {
      "subject": "Electrical Engineering",
      "topic": "Resonance",
      "difficulty": "EASY"
    },
    "output": {
      "question_text": "What is the power factor of a series RLC circuit at resonance?",
      "options": [
        "0.0",
        "0.5",
        "1.0",
        "0.707"
      ],
      "correct_option_index": 2,
      "explanation": "At resonance, inductive reactance ($X_L$) equals capacitive reactance ($C_L$), making the circuit purely resistive. Hence, the phase angle $\\theta = 0$, and the power factor $\\cos(\\theta) = \\cos(0) = 1.0$.",
      "hints": [
        "Recall how reactance parameters react at resonance.",
        "Consider the phase difference between voltage and current in a purely resistive circuit."
      ],
      "marks": 2.0,
      "xp_reward": 20
    }
  }
]
```

---

## 7. Design Considerations & Best Practices

### Design Considerations
*   **Dynamic Injection**: Context builders load these JSON blocks and append them dynamically to the chat history as user/model turns:
    ```
    user: Injected variable context -> model: Exemplar output
    ```
*   **No Hallucinations**: Ensure all facts and calculations in few-shots are mathematically correct. Models copy formatting and patterns, so erroneous calculations in examples lead to errors in generation.

### Common Mistakes
*   *Inconsistent Schemas*: Writing a few-shot output that uses camelCase or missing variables, which teaches the model to violate schema rules.

---

## 8. Future Enhancements
*   **Dynamic Semantic Retrieval**: Search vector databases for existing high-quality, human-approved questions on a topic and inject them dynamically as few-shots.
*   **Multimodal Few-Shots**: Guidelines for few-shots accepting image tokens (e.g. diagrams) paired with LaTeX calculations.
