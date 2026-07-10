# Quiz Agent Architectural Documentation

This documentation describes the internal architecture, prompting mechanisms, validation steps, and developer resources for the Quiz Generation Agent.

---

## 1. System Architecture & Data Flows
The Quiz Agent is structured as a pipeline that runs asynchronously when triggered by content creation events.

```mermaid
graph TD
    A[Quiz Request Queue] --> B[Request Sanitizer & Config Loader]
    B --> C[System Prompt Builder]
    C --> D[LLM Orchestrator]
    D --> E[JSON Schema Parser]
    E -- Validation Pass --> F[Duplicate Vector Checker]
    E -- Validation Fail --> G[Schema Repair Module]
    G -- Repair Success --> F
    G -- Repair Fail --> H[Error Logger & Event Publisher]
    F -- Similarity < 0.85 --> I[Content Validator]
    F -- Similarity >= 0.85 --> J[Regeneration Request]
    J --> D
    I -- Clean Content --> K[Database Writer & Publisher]
    I -- Flagged Content --> H
```

### Execution Steps
1.  **Request Ingestion**: The agent pulls requests from the RabbitMQ `quiz.generation.requests` queue.
2.  **Parameters Assembly**: Topic keywords, grades, and targets are mapped to system prompts.
3.  **Generation Phase**: The agent queries the LLM API using structured tool output formats.
4.  **Syntax Verification**: The local JSON parsing engine evaluates the schema structure.
5.  **Deduplication Hook**: The `duplicate-checker` API is contacted to ensure the cosine similarity of the generated question vectors with existing questions is below `0.85`.
6.  **Toxicity Scanning**: The generated payload is forwarded to the `content-validator` agent.
7.  **Asset Publication**: On successful verification, the quiz is saved to MongoDB and published to RabbitMQ.

---

## 2. Prompts & Prompt Templates
The Quiz Agent utilizes highly restricted system instructions to prevent prompt injection and guarantee valid JSON structures.

### System Prompt Template
```text
You are an expert academic curriculum designer and question builder for the Padhaku Platform.
Your task is to generate a JSON payload containing academic questions based on the following context:
- Subject: {subject}
- Topic: {topic}
- Target Grade Level: {grade_level}
- Target Difficulty: {difficulty}
- Question Type: {question_type}

Ensure you strictly follow these rules:
1. All mathematical equations, variables, and formulas must use LaTeX formatting.
2. DELIMITERS: Use '$' for inline math expressions (e.g. $x_2$) and '$$' for block equations.
3. ESCAPING: Double-escape all backslashes in LaTeX strings inside the JSON response (e.g. use "\\frac" instead of "\frac").
4. HINTS: Provide exactly 3 graduated hints. Hint 1 points to the general concept, Hint 2 points to the equation, and Hint 3 guides the calculation setup.
5. OPTIONS: Provide exactly 4 options. All options must be unique. The "correct_option_index" must be an integer between 0 and 3.
6. NO EXTRA PROPERTIES: The JSON output must strictly comply with the provided schema. Do not include any text outside the JSON block.
```

---

## 3. Complete Examples
Below is an example of a generated quiz payload on RLC Series Resonance, featuring double-escaped LaTeX formulas:

