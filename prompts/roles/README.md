# Prompt Roles Domain

This directory defines the cognitive roles and agent personalities used to guide LLM response behaviors in the Padhaku Ecosystem.

---

## 1. Overview
The roles folder structures system instructions. It defines standard academic roles (e.g. Professor, Subject Matter Expert, Career Mentor) that shape the tone, complexity, and vocabulary of generated text.

## 2. Folder Purpose
To maintain consistent tone profiles. Isolating agent profiles from templates allows us to modify system behaviors (such as tuning a friendly mascot voice for Juniors) in a single role file without updating templates across the ecosystem.

## 3. Design Philosophy
*   **Encapsulated Personalities**: Roles define the model's perspective, knowledge limits, and target tone.
*   **Syllabus Alignment**: Personalities are designed to respect academic limits (e.g., a high-school teacher role must not use college-level engineering terminology).
*   **Behavioral Boundaries**: Enforce strict limitations on what each role is allowed to answer, preventing AI agents from generating off-topic content.

## 4. File Descriptions
*   [role-definitions.md](file:///a:/GitHub/Padhaku-Core/prompts/roles/role-definitions.md): Design profiles for Professor, Teacher, Examiner, Subject Matter Expert, and Career Mentor roles.

## 5. Examples
For code-level examples of role system instructions, see [role-definitions.md](file:///a:/GitHub/Padhaku-Core/prompts/roles/role-definitions.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce new tutoring personalities (e.g. "Socratic Tutor"):
1.  Define the Socratic Tutor role in `role-definitions.md`.
2.  Set rules for generating guiding questions rather than direct answers.
3.  Deploy.

## 7. Best Practices
1.  **Strict Limits**: Define clear limitations for every role (e.g., refusing to answer non-academic questions).
2.  **Branding Mappings**: Tone attributes must align with definitions in [branding.yaml](file:///a:/GitHub/Padhaku-Core/config/branding/branding.yaml).
3.  **No Code in Roles**: Keep system instructions focused on cognitive behavior and tone, leaving logic to external code.
