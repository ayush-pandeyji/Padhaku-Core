# Quiz Schema Domain

This directory defines the data schemas for quizzes, exams, and individual question units across the Padhaku Ecosystem.

---

## 1. Overview
The quiz folder provides the structure for assessment management. It handles both single-item structures (e.g., individual Multiple Choice Questions) and aggregated assessment packets (e.g., complete timed quizzes with scoring rules).

## 2. Folder Purpose
To isolate the data specifications of questions and assessments. By separating this domain, we enable AI generator agents to construct standardized questions while permitting backend servers to stitch them together into larger test runs without code modifications.

## 3. Design Philosophy
*   **Granular Question Units**: Individual questions are self-contained objects containing metadata, hints, answers, and detailed explanations.
*   **Composite Packets**: Quizzes do not copy questions; they reference question IDs in an ordered array, preserving single sources of truth.
*   **Flexible Grading**: Accommodates positive marks, negative penalties, and time limits within the root quiz model.

## 4. File Descriptions
*   [quiz.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/quiz.schema.md): Structure for complete quizzes, time limits, total marks, and attempt counters.
*   [mcq.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/quiz/mcq.schema.md): Schema for individual Multiple Choice Questions (including options, hints, and explanations).

## 5. Examples
For code-level examples of quiz payloads and MCQ objects, see the respective schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To add a new question type (e.g., `fill_in_the_blanks.schema.md`):
1.  Create the schema file under `schemas/quiz/fill-in-blanks.schema.md`.
2.  Add required fields like `blank_indices` and `correct_matches`.
3.  Update the allowed items array inside `quiz.schema.md` to include references to the new blank schema.

## 7. Best Practices
1.  **Explanation Clarity**: Require detailed step-by-step math explanations (LaTeX) for all MCQ objects generated.
2.  **Referential Integrity**: Quizzes must reference existing question UUIDs.
3.  **Strict Limits**: Enforce option counts between 2 and 6.
