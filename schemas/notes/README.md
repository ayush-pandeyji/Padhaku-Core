# Notes Schema Domain

This directory defines the data schemas for study guides, concepts, mathematical formulas, and condensed revision cards in the Padhaku Ecosystem.

---

## 1. Overview
The notes folder structures conceptual information. It governs the design of dense, chapter-wide lecture notes as well as short revision sheets used for quick exam prep.

## 2. Folder Purpose
To standardize content delivery. Setting up structured schemas for learning materials ensures that AI agents (e.g. Gemini notes generators) provide high-quality mathematical equations, reading time estimates, and references in a consistent format for frontend rendering.

## 3. Design Philosophy
*   **Hierarchical Concepts**: Notes are split into modular concept nodes, each containing summaries, formulas, and examples, rather than monolithic blobs of text.
*   **Formula Centralization**: Mathematical equations must be stored under dedicated formula lists to enable isolated indexing for formula search engines.
*   **Dual Reading Paths**: Full-length study materials are paired with condensed revision summaries to support both deep learning and quick, late-night reviews.

## 4. File Descriptions
*   [notes.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/notes.schema.md): Complete study guides, including learning objectives, concept breakouts, formulas, and examples.
*   [revision.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notes/revision.schema.md): Condensed revision sheets, quick-read summaries, and related content recommendations.

## 5. Examples
For code-level examples of study guides and revision sheets, refer to the schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce interactive elements (e.g., student annotation/highlight structures):
1.  Define a new schema `schemas/notes/annotation.schema.md`.
2.  Add properties like `student_id`, `highlight_range`, and `memo_text`.
3.  Deploy. Students can now attach personal highlights to any notes concept node.

## 7. Best Practices
1.  **Objective Alignment**: Ensure that every concept block maps directly to one or more items in the `learning_objectives` array.
2.  **LaTeX Verification**: Enforce strict LaTeX escaping rules on formula arrays.
3.  **Readability Control**: Check that the `reading_time_minutes` estimates align with average word counts.
