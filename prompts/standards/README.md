# Prompt Standards Domain

This directory defines the core formatting rules, variable naming standards, quality metrics, and version control procedures for LLM prompts in the Padhaku Ecosystem.

---

## 1. Overview
The standards folder houses the structural contracts of the Prompt Engineering framework. It establishes formatting conventions, placeholder variable rules, versioning semantics, and quality definitions used across all prompt assets.

## 2. Folder Purpose
To maintain prompt stability, improve determinism, and prevent breaking changes. By defining global formatting and naming standards, we ensure that distinct engineering teams and AI agents consume and compile prompts in a consistent manner.

## 3. Design Philosophy
*   **Encapsulation**: Separate logical templates, few-shot examples, and cognitive roles into distinct standards.
*   **Determinism by Constraint**: Instructions enforce output formats (JSON/LaTeX) strictly to guarantee client parsing correctness.
*   **Traceable Versions**: Prompts are audited and incremented using semantic versioning rules, tracking changes over time.

## 4. File Descriptions
*   [prompt-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/prompt-standards.md): Master formatting rules, error-handling policies, variables rules, and output schemas.
*   [variables.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/variables.md): Reusable variables list (Platform, Subject, Chapter, Difficulty) and allowed values.
*   [quality-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/quality-standards.md): Evaluation criteria for Clarity, Consistency, and Determinism.
*   [versioning.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/versioning.md): SemVer rules and deprecation processes for prompt templates.

## 5. Examples
For code-level examples of prompt templates incorporating these variable standards, refer to the files inside [templates/](file:///a:/GitHub/Padhaku-Core/prompts/templates/) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce new quality auditing tools (such as automated prompt injection toxicity scans):
1.  Extend `quality-standards.md` with toxicity metrics.
2.  Incorporate verification checkpoints inside the prompt validation workflows.
3.  Deploy.

## 7. Best Practices
1.  **Use Double Brackets**: Always format variables using double curly brackets `{{variable_name}}`.
2.  **No Code in Prompts**: Never hardcode platform logic or routes inside a prompt template.
3.  **Strict Variable Mappings**: Validate that all variables listed in templates are documented in `variables.md`.
