# Prompt Templates Domain

This directory defines the template standards and parameters for 9 key content categories in the Padhaku Ecosystem.

---

## 1. Overview
The templates folder structures prompt patterns. It defines inputs, dynamic variable mappings, constraints, and output validation requirements for generating educational resources (e.g. Quizzes, Notes, Magazines).

## 2. Folder Purpose
To decouple prompt formatting from codebase services. Treating templates as modular files enables prompt engineers to tweak rules, adjust instructions, and modify formats without modifying core API logic.

## 3. Design Philosophy
*   **Variable Driven**: Templates use double curly brackets `{{variable}}` to accept dynamic context values.
*   **No Raw Prompts**: Files in this folder document the structures of templates, establishing specifications for all category prompt assets.
*   **Constraint Centric**: Prompts prioritize constraints (word limits, formatting rules) to align outputs with Padhaku data contracts.

## 4. File Descriptions
*   [template-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/templates/template-standards.md): Details inputs, variables, outputs, and constraints for all 9 key content prompt templates.

## 5. Examples
For code-level examples of template specifications, refer to [template-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/templates/template-standards.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To onboard a new content template (e.g. `flashcards`):
1.  Read standard specifications in `template-standards.md`.
2.  Define inputs, variables, and output schemas for the flashcard.
3.  Deploy.

## 7. Best Practices
1.  **Strict Inputs**: Ensure that all variables passed in prompt templates are documented in [variables.md](file:///a:/GitHub/Padhaku-Core/prompts/standards/variables.md).
2.  **Schema Alignment**: Ensure template output rules match registered JSON schemas in [validation-rules.md](file:///a:/GitHub/Padhaku-Core/prompts/validation/validation-rules.md).
3.  **Instruction Balance**: Cover high-level rules in system templates and task-specific parameters in user templates.
