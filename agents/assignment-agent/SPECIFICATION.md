# Assignment Agent Technical Specification

This specification governs the data contracts, validations, and lifecycle processes for the Assignment Agent.

---

## 1. Inputs
Requests to generate coursework assignments are submitted via HTTP POST. Payloads must conform to the following schema:

### JSON Request Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AssignmentGenerationRequest",
  "type": "object",
  "properties": {
    "topic_outline": {
      "type": "string",
      "minLength": 10,
      "maxLength": 1000
    },
    "difficulty_level": {
      "type": "string",
      "enum": ["EASY", "MEDIUM", "HARD"]
    },
    "max_marks": {
      "type": "number",
      "minimum": 1.0,
      "maximum": 100.0
    },
    "due_date": {
      "type": "string",
      "format": "date-time"
    },
    "allowed_formats": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 1
    },
    "late_policy": {
      "type": "object",
      "properties": {
        "allowed": { "type": "boolean" },
        "penalty_per_day_percent": { "type": "number", "minimum": 0.0, "maximum": 100.0 },
        "max_days_allowed": { "type": "integer", "minimum": 0 }
      },
      "required": ["allowed", "penalty_per_day_percent", "max_days_allowed"]
    },
    "attachments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "file_name": { "type": "string" },
          "file_url": { "type": "string", "format": "uri" },
          "size_bytes": { "type": "integer", "minimum": 1 }
        },
        "required": ["file_name", "file_url", "size_bytes"]
      }
    }
  },
  "required": [
    "topic_outline",
    "difficulty_level",
    "max_marks",
    "due_date",
    "allowed_formats",
    "late_policy"
  ]
}
```

---

## 2. Outputs
Generated courseworks strictly adhere to the `schemas/assignment/assignment.schema.md` template.

### JSON Response Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AssignmentGenerationResponse",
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
    "title": { "type": "string", "minLength": 5, "maxLength": 150 },
    "description": { "type": "string", "minLength": 10, "maxLength": 500 },
    "instructions": { "type": "string", "minLength": 20, "maxLength": 10000 },
    "due_date": { "type": "string", "format": "date-time" },
    "max_marks": { "type": "number", "minimum": 1.0 },
    "allowed_formats": { "type": "array", "items": { "type": "string" } },
    "rubric": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "criteria": { "type": "string" },
          "description": { "type": "string" },
          "weight_marks": { "type": "number", "minimum": 0.1 }
        },
        "required": ["criteria", "description", "weight_marks"]
      },
      "minItems": 1
    },
    "attachments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "file_name": { "type": "string" },
          "file_url": { "type": "string", "format": "uri" },
          "size_bytes": { "type": "integer" }
        },
        "required": ["file_name", "file_url", "size_bytes"]
      }
    },
    "late_policy": {
      "type": "object",
      "properties": {
        "allowed": { "type": "boolean" },
        "penalty_per_day_percent": { "type": "number" },
        "max_days_allowed": { "type": "integer" }
      },
      "required": ["allowed", "penalty_per_day_percent", "max_days_allowed"]
    }
  },
  "required": [
    "metadata",
    "difficulty",
    "tags",
    "title",
    "description",
    "instructions",
    "due_date",
    "max_marks",
    "allowed_formats",
    "rubric",
    "late_policy"
  ]
}
```

---

## 3. Configuration
Default settings are managed inside `config/assignment-agent.config.json`:
*   `LLM_MODEL`: API model designation (default: `claude-3-5-sonnet-20240620`).
*   `LLM_TEMPERATURE`: Fixed at `0.1` to optimize structured calculations (rubric weights balance).
*   `MAX_DAYS_LIMIT`: Hard ceiling for extensions, default: `7` days.
*   `DEFAULT_ALLOWED_FORMATS`: `["application/pdf"]`.

---

## 4. Validation Rules
1.  **Rubric Score Balance**: The sum of `weight_marks` of all criteria in the `rubric` array must strictly equal `max_marks`.
2.  **Date Order Check**: The `due_date` must represent a future timestamp relative to the generation time (`metadata.created_at`).
3.  **Late Policy Consistency**: If `late_policy.allowed` is `false`, then `penalty_per_day_percent` and `max_days_allowed` must be strictly `0`.
4.  **LaTeX Balancing**: Any algebraic notations in instructions or descriptions must wrap in balanced delimiters (double escaping `\\` must be used for backslashes in JSON output).
5.  **Strict Property Parsing**: Extra fields are rejected during parsing.

---

## 5. Dependencies
*   **External Schemas**:
    *   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
    *   [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md)
    *   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md)
    *   [assignment.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/assignment.schema.md)
*   **Libraries**: `jsonschema` (v4.x), `pydantic` (v2.x), `anthropic` (v0.x).

---

## 6. Communication Rules
*   **API Protocol**: REST HTTP POST endpoint: `/api/v1/assignments/generate`.
*   **Event Trigger**: Publishes generated events to the exchange `coursework.events` with routing key `assignment.created`.

---

## 7. Error Handling & Retry Strategy
*   **Rubric Imbalance Fallback**: If the LLM generates a rubric where weights sum $\neq$ `max_marks`, a correction layer scale is applied:
    $$\text{normalized\_weight}_i = \text{weight}_i \times \frac{\text{max\_marks}}{\sum \text{weight}_j}$$
    If normalization fails or introduces decimal fractions below 0.5, a retry instruction is sent to the LLM.
*   **Retry Strategy**: 3 attempts with exponential delay (1s, 3s, 9s) on network failures.

---

## 8. Security
*   **Attachment Scan Hooks**: Trigger a security scan command on linked attachments before registration to prevent malware vectors.
*   **Prompt Shield**: Input topics are evaluated against injection scripts before invoking model endpoints.
*   **Access Control**: The generator verifies educator authentication scope.

---

## 9. Logging & Metrics
*   **Log Structure**: Standardized structured JSON tracking:
    ```json
    {
      "timestamp": "2026-07-10T13:28:00.000Z",
      "level": "INFO",
      "session_id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
      "agent": "assignment-agent",
      "event": "rubric_weight_balanced",
      "max_marks": 20.0,
      "criteria_count": 2
    }
    ```
*   **Metrics**:
    *   `assignment_generation_latency_seconds`: Latency timer histogram.
    *   `rubric_balance_mismatch_count`: Counter for initial mismatches adjusted by the scaling logic.
