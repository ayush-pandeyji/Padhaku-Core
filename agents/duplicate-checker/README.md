# Duplicate Checker Agent

The **Duplicate Checker** ensures newly generated content is unique.

---

## 1. Responsibilities
- Generate vector embeddings for text, questions, and notes.
- Query database vector indexes for similar items.
- Run fuzzy-text matches to flag minor variations.
- Block duplicate content from entering database tables.

---

## 2. Data Contract
- **Inputs**: Generated content block, Similarity thresholds.
- **Outputs**: Duplicate scorecard (Similarity percentages + matches).
