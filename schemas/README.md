# Shared Data Schemas

This folder holds the data schemas defining all communication structures in Padhaku-Core.

---

## 1. Supported Schemas
- **Question Schema**: Models quiz questions, choices, answers, and explanation blocks.
- **Assignment Schema**: Models assignment packages, rubrics, and answer keys.
- **Notes Schema**: Models study sheets, definitions, and concept diagrams.
- **Current Affairs Schema**: Models news article summaries and digests.
- **Notification Schema**: Models multi-channel messages structures.
- **User Schema**: Models user profiles, preferences, progress.

---

## 2. Example Structure: Question Schema
Below is a model schema defining MCQ structures:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "MCQQuestion",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "questionText": { "type": "string" },
    "options": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 4,
      "maxItems": 4
    },
    "correctOptionIndex": { "type": "integer", "minimum": 0, "maximum": 3 },
    "explanation": { "type": "string" }
  },
  "required": ["id", "questionText", "options", "correctOptionIndex", "explanation"]
}
```