### Generated Quiz Payload Example
```json
{
  "metadata": {
    "id": "e85d9c24-5e8a-4d76-88ab-fcf2d1396a88",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  },
  "difficulty": {
    "level": "MEDIUM",
    "score_multiplier": 1.5,
    "bloom_level": "APPLY"
  },
  "tags": {
    "subject": "Electrical Engineering",
    "branch": "EEE",
    "chapter": "AC Circuits",
    "semester": 2,
    "university": "vtu",
    "curriculum": null,
    "exam": null,
    "topic": "Resonance",
    "keywords": ["resonance", "rlc circuits", "frequency", "impedance"]
  },
  "title": "RLC Series Resonance Quiz",
  "description": "Evaluate your understanding of resonance conditions, quality factor, and bandwidth in series RLC circuits.",
  "questions": [
    {
      "metadata": {
        "id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a01",
        "platform": "padhaku-portal",
        "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
        "created_at": "2026-07-10T13:28:00.000Z",
        "updated_at": "2026-07-10T13:28:00.000Z",
        "published_at": "2026-07-10T13:30:00.000Z",
        "version": 1,
        "language": "en",
        "status": "PUBLISHED",
        "visibility": "PUBLIC",
        "content_hash": "a4b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b821"
      },
      "difficulty": {
        "level": "MEDIUM",
        "score_multiplier": 1.5,
        "bloom_level": "APPLY"
      },
      "tags": {
        "subject": "Electrical Engineering",
        "branch": "EEE",
        "chapter": "AC Circuits",
        "semester": 2,
        "university": "vtu",
        "curriculum": null,
        "exam": null,
        "topic": "Resonance",
        "keywords": ["resonance", "rlc circuits"]
      },
      "question_text": "What is the resonant frequency ($f_r$) of a series RLC circuit with $R = 10 \\ \\Omega$, $L = 0.1 \\text{ H}$, and $C = 10 \\ \\mu\\text{F}$?",
      "options": [
        "159.15 Hz",
        "100.00 Hz",
        "250.30 Hz",
        "50.25 Hz"
      ],
      "correct_option_index": 0,
      "explanation": "The formula for the resonant frequency of a series RLC circuit is:\n$$f_r = \\frac{1}{2\\pi\\sqrt{LC}}$$\nSubstituting the values:\n$$f_r = \\frac{1}{2\\pi\\sqrt{0.1 \\times 10 \\times 10^{-6}}} = \\frac{1}{2\\pi\\sqrt{10^{-6}}} = \\frac{1000}{2\\pi} \\approx 159.15\\text{ Hz}$$",
      "hints": [
        "Recall the formula matching frequency, inductance ($L$), and capacitance ($C$).",
        "Substitute inductance $0.1$ and capacitance $10 \\times 10^{-6}$ inside the denominator square root.",
        "Solve $1 / (2 \\pi \\sqrt{10^{-7}} \\times \\sqrt{10}) = 1000 / (2\\pi)$."
      ],
      "references": [
        "Hayt & Kemmerly, Engineering Circuit Analysis, Page 412"
      ],
      "marks": 5.0,
      "xp_reward": 50
    },
    {
      "metadata": {
        "id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a02",
        "platform": "padhaku-portal",
        "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
        "created_at": "2026-07-10T13:28:00.000Z",
        "updated_at": "2026-07-10T13:28:00.000Z",
        "published_at": "2026-07-10T13:30:00.000Z",
        "version": 1,
        "language": "en",
        "status": "PUBLISHED",
        "visibility": "PUBLIC",
        "content_hash": "b4b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b822"
      },
      "difficulty": {
        "level": "MEDIUM",
        "score_multiplier": 1.5,
        "bloom_level": "APPLY"
      },
      "tags": {
        "subject": "Electrical Engineering",
        "branch": "EEE",
        "chapter": "AC Circuits",
        "semester": 2,
        "university": "vtu",
        "curriculum": null,
        "exam": null,
        "topic": "Resonance",
        "keywords": ["resonance", "quality factor"]
      },
      "question_text": "What is the quality factor ($Q$) of a series RLC circuit with $R = 10 \\ \\Omega$, $L = 0.1 \\text{ H}$, and $C = 10 \\ \\mu\\text{F}$?",
      "options": [
        "10.00",
        "5.00",
        "1.00",
        "31.62"
      ],
      "correct_option_index": 0,
      "explanation": "The formula for the Quality Factor ($Q$) of a series RLC circuit is:\n$$Q = \\frac{1}{R} \\sqrt{\\frac{L}{C}}$$\nSubstituting the values:\n$$Q = \\frac{1}{10} \\sqrt{\\frac{0.1}{10 \\times 10^{-6}}} = \\frac{1}{10} \\sqrt{10000} = \\frac{100}{10} = 10.00$$",
      "hints": [
        "Recall the relation between R, L, C, and Quality Factor in a series circuit.",
        "Calculate the ratio $L/C$ and find its square root.",
        "Divide the result by the resistance $R = 10$."
      ],
      "references": [
        "Hayt & Kemmerly, Engineering Circuit Analysis, Page 415"
      ],
      "marks": 5.0,
      "xp_reward": 50
    },
    {
      "metadata": {
        "id": "c85d9c24-5e8a-4d76-88ab-fcf2d1396a03",
        "platform": "padhaku-portal",
        "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
        "created_at": "2026-07-10T13:28:00.000Z",
        "updated_at": "2026-07-10T13:28:00.000Z",
        "published_at": "2026-07-10T13:30:00.000Z",
        "version": 1,
        "language": "en",
        "status": "PUBLISHED",
        "visibility": "PUBLIC",
        "content_hash": "c4b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b823"
      },
      "difficulty": {
        "level": "MEDIUM",
        "score_multiplier": 1.5,
        "bloom_level": "APPLY"
      },
      "tags": {
        "subject": "Electrical Engineering",
        "branch": "EEE",
        "chapter": "AC Circuits",
        "semester": 2,
        "university": "vtu",
        "curriculum": null,
        "exam": null,
        "topic": "Resonance",
        "keywords": ["resonance", "bandwidth"]
      },
      "question_text": "Calculate the bandwidth ($BW$) in radians/sec for a series RLC circuit with $R = 10 \\ \\Omega$ and $L = 0.1 \\text{ H}$.",
      "options": [
        "100 rad/s",
        "10 rad/s",
        "50 rad/s",
        "200 rad/s"
      ],
      "correct_option_index": 0,
      "explanation": "The formula for bandwidth in radians/sec is:\n$$\\omega_{BW} = \\frac{R}{L}$$\nSubstituting the values:\n$$\\omega_{BW} = \\frac{10}{0.1} = 100\\text{ rad/s}$$",
      "hints": [
        "Bandwidth in rad/s is independent of capacitance.",
        "Recall the formula matching resistance and inductance.",
        "Calculate $10 / 0.1$."
      ],
      "references": [
        "Hayt & Kemmerly, Engineering Circuit Analysis, Page 418"
      ],
      "marks": 5.0,
      "xp_reward": 50
    }
  ],
  "total_marks": 15.0,
  "negative_marking": {
    "enabled": true,
    "penalty_per_question": 1.25
  },
  "duration_minutes": 30,
  "xp_reward": 150
}
```

