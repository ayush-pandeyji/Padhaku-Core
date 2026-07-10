# Content Validator Agent Documentation

This documentation provides an in-depth breakdown of the validation mechanisms, architecture, and operational practices of the **Content Validator Agent**.

---

## 1. Architectural Overview

The Content Validator Agent operates as a high-performance check valve in the processing pipeline. It ensures syntax correctness before any complex or expensive downstream reasoning (such as LLM evaluation or duplicate checking) occurs.

```mermaid
flowchart LR
    Ingest[Receive Event content.draft] --> JSONEngine[JSON Schema Engine]
    JSONEngine -->|Invalid| EmitFail[Emit content.validation.failed]
    JSONEngine -->|Valid| LaTeXEngine[LaTeX Syntax Parser]
    LaTeXEngine -->|Invalid| EmitFail
    LaTeXEngine -->|Valid| EmitPass[Emit content.validation.passed]
```

---

## 2. Validation Execution Deep Dive

### 2.1 JSON Schema Validation
The agent utilizes the Python `jsonschema` library, compiling and caching the schemas from the directory `a:/GitHub/Padhaku-Core/schemas/` to maximize throughput. 

Key validation points include:
- Verification of basic schema types (e.g., verifying that options are arrays of objects).
- Required metadata properties (`subject`, `topic`, `grade_level`).
- Structural parameters (e.g., ensuring `correct_option_id` matches one of the IDs in the option array).

### 2.2 LaTeX/Math Syntax Validation
The validator parses text content to isolate math environments block-by-block. It uses a regular expression engine coupled with a lexer state machine to analyze the LaTeX sections:

#### LaTeX Extraction Patterns
- **Inline Equations**: `(?<!\\)\$(.*?)(?<!\\)\$`
- **Block/Display Equations**: `(?<!\\)\$\$(.*?)(?<!\\)\$\$`
- **Environments**: `\\begin\{([a-zA-Z*]+)\}(.*?)\\end\{\1\}`

#### Parsing Algorithm Steps
1. **Bracket Matching**: Matches all parenthesis `()`, braces `{}`, and brackets `[]` inside math text. Unbalanced brackets throw a `LATEX_BRACKET_MISMATCH` error.
2. **Backslash Integrity**: Scans for unescaped characters or floating backslashes (e.g., a backslash not followed by letters or punctuation).
3. **Delimiter Integrity**: Ensures that inline math delimiters (`$`) do not span across paragraphs or lines without closing tags.
4. **Command Whitelist Matching**: Parses LaTeX command strings (tokens starting with `\`) and compares them against the KaTeX-compatible command set. Commands not in the list (e.g. standard LaTeX page layout commands like `\newpage` or `\vspace`) throw a `LATEX_FORBIDDEN_COMMAND` error to prevent injection.

---

## 3. Operational Procedures

### 3.1 Deployment Configurations
- **Scaling**: Standard vertical and horizontal auto-scaling.
- **Resource Profiling**: Extremely low memory usage (~100MB per pod) because there are no LLMs or heavy dependencies.
- **Environment Settings**: Set `STRICT_LATEX_MODE=true` for production clusters and `false` in development/staging mock environments to allow draft content testing.

### 3.2 Troubleshooting and Diagnosing
- **Run Live Checks via Local CLI**:
  ```bash
  python -m content_validator.cli validate --text "Calculate $\frac{a}{b}$"
  ```
- **Liveness probe**:
  ```bash
  curl http://content-validator-service:8080/healthz
  ```

---

## 4. Error Handling & Retry Strategy

### 4.1 Downstream Error Flow
If a schema fails validation:
1. An error log is recorded.
2. The agent generates a structured validation scorecard payload.
3. The scorecard is published to the topic `content.validation.failed`.
4. The originating agent (e.g. `quiz-agent`) intercepts the failure message, identifies the offending field and error type, and schedules a correction run.

### 4.2 Retry Strategy
For transient system dependencies (e.g. unable to fetch schema definitions from storage), the agent retries the action:
- **Attempts**: 5 retries.
- **Backoff**: Exponential backoff starting at 500ms, doubling on each try up to a max of 8 seconds.
- **DLQ**: Unresolved requests are moved to the `validation.deadletter` exchange.

---

## 5. Implementation Walkthrough
The validation loop is implemented as follows:
```python
def process_message(payload):
    # 1. Parse JSON payload structure
    try:
        data = json.loads(payload)
    except json.JSONDecodeError as e:
        return make_failure_scorecard("INVALID_JSON", str(e))
        
    # 2. Check JSON Schema compliance
    schema = load_schema(data.get("schema_type"))
    schema_errors = list(validator.iter_errors(data.get("content_payload")))
    if schema_errors:
        return make_failure_scorecard("SCHEMA_ERROR", schema_errors)
        
    # 3. Check LaTeX expressions
    latex_errors = validate_latex_fields(data.get("content_payload"))
    if latex_errors:
        return make_failure_scorecard("LATEX_ERROR", latex_errors)
        
    # 4. If all pass, return Pass scorecard
    return make_pass_scorecard()
```
