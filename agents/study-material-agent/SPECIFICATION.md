# Study Material Agent Technical Specification

This technical specification details the inputs, outputs, validation boundaries, and dependencies for the Study Material Agent.

---

## 1. Inputs
Requests to synthesize study guides can be triggered via HTTP POST API endpoints. Payloads must conform to the following schema:

### JSON Request Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "StudyMaterialGenerationRequest",
  "type": "object",
  "properties": {
    "source_type": {
      "type": "string",
      "enum": ["TEXT", "URL", "FILE_REF"]
    },
    "source_content": {
      "type": "string",
      "description": "Raw string content, target URL link, or storage bucket UUID depending on source_type",
      "minLength": 10
    },
    "format_constraint": {
      "type": "string",
      "enum": ["CHEAT_SHEET", "TEXTBOOK_SUMMARY", "CONCEPT_FLASHCARDS"]
    },
    "target_level": {
      "type": "string",
      "enum": ["K12_PRIMARY", "K12_SECONDARY", "UNDERGRADUATE", "POSTGRADUATE"]
    },
    "max_concepts": {
      "type": "integer",
      "minimum": 1,
      "maximum": 15
    }
  },
  "required": [
    "source_type",
    "source_content",
    "format_constraint",
    "target_level"
  ]
}
```

---

## 2. Outputs
Synthesized study materials are returned conforming to the standard `schemas/notes/notes.schema.md` format.

### JSON Response Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "StudyMaterialGenerationResponse",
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
System configuration keys inside `config/study-material.config.json`:
*   `LLM_MODEL`: API identifier (default: `gpt-4o`).
*   `LLM_TEMPERATURE`: Fixed at `0.3` to optimize summary compression.
*   `WPM_READING_SPEED`: Words Per Minute multiplier set to `200`.
*   `SCRAPER_TIMEOUT_MS`: Target request limits, default: `5000` ms.
*   `SCRAPER_ALLOWED_DOMAINS`: Strict array of validated educational hostnames.

---

## 4. Validation Rules
1.  **Reading Time Estimation**:
    $$\text{reading\_time\_minutes} = \text{round}\left( \frac{\text{WordCount}(\text{summary}) + \sum \text{WordCount}(\text{concepts.body\_text})}{200} \right)$$
    If the calculation returns $0$, it defaults to $1$.
2.  **LaTeX Delimiter Balance**: Equations inside the `formulas` block must strictly use block `$$` markers. Equations inside `concepts` body text must use balanced `$` or `$$` tags.
3.  **Unique Concepts Check**: Every element in `concepts` must feature a distinct `concept_title`.
4.  **No Extra Properties**: Strict JSON schema configuration disables unrecognized properties.

---

## 5. Dependencies
*   **External Schemas**:
    *   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
    *   [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md)
    *   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md)
    *   [notes.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/notes.schema.md)
*   **APIs & Services**: Internal **Web Scraper Service**, LLM service endpoint.
*   **Third-Party Libraries**: `beautifulsoup4` (v4.x), `jsonschema` (v4.x), `openai` (v1.x).

---

## 6. Communication Rules
*   **Protocol**: REST (HTTP/1.1) endpoints.
*   **API Route**: `/api/v1/study-materials/synthesize`.
*   **Publishing Exchange**: Emits events to RabbitMQ exchange `content.events` using key `study-material.synthesized`.

---

## 7. Error Handling & Retry Strategy
*   **SSRF Scrape Failures**: If a web URL returns 403/404/5xx, the agent aborts instantly with a `SOURCE_UNAVAILABLE` error code.
*   **Retry Strategy**: 2 retry executions for LLM connection dropouts, with linear backup scaling:
    *   Attempt 1: 1500ms delay.
    *   Attempt 2: 3000ms delay.
*   **Schema Reparsing**: If JSON formats are incorrect, a second request prompts the model to correct keys.

---

## 8. Security
*   **SSRF Domain Whitelists**: URL inputs are passed through standard hostname filters to block local requests (`127.0.0.1`, `localhost`, metadata server endpoints).
*   **Toxicity Verification**: Synthesized summaries are run through safety modules before recording.

---

## 9. Logging & Metrics
*   **Log Structure**: Standard JSON formatting. Example:
    ```json
    {
      "timestamp": "2026-07-10T13:28:00.000Z",
      "level": "INFO",
      "session_id": "n95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
      "agent": "study-material-agent",
      "source": "https://en.wikipedia.org/wiki/Graph_coloring",
      "compression_ratio": 0.12
    }
    ```
*   **Metrics**:
    *   `summarizer_word_yield`: Ratio of generated text size to raw input size.
    *   `scraper_retries_count`: Counter monitoring connection timeouts on external websites.
