# Entity Specification: `prompt_templates`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-AI-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `prompt_templates` entity maintains versioned system prompt definitions, variable injection schemes, and model hyperparameters used by AI agents across Padhaku-Core.

---

## Purpose

To centralize, version, and manage system prompts used for AI content generation, grading, and tutoring.

---

## Business Responsibilities

- Store template slug, version, system prompt text, model parameters (temperature, top_p), and active flag.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique template ID |
| `name` | `TEXT` | No | None | 2 to 100 characters | Human template title |
| `slug` | `TEXT` | No | None | Lowercase `snake_case`, max 100 chars | Unique machine key (e.g. `quiz_question_generator`) |
| `version` | `INTEGER` | No | `1` | Positive integer | Template version number |
| `system_prompt` | `TEXT` | No | None | Prompt instruction string | Main system prompt template |
| `target_model` | `TEXT` | No | `'gemini-1.5-pro'`| Target model string | Preferred default LLM model |
| `temperature` | `REAL` | No | `0.7` | Float (0.00..1.00) | Generation temperature |
| `is_active` | `INTEGER` | No | `1` | Enum: `0`, `1` | Active version flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_prompt_slug_version`: `(slug, version)`

### Indexes
- `idx_prompt_slug_active`: `(slug, is_active)`

---

## Example Record

```json
{
  "id": "ptemp-100-4372-a567-0e02b2c3d090",
  "name": "Quiz Question Generator Prompt",
  "slug": "quiz_question_generator",
  "version": 2,
  "system_prompt": "You are an expert computer science professor. Generate high quality MCQ questions for...",
  "target_model": "gemini-1.5-pro",
  "temperature": 0.5,
  "is_active": 1,
  "created_at": "2026-06-01T00:00:00Z"
}
```