---

## 4. Validation Rules in Action
The internal validator runs checks sequentially:
*   **Total Marks Match**:
    $$\text{total\_marks} = \sum_{i=1}^{n} \text{marks}_i$$
    In the example, $5.0 + 5.0 + 5.0 = 15.0$, which exactly matches the `total_marks` field.
*   **LaTeX Balance Validation**:
    The validator parses strings with regex `(?<!\\)\$`. It checks that the total count of inline delimiters is even, and the block delimiters `$$` are fully balanced.
*   **JSON Schema Verification**:
    The parser executes:
    ```python
    import jsonschema
    jsonschema.validate(instance=payload, schema=quiz_schema)
    ```

---

## 5. Future Improvements
*   **Multimodal Generation**: Input schematic circuit diagrams or charts and generate questions based on the visual assets.
*   **Branching Questions**: Adapt question navigation dynamically according to student correct/incorrect histories.

---

## 6. Acceptance Criteria
*   The generated JSON payload passes schema validation without warnings.
*   The questions must not duplicate existing items (cosine similarity score $< 0.85$).
*   LaTeX expressions must render correctly in KaTeX without compiler errors.

---

## 7. Definition of Done
*   All unit and integration tests under `tests/` execute with 100% success rate.
*   API endpoints are documented and integrated with Swagger UI.
*   A peer architectural review is completed and signed off.
