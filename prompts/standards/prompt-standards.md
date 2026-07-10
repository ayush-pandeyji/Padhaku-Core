# Prompt Standards Specification

This document defines the core formatting rules, variable naming standards, error-handling policies, and output parameters applied to all prompts in the Padhaku Ecosystem.

---

## 1. Overview
The Prompt Standards ensure that LLM queries follow structured formats. This protects client parsers from failures and ensures that AI outputs satisfy our data schemas.

## 2. Purpose
To establish a unified framework for prompt writing, prevent formatting deviations across engineering teams, and automate prompt validation checks.

## 3. Scope
Governs all prompt structures and templates stored in the `prompts/` directory.

---

## 4. Prompt Lifecycle

```
Drafting ──> System Validation ──> Peer Review ──> Integration Testing ──> Production Release ──> Telemetry Monitoring ──> Deprecation
```

1.  **Drafting**: A prompt template is written matching the guidelines in this document.
2.  **System Validation**: Automatic parser check verifies variables match the schema and LaTeX tags are balanced.
3.  **Peer Review**: Evaluated by Senior AI Engineers for instruction clarity and cost optimization.
4.  **Integration Testing**: Prompt run in sandbox environments against LLM connectors (Gemini) to check response formats.
5.  **Production Release**: Staged in GCS buckets and loaded dynamically by orchestration services.
6.  **Telemetry Monitoring**: Output accuracy, failure rates, and token consumption are tracked.
7.  **Deprecation**: Replaced by newer prompt iterations using the version control policy.

---

## 5. Prompt Structure & Formatting Rules

Every prompt file must follow this strict structure:
1.  **Cognitive Role Injection**: Define who the model is (e.g. Professor, Career Mentor). See [role-definitions.md](file:///a:/GitHub/Padhaku-Core/prompts/roles/role-definitions.md).
2.  **Context & Grounding**: Reference textbook materials or curriculum constraints.
3.  **Instructions (Step-by-Step)**: Clear, bulleted action items for the model.
4.  **Formatting Constraints**: Mandate output type (strictly JSON matching our JSON Schemas).
5.  **Few-Shot Examples**: Hand-written input-to-output examples to guide reasoning.
6.  **Variable Placeholders**: Wrap dynamic keys in double curly brackets (e.g. `{{difficulty}}`).

---

## 6. Naming Standards
*   **Prompt Filenames**: Must use lowercase kebab-case (e.g., `generate-mcq-prompt.yaml`).
*   **Variable Placeholders**: Must use lowercase `snake_case` (e.g., `{{target_class}}`).
*   **System Prompts Keys**: YAML keys for system instructions must be named `system_instructions`.
*   **User Prompts Keys**: YAML keys for user templates must be named `user_template`.

---

## 7. Output Formatting & Error Handling

### Output Formatting
*   Prompts must instruct models to return pure JSON content. Markdown block ticks (e.g., ```json ... ```) must be rejected during post-processing if raw JSON is requested.
*   Enforce KaTeX/LaTeX wrapping for all mathematical expressions (e.g. `$x$` for inline, `$$x^2$$` for blocks).

### Error Handling Policies
*   **Malformed JSON**: If the LLM returns an invalid JSON string, the orchestrator triggers an automatic retry (up to 3 times) with the error log appended as a system instruction feedback loops.
*   **Out of Bounds**: If generated fields exceed word counts or array size parameters, validation rules reject the payload, logging a quality warning event.

---

## 8. Examples

### Conceptual Prompt Asset (YAML Format)
```yaml
id: "generate-mcq-compiler-design"
version: "1.2.0"
role: "Subject_Matter_Expert"
system_instructions: |
  You are an expert Professor in {{subject}} teaching undergraduate engineering students.
  Your task is to write a Multiple Choice Question (MCQ) on the topic of {{topic}}.
  The difficulty level must be strictly aligned to {{difficulty}}.
  
  Output requirements:
  - Respond ONLY with a JSON object.
  - Follow the MCQ Schema model.
  - Double-escape all LaTeX mathematical formulas.
user_template: |
  Write one MCQ matching the following parameters:
  Subject: {{subject}}
  Chapter: {{chapter}}
  Topic: {{topic}}
  Difficulty: {{difficulty}}
```

---

## 9. Design Considerations & Best Practices

### Design Considerations
*   **Model Independence**: Never reference model-specific features (like Gemini system instructions APIs) directly in the prompt text. Prompts must be plain text templates.
*   **Token Optimization**: Keep instructions concise. Avoid repeating instructions in user templates that are already covered in system instructions.

### Common Mistakes
*   *Hardcoded Values*: Committing a prompt with specific universities or chapters hardcoded, preventing reusability.
*   *Improper Escaping*: Writing equations without double backslashes, causing parser errors in YAML interpreters.

---

## 10. Future Enhancements
*   **Dynamic Prompt Optimization**: Automated AI agents that analyze telemetry and re-write prompts to improve accuracy.
*   **Token Budget Caps**: Guardrail services that predict prompt costs and block execution if token limits are exceeded.
