# Content Validator Agent Specification

This document details the schema definitions, validation engine parameters, and communication protocol for the **Content Validator Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Validation Request)
The agent accepts validation requests from any content-producing agent.

```json
{
  "request_id": "val-req-88990-abc",
  "target_agent": "quiz-agent",
  "schema_type": "math-quiz-v1",
  "content_payload": {
    "question_text": "Find the derivative of $f(x) = x^2 + \\sin(x)$.",
    "answer": "f'(x) = 2x + \\cos(x)",
    "explanation": "Using the sum rule: $\\frac{d}{dx}[x^2] + \\frac{d}{dx}[\\sin(x)] = 2x + \\cos(x)$."
  }
}
```

### 1.2 Outputs (Validation Scorecard)
The validation response structure.

```json
{
  "request_id": "val-req-88990-abc",
  "validation_status": "Pass",
  "errors": [],
  "warnings": [],
  "validation_time_ms": 12.4
}
```

In the event of validation failures (e.g. broken LaTeX or malformed schema structure):

```json
{
  "request_id": "val-req-88990-abc",
  "validation_status": "Fail",
  "errors": [
    {
      "type": "latex_syntax_error",
      "field": "content_payload.explanation",
      "message": "Dangling LaTeX inline math delimiter '$'. Expected closing delimiter.",
      "character_position": 85
    },
    {
      "type": "schema_violation",
      "field": "content_payload.answer",
      "message": "Field 'answer' must be an object with option structures, not a string."
    }
  ],
  "warnings": [
    {
      "type": "style_warning",
      "field": "content_payload.question_text",
      "message": "Avoid starting equations immediately after punctuation without space."
    }
  ],
  "validation_time_ms": 15.1
}
```

---

## 2. Validation Engines Configuration

### 2.1 LaTeX Parser Parameters
LaTeX parsing checks syntax validity against a whitelist of standard math macros supported by KaTeX.

| Config Variable | Type | Default | Description |
|-----------------|------|---------|-------------|
| `STRICT_LATEX_MODE` | Boolean | `true` | When true, warnings are treated as critical errors and fail the validation. |
| `ALLOWED_LATEX_COMMANDS` | Array | `["\\sin", "\\cos", "\\tan", "\\frac", "\\sqrt", "\\lim", "\\int", "\\sum"]` | List of approved math commands. Custom/unknown commands will trigger errors. |
| `REQUIRE_MATH_DELIMITER_BALANCING` | Boolean | `true` | Enforces matching of opening and closing math environments (`$`, `$$`, `\begin`, `\end`). |

### 2.2 JSON Schema Engine
- **JSON Schema standard**: Draft-07.
- Schemas are loaded from the centralized schemas repository (`a:/GitHub/Padhaku-Core/schemas/`).

---

## 3. Communication Rules

### 3.1 Topics Subscribed
- `content.draft`: Emitted by study-material-agent and quiz-agent.

### 3.2 Topics Published
- `content.validation.passed`: Message schema contains the verified payload. Consumed by `review-agent`.
- `content.validation.failed`: Message schema contains the scorecard error list. Consumed by the originating agent for retry/corrective routines.

---

## 4. Metrics & Logging

### 4.1 Logs
Each transaction logs:
- `request_id`, `target_agent`, `schema_type`
- `validation_status`
- Count of errors and warnings.

### 4.2 Metrics
- `validation_duration_ms`: Duration of checking.
- `validation_failure_rate`: Ratio of failed validations to total validations.
- `latex_error_frequency`: Count of errors grouped by command/delimiter type.

---

## 5. Security Posture
- **No Executable Code**: LaTeX templates are validated as strings. External inputs are not passed to any shell commands or compilers (like `pdflatex`).
- **Resource Constraints**: Maximum payload size is restricted to 1MB to prevent Denial of Service (DoS) attacks via deep nesting or recursive schemas (e.g. JSON bomb).

---

## 6. Acceptance Criteria
1. Must return a validation verdict in less than 50 milliseconds for documents under 100KB.
2. Unclosed math environments (`$`, `$$`) must fail validation 100% of the time.
3. Nested JSON payloads matching Draft-07 schemas must pass validation.

## 7. Definition of Done (DoD)
- JSON schemas registered in `schemas/`.
- 100% test coverage for the LaTeX balance parser algorithm.
- Integration tests simulating RabbitMQ validation loop passing.
