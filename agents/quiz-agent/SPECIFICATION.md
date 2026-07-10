# Quiz Agent Technical Specification

This document defines the data contracts, configurations, validation rules, and communication protocols for the Quiz Generation Agent.

---

## 1. Inputs
The Quiz Agent accepts requests via HTTP POST or RabbitMQ event payloads. The input must conform to the following schema:

### JSON Request Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "QuizGenerationRequest",
  "type": "object",
  "properties": {
    "subject": {
      "type": "string",
      "minLength": 3,
      "maxLength": 100
    },
    "topic": {
      "type": "string",
      "minLength": 3,
      "maxLength": 100
    },
    "grade_level": {
      "type": "string",
      "enum": ["K12_PRIMARY", "K12_SECONDARY", "UNDERGRADUATE", "POSTGRADUATE"]
    },
    "difficulty": {
      "type": "string",
      "enum": ["EASY", "MEDIUM", "HARD"]
    },
    "question_count": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "question_type": {
      "type": "string",
      "enum": ["MCQ", "TRUE_FALSE", "FILL_IN_THE_BLANK", "MATCHING"]
    },
    "negative_marking": {
      "type": "object",
      "properties": {
        "enabled": { "type": "boolean" },
        "penalty_per_question": { "type": "number", "minimum": 0.0 }
      },
      "required": ["enabled", "penalty_per_question"]
    },
    "duration_minutes": {
      "type": "integer",
      "minimum": 1,
      "maximum": 180
    },
    "xp_reward": {
      "type": "integer",
      "minimum": 10,
      "maximum": 1000
    }
  },
  "required": [
    "subject",
    "topic",
    "grade_level",
    "difficulty",
    "question_count",
    "question_type",
    "negative_marking",
    "duration_minutes",
    "xp_reward"
  ]
}
```

---

## 2. Outputs
On successful generation, the agent outputs a completed quiz structure matching `schemas/quiz/quiz.schema.md`, embedding the generated questions in place or returning their complete objects.

### JSON Response Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "QuizGenerationResponse",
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
        "version": { "type": "integer", "minimum": 1 },
        "language": { "type": "string", "maxLength": 2 },
        "status": { "type": "string", "enum": ["DRAFT", "PUBLISHED", "ARCHIVED"] },
        "visibility": { "type": "string", "enum": ["PUBLIC", "PRIVATE"] },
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
        "curriculum": { "type": ["string", "null"] },
        "exam": { "type": ["string", "null"] },
        "topic": { "type": "string" },
        "keywords": { "type": "array", "items": { "type": "string" } }
      },
      "required": ["subject", "topic"]
    },
    "title": { "type": "string", "minLength": 5, "maxLength": 150 },
    "description": { "type": "string", "minLength": 10, "maxLength": 500 },
    "questions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "metadata": { "type": "object" },
          "difficulty": { "type": "object" },
          "tags": { "type": "object" },
          "question_text": { "type": "string", "minLength": 10, "maxLength": 2000 },
          "options": {
            "type": "array",
            "minItems": 2,
            "maxItems": 6,
            "items": { "type": "string" }
          },
          "correct_option_index": { "type": "integer", "minimum": 0, "maximum": 5 },
          "explanation": { "type": "string", "minLength": 50, "maxLength": 5000 },
          "hints": {
            "type": "array",
            "maxItems": 3,
            "items": { "type": "string" }
          },
          "references": {
            "type": "array",
            "items": { "type": "string" }
          },
          "marks": { "type": "number", "minimum": 1.0, "maximum": 10.0 },
          "xp_reward": { "type": "integer" }
        },
        "required": ["question_text", "options", "correct_option_index", "explanation", "hints", "marks", "xp_reward"]
      }
    },
    "total_marks": { "type": "number", "minimum": 1.0 },
    "negative_marking": {
      "type": "object",
      "properties": {
        "enabled": { "type": "boolean" },
        "penalty_per_question": { "type": "number" }
      },
      "required": ["enabled", "penalty_per_question"]
    },
    "duration_minutes": { "type": "integer", "minimum": 1, "maximum": 180 },
    "xp_reward": { "type": "integer", "minimum": 10, "maximum": 1000 }
  },
  "required": [
    "metadata",
    "difficulty",
    "tags",
    "title",
    "description",
    "questions",
    "total_marks",
    "negative_marking",
    "duration_minutes",
    "xp_reward"
  ]
}
```

