# Content Validator Agent

The **Content Validator Agent** serves as the syntactic and structural validation layer of the Padhaku-Core agent fleet. It performs automated, lightning-fast checks to guarantee that all generated contents comply with strict JSON schemas and LaTeX mathematical formatting conventions.

---

## Purpose
The primary purpose of the Content Validator Agent is to identify and filter out malformed schemas, broken LaTeX syntax, and formatting errors before downstream agents (such as the Review Agent or Publisher Agent) process the content. This prevents parser errors and formatting bugs in student-facing applications.

## Responsibilities
- Validate JSON structures against target schemas.
- Parse LaTeX math formulas to ensure rendering safety and syntax correctness.
- Filter out broken markdown structures (such as unclosed code fences or broken links).
- Verify standard metadata key existence and type definitions.

## Scope
- **In-Scope**:
  - Validating JSON schemas of outputs from `quiz-agent`, `study-material-agent`, and `current-affairs-agent`.
  - LaTeX validation for single equations (`$...$`) and block equations (`$$...$$`).
  - Markdown layout validations.
- **Out-of-Scope (Non-Responsibilities)**:
  - Checking factual, semantic, or pedagogical accuracy (delegated to `review-agent`).
  - Verifying coordinate uniqueness or concept duplication (delegated to `duplicate-checker-agent`).
  - Editing or repairing invalid files (it only reports validation failures).

## Dependencies
- **Upstream Agents**: `quiz-agent`, `study-material-agent`, `current-affairs-agent`.
- **Downstream Agents**: `review-agent` (takes passed content).
- **Libraries/Tools**: `jsonschema` (Python library), `pylatexenc` / `KaTeX parser wrapper` (for LaTeX linting).

## Key Examples
- **Input**: A JSON draft from the Quiz Agent containing algebraic equations.
- **Output**: A validation scorecard indicating pass/fail state, and a detailed list of syntax and schema errors.

---

## Future Improvements
- **Automated Quick-Fixes**: Integrate a basic rule-based parser that can automatically close dangling LaTeX delimiters or correct common JSON formatting errors.
- **Visual LaTeX Render Validation**: Implement automated screenshot testing for complex equations using a headless browser to ensure KaTeX renders them correctly.

## Related Agents
- [Review Agent](../review-agent/README.md)
- [Duplicate Checker Agent](../duplicate-checker-agent/README.md)
- [Quiz Agent](../quiz-agent/README.md)
