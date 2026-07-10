# Assignment Schema Domain

This directory defines the data schemas for student coursework assignments and subsequent submission evaluation records in the Padhaku Ecosystem.

---

## 1. Overview
The assignment folder handles structures for teacher-created or AI-generated class assignments, deadlines, attachments, and the corresponding student submissions, feedback records, and grading rubrics.

## 2. Folder Purpose
To define structural standards for out-of-class study deliverables. Keeping assignments and submissions separate from quizzes enables support for rich-text files, late-submission policies, and multi-criterion evaluation rubrics.

## 3. Design Philosophy
*   **Decoupled Submissions**: Students' submissions are stored as independent entities referencing the parent assignment ID, preventing parent document bloat.
*   **Rubric Driven**: Grading is structured around modular, criteria-based rubrics rather than a single numerical score, supporting constructive feedback.
*   **Version History Support**: The assignment maintains a history log to track changes to instructions or rubrics after launch.

## 4. File Descriptions
*   [assignment.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/assignment.schema.md): Defines assignments, instructions, grading rubrics, files, and deadlines.
*   [submission.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/submission.schema.md): Models student uploads, grading criteria feedback, and late penalty calculations.

## 5. Examples
For code-level examples of assignment and submission entities, see the respective schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To integrate automated grading engines:
1.  Extend `submission.schema.md` with an `auto_grader_results` block.
2.  Define check states (code compiles, test cases run, semantic match score).
3.  Implement validation triggers in core grading services.

## 7. Best Practices
1.  **Rubric Sum Balance**: Ensure that the maximum marks sum across all rubric items equals the assignment's `max_marks`.
2.  **Date Validity**: Due dates must be future timestamps at the time of publication.
3.  **Strict File Mappings**: Limit attachment extensions to standardized education formats (e.g., PDF, ZIP, TXT).
