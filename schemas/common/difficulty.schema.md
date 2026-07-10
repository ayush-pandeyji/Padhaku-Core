# Difficulty Schema Specification

This schema defines the cognitive complexity levels, scoring weights, and adaptive profiling parameters applied to questions, quizzes, notes, and study paths.

---

## 1. Overview
The Difficulty schema categorizes content based on target cognitive demand. It supports static assignments (e.g., Easy, Medium, Hard, Expert) and dynamic adaptive parameters (e.g., Item Response Theory metrics).

## 2. Purpose
To calibrate grading systems, support recommendation algorithms, and structure adaptive study tracks for students.

## 3. Scope
Linked directly to quiz questions, DPPs, worksheets, notes, and user student records.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `level` | String | Enum: `EASY`, `MEDIUM`, `HARD`, `EXPERT`, `ADAPTIVE` | **Yes** | General difficulty category. |
| `score_multiplier`| Float | Range: `1.0` to `5.0` | **Yes** | Grade score multiplier for correct answers. |
| `irt_difficulty` | Float | Range: `-4.0` to `4.0` | No | Item Response Theory (IRT) parameter $\beta$ (required if level is `ADAPTIVE`). |
| `bloom_level` | String | Enum: `REMEMBER`, `UNDERSTAND`, `APPLY`, `ANALYZE`, `EVALUATE`, `CREATE` | **Yes** | Cognitive dimension alignment based on Bloom's Taxonomy. |

---

## 5. Scoring Metrics

| Level | Weight | Cognitive Goal | Target Audience (Syllabus) |
| :--- | :--- | :--- | :--- |
| `EASY` | 1.0 | Recall basic terms and direct formulas. | High-school / Lower undergraduate |
| `MEDIUM` | 1.5 | Direct calculations or concept associations. | Standard exam questions |
| `HARD` | 2.0 | Multi-concept integration or mathematical proofing. | JEE / Advanced university tests |
| `EXPERT` | 3.0 | Research-oriented problem solving. | Competitive / Post-graduate level |
| `ADAPTIVE` | Dynamic | Dynamic scaling based on student failure rate. | AI Tutor assessment systems |

---

## 6. Usage Rules
1.  **Defaults**: Content defaults to `MEDIUM` if undefined.
2.  **Adaptive Calibration**: Items designated as `ADAPTIVE` must be re-calibrated nightly by the analytics pipeline using student failure logs. The `irt_difficulty` represents the probability of correct answers by average-ability students.

---

## 7. Examples

### Static Hard Example
```json
{
  "level": "HARD",
  "score_multiplier": 2.0,
  "bloom_level": "ANALYZE"
}
```

### Adaptive Example
```json
{
  "level": "ADAPTIVE",
  "score_multiplier": 2.5,
  "irt_difficulty": 1.25,
  "bloom_level": "EVALUATE"
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Bloom's Taxonomy Integration**: Including `bloom_level` allows AI Agents to write questions that target specific cognitive depths (e.g., writing a question that tests "applying" a formula rather than just "remembering" it).
*   **IRT Scale**: Storing the float `-4.0` to `4.0` aligns the system with psychometric software standards.

### Common Mistakes
*   *Static hardcoding in code*: Computing grade scores using hardcoded conditionals rather than multiplying raw marks by the schema's `score_multiplier`.
*   *Ignoring IRT limits*: Setting bounds outside the standard normal distribution of student ability (-4 to +4).

---

## 9. Future Enhancements
*   **Cohort-Specific Difficulty**: Supporting cohort-based overrides (e.g., a question marked `MEDIUM` for IIT engineering might be `HARD` for state board students).
*   **Machine Learning Recalibration Hooks**: Hooking the `irt_difficulty` values directly into the training loops of custom recommendation systems.
