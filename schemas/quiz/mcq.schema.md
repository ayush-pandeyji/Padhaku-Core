# MCQ Question Schema Specification

This schema defines the structure, options, hints, explanations, and grading metrics for individual Multiple Choice Questions (MCQs) in the Padhaku Ecosystem.

---

## 1. Overview
The MCQ schema models standard four-option questions. It requires step-by-step calculations and conceptual hints, making it the primary unit for quizzes and practice exams.

## 2. Purpose
To act as the canonical contract for AI question generators, preventing model drift and ensuring LaTeX equations and hints are formatted correctly.

## 3. Scope
Embedded within [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md) or referenced by DPPs and exam engines.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Audit and tracking metadata. |
| `difficulty` | Object | See [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md) | **Yes** | Question difficulty parameters. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Subject and topic positioning. |
| `question_text` | String | 10 to 2000 characters | **Yes** | The core question body. Supports LaTeX and Markdown. |
| `options` | Array | 2 to 6 items (typically 4) | **Yes** | List of possible answer choices. |
| `correct_option_index` | Integer | Range: `0` to `5` | **Yes** | 0-indexed reference to the correct choice in options. |
| `explanation` | String | 50 to 5000 characters | **Yes** | Step-by-step derivation or reasoning. Supporting LaTeX. |
| `hints` | Array | Strings, Max 3 items | **Yes** | Socratic hints to help struggling students. |
| `references` | Array | Strings, Max 5 items | No | Textbook pages, online document links, or syllabus sections. |
| `marks` | Float | Range: 1.0 to 10.0 | **Yes** | Raw marks allocated to the question. |
| `xp_reward` | Integer | Range: 5 to 100 | **Yes** | Completion points awarded to student profile. |

---

## 5. Validation Rules
1.  **Index Bounds**: `correct_option_index` must be strictly less than the length of the `options` array.
2.  **LaTeX Balancing**: Any block of text inside `question_text` or `explanation` containing mathematical variables or equations must wrap them in balanced LaTeX tags (e.g. `$x^2$` for inline, `$$f(x) = \dots$$` for block equations).
3.  **Unique Options**: All string items in the `options` array must be unique to prevent redundant choices (e.g., having "None of the above" twice).

---

## 6. Relationships
*   Inherits [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md), [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md), and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   Referenced by [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md) and [dpp.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/dpp/dpp.schema.md).

---

## 7. Examples

```json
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
    "Substitute inductance $0.1$ and capacitance $10 \\times 10^{-6}$ inside the denominator square root."
  ],
  "references": [
    "Hayt & Kemmerly, Engineering Circuit Analysis, Page 412"
  ],
  "marks": 5.0,
  "xp_reward": 50
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **LaTeX Double-Escaping**: Since YAML/JSON parsers read backslashes as escape sequences, mathematical backslashes must be double-escaped (e.g. `\\frac` instead of `\frac`) to prevent parser errors in client applications.
*   **Hint Graduation**: Hints should increase in specificity. Hint 1 points to the general concept, while Hint 2/3 suggest specific calculations.

### Common Mistakes
*   *Index Out of Bounds*: Setting `correct_option_index` to `4` when there are only 4 options (valid indexes are 0, 1, 2, 3).
*   *No LaTeX*: Formatting mathematical expressions as raw text (e.g., `1 / (2*pi*sqrt(L*C))`), which looks unprofessional on web and mobile clients.

---

## 9. Future Enhancements
*   **Multimodal Questions**: Support image overlays inside the question block (`image_url: "/assets/graphs/rlc-resonance.png"`).
*   **Multiple-Response MCQs**: Add configuration to support multiple correct choices (`correct_option_indices: [0, 2]`).