---

## 3. Configuration
The agent is configured via `config/quiz-agent.config.json` or environment variables:
*   `LLM_MODEL`: Target model (e.g., `gpt-4o`, `claude-3-5-sonnet-20240620`).
*   `LLM_TEMPERATURE`: Default value `0.2` for logical consistency; set to `0.4` for creative prompts.
*   `LLM_MAX_TOKENS`: Maximum output limit (e.g., `4096`).
*   `DUPLICATE_THRESHOLD`: Cosine similarity limit set to `0.85`.
*   `STRICT_SCHEMA_PARSING`: If `true`, rejects payloads with extra properties in production.

---

## 4. Validation Rules
1.  **Scoring Alignment**: `total_marks` must exactly equal the sum of the `marks` properties of all embedded questions.
2.  **No Empty Quizzes**: The `questions` array size must be in range `[1, 100]`.
3.  **Options Boundary Check**: `correct_option_index` must be strictly less than the length of the `options` array.
4.  **LaTeX Tag Balance**: All mathematical expressions must wrap in balanced delimiters (`$` for inline, `$$` for block equations).
5.  **LaTeX Double-Escaping**: Since outputs are JSON, mathematical backslashes must be double-escaped (e.g., `\\frac` instead of `\frac`).
6.  **Unique Options**: Option strings within a single question must be unique.
7.  **Penalty Boundary Check**: If `negative_marking.enabled` is `true`, `penalty_per_question` must be positive and strictly less than the lowest `marks` allocated to any question.

---

## 5. Dependencies
*   **External Schemas**:
    *   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
    *   [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md)
    *   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md)
    *   [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md)
    *   [mcq.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/mcq.schema.md)
*   **Internal Services**:
    *   **Duplicate Checker API** for vector distance assessment.
    *   **Content Validator Agent** for toxicity and clarity parsing.
*   **Third-Party Libraries**: `pydantic` (v2.x), `openai` (v1.x), `jsonschema` (v4.x).

---

## 6. Communication Rules
*   **Protocol**: REST (HTTP/1.1) for synchronous generation, AMQP (RabbitMQ) for batch generation requests.
*   **Event Subscriptions**: Listens on queue `quiz.generation.requests`.
*   **Event Publications**: Publishes generated quiz events to `quiz.generation.completed` or failures to `quiz.generation.failed`.

---

## 7. Error Handling & Retry Strategy
*   **LLM API Failures**: If the LLM service returns a 5xx or rate limit error, the agent triggers a retry.
*   **Retry Strategy**: Exponential backoff with jitter:
    *   `Initial Delay`: 1000ms
    *   `Multiplier`: 2.0
    *   `Max Delay`: 10000ms
    *   `Max Attempts`: 3
*   **Validation Fallback**: If schema validation fails on the LLM output, the agent attempts one structured recovery prompt ("repair cycle"). If it fails again, the transaction is aborted with a `SCHEMA_VALIDATION_ERROR` code.

---

## 8. Security
*   **SSRF Prevention**: If references contain URL links, they must be validated against a whitelist of academic domains.
*   **Prompt Sanitization**: Input fields like `subject` and `topic` are stripped of control characters and evaluated against a system prompt protection regex to prevent injection attacks (e.g. "Ignore previous instructions").
*   **TLS**: All communications with LLM providers and internal services must use TLS 1.3.

---

## 9. Logging & Metrics
*   **Log Structure**: Structured JSON formatting. Example fields:
    ```json
    {
      "timestamp": "2026-07-10T13:28:00.000Z",
      "level": "INFO",
      "session_id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a01",
      "agent": "quiz-agent",
      "step": "llm_query",
      "duration_ms": 1420,
      "token_count": 890
    }
    ```
*   **Metrics**:
    *   `quiz_generation_latency_seconds`: Histogram recording time to generate a quiz.
    *   `quiz_duplicate_rejection_rate`: Counter indicating questions rejected due to similarity.
    *   `quiz_schema_repair_success`: Counter showing successfully fixed JSON payloads.
