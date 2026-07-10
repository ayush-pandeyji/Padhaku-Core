# DPP (Daily Practice Problem) Schema Domain

This directory defines the data schemas for Daily Practice Problems (DPPs) across the Padhaku Ecosystem.

---

## 1. Overview
The dpp folder structures daily, bite-sized homework sets. It aggregates practice questions, dictates difficulty distributions, links solutions, and tracks student completion states.

## 2. Folder Purpose
To manage daily study tasks. Standardizing DPPs allows us to automatically generate daily study sets that balance difficulty (e.g. 2 easy, 2 medium, 1 hard question) to keep students engaged without overloading them.

## 3. Design Philosophy
*   **Difficulty Balancing**: DPPs enforce a structured distribution of easy, medium, and hard questions to match specific grade levels or study weeks.
*   **Gamified Rewards**: Successful completion of a daily sheet triggers bonus XP rewards and streak milestones.
*   **Lightweight References**: Similar to quizzes, DPPs reference question and solution IDs, avoiding duplicating text assets.

## 4. File Descriptions
*   [dpp.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/dpp/dpp.schema.md): Schema for Daily Practice Problem sheets, questions, answers, solutions, and gamified XP.

## 5. Examples
For code-level examples of DPP payloads, see [dpp.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/dpp/dpp.schema.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce adaptive, student-specific DPPs:
1.  Extend the schema with a `target_student_id` field.
2.  Pass student-specific struggle topics to the AI generator.
3.  Generate personalized DPP sheets that focus on weak areas.

## 7. Best Practices
1.  **Strict Size Limits**: Restrict DPP question counts to between 3 and 10 items (defaulting to 5 for daily routines).
2.  **No Duplicate Questions**: Ensure that question IDs in a DPP do not overlap with those in the student's recent quizzes to prevent repeats.
3.  **Balanced Distribution**: Enforce strict validation on difficulty splits before publishing sheets.
