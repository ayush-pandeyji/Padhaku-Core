# Prompt Curation Library

The **prompts** directory houses prompt structures and instructions used to invoke LLMs.

---

## 1. Category Index
- `/quiz/`: Prompts for generating MCQ, matching, and true/false questions.
- `/assignment/`: Prompts for generating assignments and marking rubrics.
- `/notes/`: Prompts for generating study notes.
- `/current-affairs/`: Prompts for digesting news reports.
- `/social-media/`: Prompts for creating study campaign social posts.

---

## 2. Design Standards
All prompt files use this format structure:
- **System Instructions**: Set target behavior, output format rules (strict JSON), and content rules.
- **User Prompt template**: Define key placeholders using Handlebars format (e.g. `{{topic}}`).
- **Few-Shot Examples**: Standard examples mapping input values to matching JSON outputs.
