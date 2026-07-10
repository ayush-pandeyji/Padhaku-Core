# DPP Agent Technical Specification

This technical specification defines the API payloads, validation formulas, and scheduling guidelines for the DPP Agent.

---

## 1. Inputs
Requests to compile DPP sheets are triggered by the scheduling service or manually via HTTP POST. Payloads must conform to the following schema:

### JSON Request Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "DPPCompilationRequest",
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
    "target_date": {
      "type": "string",
      "format": "date"
    },
    "difficulty_distribution": {
      "type": "object",
      "properties": {
        "easy_count": { "type": "integer", "minimum": 0 },
        "medium_count": { "type": "integer", "minimum": 0 },
        "hard_count": { "type": "integer", "minimum": 0 }
      },
      "required": ["easy_count", "medium_count", "hard_count"]
    },
    "cohort_id": {
      "type": "string",
      "format": "uuid"
    }
  },
  "required": [
    "subject",
    "topic",
    "target_date",
    "difficulty_distribution",
    "cohort_id"
  ]
}
```

---

## 2. Outputs
Compiled DPP payloads conform to the structures defined in `schemas/dpp/dpp.schema.md`.

### JSON Response Specification
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "DPPCompilationResponse",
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
    "target_date": { "type": "string", "format": "date" },
    "questions": {
      "type": "array",
      "items": { "type": "string", "format": "uuid" }
    },
    "difficulty_distribution": {
      "type": "object",
      "properties": {
        "easy_count": { "type": "integer" },
        "medium_count": { "type": "integer" },
        "hard_count": { "type": "integer" }
      },
      "required": ["easy_count", "medium_count", "hard_count"]
    },
    "solutions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "question_id": { "type": "string", "format": "uuid" },
          "solution_text": { "type": "string" },
          "video_url": { "type": ["string", "null"] }
        },
        "required": ["question_id", "solution_text"]
      }
    },
    "estimated_duration_minutes": { "type": "integer", "minimum": 10, "maximum": 60 },
    "xp_reward": { "type": "integer", "minimum": 10, "maximum": 200 }
  },
  "required": [
    "metadata",
    "tags",
    "title",
    "target_date",
    "questions",
    "difficulty_distribution",
    "solutions",
    "estimated_duration_minutes",
    "xp_reward"
  ]
}
```

---

## 3. Configuration
Default settings are managed inside `config/dpp-agent.config.json` or environment flags:
*   `DEFAULT_XP_EASY`: XP reward points for Easy category (default: `10`).
*   `DEFAULT_XP_MEDIUM`: XP reward points for Medium category (default: `20`).
*   `DEFAULT_XP_HARD`: XP reward points for Hard category (default: `30`).
*   `DURATION_MULTIPLIER_MINS`: Duration calculation unit set to `3` minutes per question.
*   `MAX_QUESTIONS_PER_DPP`: Limit set to `10`.

---

## 4. Validation Rules
1.  **Distribution Sum Match**:
    $$\text{easy\_count} + \text{medium\_count} + \text{hard\_count} = \text{length}(\text{questions})$$
2.  **Solutions Match**:
    Every entry inside the `questions` array must map to a unique `question_id` inside the `solutions` array.
3.  **Future Targeting Date**:
    `target_date` must match format `YYYY-MM-DD` and represent a date equal to or after the compilation date.
4.  **No Extra Properties**: Strict checking logic blocks undocumented fields.

---

## 5. Dependencies
*   **External Schemas**:
    *   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
    *   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md)
    *   [dpp.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/dpp/dpp.schema.md)
*   **Database Services**: MongoDB drivers for retrieving matching MCQ records.

---

## 6. Communication Rules
*   **Protocol**: RabbitMQ AMQP event exchange interface.
*   **Subscribed Queues**: `dpp.scheduler.requests`.
*   **Published Queues**: `dpp.published`.

---

## 7. Error Handling & Retry Strategy
*   **Insufficient Question Pool Fallback**: If the database query returns fewer questions than requested in the difficulty distribution, the agent fires an event request to the `quiz-agent` to generate the missing questions dynamically.
*   **Retry Strategy**: 3 connection attempts to the MongoDB clusters, using exponential backups:
    *   Delay: 500ms, 1500ms, 4500ms.
*   **Calendar Scheduling Collisions**: If a DPP already exists for the target date, the compiler updates the version major/minor increment rather than overwriting.

---

## 8. Security
*   **SQL/Query Injection Protection**: MongoDB search keys are cast strictly to typed models using Pydantic before building aggregate lookups.
*   **TLS Link Validation**: All DB cluster links use SSL encryption.

---

## 9. Logging & Metrics
*   **Log Structure**: JSON schema logging format. Example:
    ```json
    {
      "timestamp": "2026-07-10T13:28:00.000Z",
      "level": "INFO",
      "session_id": "d95d9c24-5e8a-4d76-88ab-fcf2d1396a88",
      "agent": "dpp-agent",
      "target_date": "2026-07-11",
      "questions_compiled": 3
    }
    ```
*   **Metrics**:
    *   `dpp_compilation_success_rate`: Percentage of daily compilations executing without database pool shortages.
    *   `dpp_average_duration_minutes`: Estimated session length averages.
