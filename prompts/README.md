# Padhaku Ecosystem Prompt Engineering Standards

Welcome to the centralized Prompt Engineering portal for the **Padhaku Ecosystem**. This directory contains the guidelines, structures, variable mappings, role configurations, and validation rules governing LLM prompts across all current and future Padhaku platforms.

---

## 1. Overview
The Padhaku Prompt Engineering Standards framework serves as the single source of truth for prompt templates, system instructions, dynamic variable placements, and cognitive roles. Standardizing prompts ensures that every AI Agent (such as the Gemini-powered lecture note generator) delivers predictable, high-quality responses that comply with canonical JSON and LaTeX contracts.

## 2. Folder Purpose
This directory is structured into isolated, specialized spaces:
*   `standards/`: Primary conventions for variable syntax, formatting constraints, prompt quality metrics, and semantic version control.
*   `templates/`: Structured metadata parameters (inputs, variables, outputs, and constraints) for 9 key content categories.
*   `examples/`: Standards for few-shot payloads and contextual references.
*   `validation/`: Verification rules (fact-checking, schema bounds, markdown lints) protecting backend APIs from faulty generations.
*   `roles/`: System instructions defining cognitive agents (Professor, Teacher, Career Mentor).
*   `strategies/`: Promising prompt design patterns (Few-Shot, Chain-of-Thought, Knowledge Grounding).
*   `workflows/`: Structural pipelines tracing dynamic variable injection, inference, checks, and CDNs.
*   `testing/`: Benchmarking protocols, unit testing prompt variations, and regression evaluations.

## 3. Design Philosophy
*   **Prompt as Code (PAC)**: Treat prompts as versioned, auditable source files. Changing a prompt follows standard git staging and reviews.
*   **Model Agnosticism**: Prompt files focus on logical constraints and reasoning instructions, leaving execution parameters (temperature, model target) to external setting profiles.
*   **Decoupled Variables**: System instructions reference dynamic tags (e.g. `{{difficulty}}`, `{{subject}}`) populated at runtime by context engines.
*   **Zero Inlined Prompts**: Frontend and backend applications must never contain hardcoded prompt strings. They must load files from this repository.

## 4. File Descriptions
*   [standards/prompt-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/prompt-standards.md): Master formatting, error-handling, and variable rules.
*   [standards/variables.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/variables.md): Descriptions and boundaries of reusable variables.
*   [standards/quality-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/quality-standards.md): Metrics for accuracy, determinism, and clarity.
*   [standards/versioning.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/versioning.md): SemVer rules and deprecations.
*   [templates/template-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/templates/template-standards.md): Layout structures for the 9 key content files.
*   [validation/validation-rules.md](file:///a:/GitHub/Padhaku-Core/prompts/validation/validation-rules.md): Global validations and safety boundaries.
*   [roles/role-definitions.md](file:///a:/GitHub/Padhaku-Core/prompts/roles/role-definitions.md): Cognitive profiles (capabilities, limits).
*   [strategies/prompt-strategies.md](file:///a:/GitHub/Padhaku-Core/prompts/strategies/prompt-strategies.md): Zero-shot, CoT, and grounding rules.
*   [workflows/prompt-workflow.md](file:///a:/GitHub/Padhaku-Core/prompts/workflows/prompt-workflow.md): Step-by-step pipeline from context building to publishing.
*   [testing/prompt-testing.md](file:///a:/GitHub/Padhaku-Core/prompts/testing/prompt-testing.md): Unit and regression testing.

## 5. Examples
For visual diagrams showing the prompt execution lifecycle, see [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To onboard a new prompt (e.g. `coding_sandbox_prompt`):
1.  Review requirements in [standards/prompt-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/prompt-standards.md).
2.  Add template details to [templates/template-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/templates/template-standards.md).
3.  Register any custom role keys in [roles/role-definitions.md](file:///a:/GitHub/Padhaku-Core/prompts/roles/role-definitions.md).
4.  Write the versioned template and deploy.

## 7. Best Practices
1.  **Format Consistency**: Templates use double curly brackets (`{{variable_name}}`) for placeholders.
2.  **No Credentials in Prompts**: Do not write keys or passwords in prompt text.
3.  **Strict JSON Output**: Instruct models to return structured JSON payloads conforming to schema definitions.
