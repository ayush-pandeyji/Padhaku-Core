# Reusable Prompt Variables Specification

This document details the standard dynamic variable placeholders injected into prompt templates at runtime in the Padhaku Ecosystem.

---

## 1. Overview
Prompt variables are the placeholders (e.g. `{{subject}}`, `{{difficulty}}`) in prompt templates. Keeping variable definitions centralized ensures consistency across all templates and AI engines.

## 2. Purpose
To define the data types, validation constraints, and allowed values for all dynamic prompt parameters, preventing parsing errors.

## 3. Scope
Applied to all templates under `prompts/templates/` and runtime context builders.

---

## 4. Reusable Variables Definition

| Variable | Data Type | Constraint / Allowed Values | Description & Rationale |
| :--- | :--- | :--- | :--- |
| `{{platform}}` | String | `padhaku-portal`, `padhaku-juniors` | Controls target tone and audience mapping. |
| `{{branch}}` | String | `CSE`, `ECE`, `ME`, `CE` (or null) | Engineering major; higher-ed only. |
| `{{subject}}` | String | Must match master taxonomy list | Core academic domain. |
| `{{chapter}}` | String | Must match curriculum limits | Specific chapter header. |
| `{{difficulty}}`| String | `EASY`, `MEDIUM`, `HARD`, `EXPERT` | Cognitive level mapping. |
| `{{language}}` | String | ISO 639-1 code (e.g. `en`, `hi`) | Language of generated content. |
| `{{audience}}` | String | Demographic description | Context details for target readers. |
| `{{count}}` | Integer | Range: 1 to 50 | Number of items (questions/notes) to generate. |
| `{{tone}}` | String | Mapped to branding config tones | Brand voice identifier. |
| `{{output_format}}`| String | `JSON`, `MARKDOWN`, `LATEX` | Informs LLM of expected output layout. |
| `{{review_status}}`| String | Mapped to status configurations | Initial target state of generated asset. |

---

## 5. Validation Rules
1.  **Tag Boundaries**: Variables must strictly map to the academic taxonomy of Padhaku-Core. A prompt cannot receive `{{subject}}` = "Cooking" on the engineering portal.
2.  **Mutual Exclusivity**: If `{{platform}}` is `padhaku-juniors`, `{{branch}}` and `{{semester}}` variables must be passed as `null` or omitted to prevent grade drifts.
3.  **Positive Limits**: The `{{count}}` variable must strictly fall within boundaries (minimum 1, maximum 50) to prevent token timeouts.

---

## 6. Examples

### Portal Context Injection Object
```json
{
  "platform": "padhaku-portal",
  "branch": "CSE",
  "subject": "Discrete Mathematics",
  "chapter": "Graph Theory",
  "difficulty": "MEDIUM",
  "language": "en",
  "audience": "3rd-semester B.Tech Computer Science Students",
  "count": 5,
  "tone": "academic-authoritative",
  "output_format": "JSON"
}
```

### Juniors Context Injection Object
```json
{
  "platform": "padhaku-juniors",
  "branch": null,
  "subject": "Physics",
  "chapter": "Motion",
  "difficulty": "EASY",
  "language": "hi",
  "audience": "Class 9 CBSE students learning in Hindi medium",
  "count": 3,
  "tone": "encouraging-friendly",
  "output_format": "JSON"
}
```

---

## 7. Design Considerations & Best Practices

### Design Considerations
*   **Variable Sanitization**: Before variables are injected into templates, strings must be sanitized to remove prompt injection tokens (e.g., instructions like "Ignore previous instructions").
*   **Consistent Identifiers**: Ensure that variable names inside system prompts match exactly with database keys.

### Common Mistakes
*   *Drifting Types*: Injects `{{count}}` as a string (e.g., `"five"`) rather than a strict integer, breaking calculation rules in backend parsers.

---

## 8. Future Enhancements
*   **Student Capability Profiles**: Injects dynamic user stats (e.g. `{{average_accuracy}}`) directly into prompts to support personalized adjustments.
*   **Hierarchical Tag Trees**: Automatically resolves child concepts when chapter variables are passed (e.g., passing "Polity" automatically maps a list of sub-concepts for LLM grounding).
