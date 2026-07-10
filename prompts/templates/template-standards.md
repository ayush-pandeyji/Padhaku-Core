# Prompt Template Standards Specification

This document details the standard inputs, dynamic variables, formatting constraints, and validation gates required for all prompt templates in the Padhaku Ecosystem.

---

## 1. Overview
The Template Standards establish the rules that every category template must follow. It prevents prompt drift and ensures that AI models output consistent, high-yield educational data.

## 2. Purpose
To standardize content templates for: Quiz, Assignment, Study Material, Notes, DPP, Current Affairs, Magazine, Social Media, and Notifications.

## 3. Scope
Governs all files under `prompts/templates/` and generation pipelines.

---

## 4. Category-Specific Specifications

### 4.1 Quiz Template
*   **Purpose**: Generate single-question MCQs or complete quiz runs.
*   **Inputs**: Syllabus topics, textbooks references, and target student performance ratings.
*   **Variables**: `{{subject}}`, `{{chapter}}`, `{{topic}}`, `{{difficulty}}`, `{{count}}`, `{{language}}`.
*   **Outputs**: Pure JSON matching the MCQ schema contract.
*   **Constraints**: Exactly 4 options; single correct index; step-by-step math explanation; 2 progressive hints.
*   **Validation**: Verify that the correct option index falls within bounds [0-3] and that LaTeX syntax is balanced.

### 4.2 Assignment Template
*   **Purpose**: Create complex coursework tasks with criteria-based grading rubrics.
*   **Inputs**: Chapter topics and target maximum marks boundaries.
*   **Variables**: `{{subject}}`, `{{chapter}}`, `{{topic}}`, `{{max_marks}}`, `{{language}}`.
*   **Outputs**: Coursework description and rubric arrays.
*   **Constraints**: Minimum 3 distinct rubric items; rubric scores must sum to `{{max_marks}}`.
*   **Validation**: Tally rubric maximum score values to verify alignment.

### 4.3 Study Material / Notes Template
*   **Purpose**: Generate comprehensive chapter-level learning modules.
*   **Inputs**: Syllabus guidelines, key university regulations, and academic levels.
*   **Variables**: `{{subject}}`, `{{chapter}}`, `{{difficulty}}`, `{{language}}`, `{{platform}}`.
*   **Outputs**: Concept arrays, summaries, formula tables, and solved examples.
*   **Constraints**: Concept bodies must remain under 1000 words each; math formulas must be isolated.
*   **Validation**: Run character limits audits and LaTeX validations.

### 4.4 DPP Template
*   **Purpose**: Generate daily practice sheets with structured difficulty splits.
*   **Inputs**: Target date, chapter topics, and previous student failure logs.
*   **Variables**: `{{subject}}`, `{{chapter}}`, `{{target_date}}`, `{{language}}`.
*   **Outputs**: Referenced question list, solutions, and estimated durations.
*   **Constraints**: Enforce 1 easy, 3 medium, 1 hard question split.
*   **Validation**: Verify that the number of linked questions matches the difficulty distribution sum.

### 4.5 Current Affairs News Template
*   **Purpose**: Ingest news and extract exam-relevant summaries.
*   **Inputs**: Raw news scraper text outputs and origin publishers.
*   **Variables**: `{{category}}`, `{{importance_rating}}`, `{{language}}`.
*   **Outputs**: Headline, bullets, and syllabus mapping objects.
*   **Constraints**: Exactly 3 to 7 bullets; map to at least 1 syllabus section.
*   **Validation**: Exclude HTML tags and verify that the original publisher link is formatted as a valid URL.

### 4.6 Magazine Template
*   **Purpose**: Aggregate daily news into monthly current affairs journals.
*   **Inputs**: Monthly article collections and editor commentaries.
*   **Variables**: `{{issue_month}}`, `{{language}}`.
*   **Outputs**: Category-grouped sections referencing article IDs.
*   **Constraints**: Restrict sections to standard current affairs categories (Polity, Economy, Science, etc.).
*   **Validation**: Ensure that all referenced article IDs exist in the news database collection.

### 4.7 Social Media Template
*   **Purpose**: Create student engagement and study campaign social posts.
*   **Inputs**: Target student study stats, exam alerts, or motivation triggers.
*   **Variables**: `{{platform}}`, `{{topic}}`, `{{language}}`.
*   **Outputs**: Text post, copy, hash-tags, and action triggers.
*   **Constraints**: Character limit under 280 characters; at least 3 relevant hashtags.
*   **Validation**: Audit character lengths and verify that links contain standard UTM tracking params.

### 4.8 Notification Template
*   **Purpose**: Generate transactional notifications, streak alerts, and deep links.
*   **Inputs**: Event logs, student milestones, or system alerts.
*   **Variables**: `{{recipient_name}}`, `{{category}}`, `{{deep_link}}`.
*   **Outputs**: Title and message bodies.
*   **Constraints**: Title under 80 characters; message under 500 characters.
*   **Validation**: Enforce deep link route regex verification rules.

---

## 5. Examples

### Standard Template Metadata Block Specification
```json
{
  "template_type": "QUIZ",
  "inputs": {
    "source_material": "Hayt & Kemmerly, Circuit Analysis, Ch. 12"
  },
  "injected_variables": {
    "subject": "Electrical Engineering",
    "chapter": "AC Circuits",
    "topic": "Resonance",
    "difficulty": "MEDIUM",
    "count": 1,
    "language": "en"
  },
  "constraints": {
    "options_count": 4,
    "has_explanation": true
  },
  "target_schema": "schemas/quiz/mcq.schema.json"
}
```

---

## 6. Design Considerations & Best Practices

### Design Considerations
*   **Target Schema Binding**: Every template metadata block must reference its corresponding JSON validation schema, ensuring pipeline dispatchers can validate outputs automatically.
*   **Bilingual Templates**: Support language codes to load translated prompt assets for bilingual platforms (e.g. Juniors Hindi templates).

### Common Mistakes
*   *Hardcoded Prompts*: Storing actual prompt text inside this file. This file must only describe the metadata rules for templates.

---

## 7. Future Enhancements
*   **Multimodal Input Templates**: Guidelines for prompts accepting diagrams, charts, or math formulas as inputs.
*   **Socratic Dialogue Templates**: Prompt structures that generate conversational, multi-step tutoring responses for the AI Tutor.
