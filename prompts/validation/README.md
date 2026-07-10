# Prompt Validation Domain

This directory defines the automated checks, variable guards, factuality metrics, and formatting rules applied to prompt templates and LLM responses in the Padhaku Ecosystem.

---

## 1. Overview
The validation folder manages prompt execution safety. It defines filters that run prior to sending prompts to models (input validation) and schema audits executed on model responses (output validation).

## 2. Folder Purpose
To maintain output reliability. Enforcing strict validation rules prevents corrupt data, prompt injection, and broken formatting from reaching downstream databases or users.

## 3. Design Philosophy
*   **Double-Ended Auditing**: Validate inputs (variables must be non-empty and safe) and outputs (structures must match target JSON schemas).
*   **Failsafe Execution**: If an LLM response fails validation, trigger structured feedback retries automatically.
*   **Zero Leakage**: Safety filters must block prompt injection and prevent sensitive credentials from being sent to third-party endpoints.

## 4. File Descriptions
*   [validation-rules.md](file:///a:/GitHub/Padhaku-Core/prompts/validation/validation-rules.md): Rules for required variables, input safety, JSON schema alignment, and LaTeX formatting.

## 5. Examples
For code-level examples of validation specifications, refer to [validation-rules.md](file:///a:/GitHub/Padhaku-Core/prompts/validation/validation-rules.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To integrate automated factual verification engines:
1.  Define fact-checking hooks inside `validation-rules.md`.
2.  Route model responses to grounding lookup services.
3.  Deploy.

## 7. Best Practices
1.  **Strict Schema Matching**: Always validate JSON shapes using the schema contracts under `schemas/`.
2.  **Sanitize Variables**: Clean all input variables to prevent injection attacks.
3.  **LaTeX Auditing**: Enforce tag balancing checks on math expressions.
