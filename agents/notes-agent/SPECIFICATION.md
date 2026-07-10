# Notes Agent Technical Specification

This technical specification details the API payloads, configurations, and validation rules for the Notes Agent.

---

## 1. Inputs
Generation requests are sent via HTTP POST. Payloads must conform to the following schema:

### JSON Request Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NotesGenerationRequest",
  "type": "object",
  "properties": {
    "syllabus_outline": {
      "type": "string",
      "minLength": 10,
      "maxLength": 2000
    },
    "grade_level": {
      "type": "string",
      "enum": ["K12_PRIMARY", "K12_SECONDARY", "UNDERGRADUATE", "POSTGRADUATE"]
    },
    "textbook_references": {
      "type": "array",
      "items": { "type": "string" },
      "maxItems": 5
    },
    "language": {
      "type": "string",
      "maxLength": 2,
      "default": "en"
    },
    "concept_limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 10,
      "default": 5
    }
  },
  "required": [
    "syllabus_outline",
    "grade_level"
  ]
}
```

---

## 2. Outputs
The generated notes are structured matching the canonical `schemas/notes/notes.schema.md` format.

### JSON Response Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NotesGenerationResponse",
  "type": "object",
  "properties": {
    "metadata": {
      "type": "object",
      "properties": {
        "id": { "type": "string", "format": "uuid" },
        "platform": { "type": "string" },
        "created_by": { "type": "string", "format": "uuid" },
        "created_at": { "type": "string", "format": "date-time" },
        "updated_at": { "type": "string", "format": "date-time" },
        "published_at": { "type": "string", "format": "date-time" },
        "version": { "type": "integer" },
        "language": { "type": "string" },
        "status": { "type": "string", "enum": ["DRAFT", "PUBLISHED"] },
        "visibility": { "type": "string" },
        "content_hash": { "type": "string" }
      },
      "required": ["id", "created_at", "version", "status", "content_hash"]
    },
    "difficulty": {
      "type": "object",
      "properties": {
        "level": { "type": "string", "enum": ["EASY", "MEDIUM", "HARD"] },
        "score_multiplier": { "type": "number" },
        "bloom_level": { "type": "string" }
      },
      "required": ["level", "score_multiplier", "bloom_level"]
    },
    "tags": {
      "type": "object",
      "properties": {
        "subject": { "type": "string" },
        "branch": { "type": ["string", "null"] },
        "chapter": { "type": "string" },
        "semester": { "type": ["integer", "null"] },
        "university": { "type": ["string", "null"] },
        "topic": { "type": "string" },
        "keywords": { "type": "array", "items": { "type": "string" } }
      },
      "required": ["subject", "topic"]
    },
    "topic_title": { "type": "string", "minLength": 5, "maxLength": 150 },
    "learning_objectives": {
      "type": "array",
      "items": { "type": "string" },
      "maxItems": 10
    },
    "summary": { "type": "string", "minLength": 50, "maxLength": 1000 },
    "concepts": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "concept_title": { "type": "string" },
          "body_text": { "type": "string" },
          "visual_prompt": { "type": "string" }
        },
        "required": ["concept_title", "body_text"]
      }
    },
    "formulas": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "latex_code": { "type": "string" },
          "explanation": { "type": "string" }
        },
        "required": ["name", "latex_code", "explanation"]
      }
    },
    "examples": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "question": { "type": "string" },
          "solution": { "type": "string" }
        },
        "required": ["question", "solution"]
      }
    },
    "reading_time_minutes": { "type": "integer", "minimum": 1, "maximum": 60 },
    "references": { "type": "array", "items": { "type": "string" } },
    "related_assets": { "type": "array", "items": { "type": "string", "format": "uuid" } }
  },
  "required": [
    "metadata",
    "difficulty",
    "tags",
    "topic_title",
    "learning_objectives",
    "summary",
    "concepts",
    "reading_time_minutes"
  ]
}
```

---

## 3. Configuration
Settings are managed in `config/notes-agent.config.json` or loaded from environment keys:
*   `LLM_MODEL`: Target API model identifier (default: `gpt-4o`).
*   `LLM_TEMPERATURE`: Fixed at `0.2` to enforce technical correctness.
*   `DUPLICATE_THRESHOLD`: Cosine similarity limit set to `0.90` for notes.
*   `STRICT_SCHEMA_PARSING`: Rejects custom extra fields.

---

## 4. Validation Rules
1.  **Reading Time Estimation**:
    $$\text{reading\_time\_minutes} = \text{round}\left( \frac{\text{WordCount}(\text{summary}) + \sum \text{WordCount}(\text{concepts.body\_text})}{200} \right)$$
    If calculated value rounds to $0$, it must default to $1$.
2.  **LaTeX Delimiters**: Math formulas within the `formulas` block must strictly wrap equations in double dollar signs (`$$...$$`). Text block equations inside `concepts.body_text` can use inline `$` or block `$$` delimiters.
3.  **LaTeX Double-Escaping**: Mathematical backslashes in JSON output must be double-escaped (e.g. `\\chi` instead of `\chi`).
4.  **Unique Concepts Check**: Each concept item must feature a unique `concept_title` key.

---

## 5. Dependencies
*   **External Schemas**:
    *   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
    *   [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md)
    *   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md)
    *   [notes.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/notes.schema.md)
*   **APIs**: **Duplicate Checker Service** API for similarity scoring.

---

## 6. Communication Rules
*   **Protocol**: REST (HTTP/1.1) for curriculum pipelines.
*   **Event Hooks**: Emits events to RabbitMQ exchange `content.events` using routing key `notes.created`.

---

## 7. Error Handling & Retry Strategy
*   **Duplicate Detection Fallback**: If the duplicate checker returns a similarity score $\ge 0.90$, the generation is rejected. The agent falls back to append additional specific context parameters and triggers a single regenerator execution.
*   **Retry Strategy**: 3 attempts with exponential delay backoff (1s, 2s, 4s) on LLM rate-limits.

---

## 8. Security
*   **Prompt Isolation**: Text outlines are sanitized to remove system-prompt override tags.
*   **TLS**: Enforces TLS 1.3 for API links.

---

## 9. Logging & Metrics
*   **Log Structure**: Standard structured JSON. Example:
    ```json
    {
      "timestamp": "2026-07-10T13:28:00.000Z",
      "level": "INFO",
      "session_id": "n95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
      "agent": "notes-agent",
      "words_generated": 1240,
      "reading_time": 6
    }
    ```
*   **Metrics**:
    *   `notes_generation_duration_seconds`: Generation times tracker.
    *   `notes_duplicate_rejection_count`: Total duplicate events intercepted.
