# Quiz Generation Agent

The **Quiz Agent** generates student quiz questions across subjects, difficulty levels, and syllabus targets.

---

## 1. Responsibilities
- Generate curriculum-aligned quiz questions.
- Support multiple question formats (MCQ, true/false, fill-in-the-blank, matching).
- Calibrate question difficulties (easy, medium, hard).
- Support scientific notation and LaTeX formulas.
- Output clean data formats matching `schemas/`.

---

## 2. Data Contract
- **Inputs**: Subject, Topic, Target Grade, Difficulty, Count, Type.
- **Outputs**: Quiz payload matching `Question Schema`.

---

## 3. Pipeline Flow
```
Receive Request ──> Load Prompts ──> Query LLM ──> Check JSON Schema ──> Deduplicate
```

---

## 4. Future Enhancements
- Visual question generator (image processing).
- Diagnostic question path creation.
