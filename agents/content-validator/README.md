# Content Validator Agent

The **Content Validator** ensures AI-generated outputs comply with schema rules, format styles, and safety standards.

---

## 1. Responsibilities
- Run JSON Schema verification on all agent output.
- Check spelling and grammar structures.
- Flag toxic, biased, or non-educational content.
- Ensure math/science formulas use standard LaTeX formats.

---

## 2. Data Contract
- **Inputs**: Candidate output, Validation rules.
- **Outputs**: Validation scorecard (Pass/Fail status + errors list).
