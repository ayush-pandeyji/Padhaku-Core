# Entity Specification: `ai_generations`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-AI-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `ai_generations` entity logs LLM prompt requests, model parameters, token usage, execution latency, and generated outputs produced by Gemini and Hermes AI agent pipelines.

---

## Purpose

To track AI generation telemetry, cost accounting (token usage), model performance, and prompt auditability.

---

## Business Responsibilities

- Store prompt text, model name, temperature, input/output token counts, and generated output payload.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique generation log ID |
| `job_id` | `TEXT` | Yes | `NULL` | FK to `ai_jobs.id` | Optional associated AI job |
| `model_name` | `TEXT` | No | None | Model string (e.g. `gemini-1.5-pro`) | LLM model identifier |
| `prompt_template_id`| `TEXT` | Yes | `NULL` | FK to `prompt_templates.id` | Source prompt template |
| `prompt_text` | `TEXT` | No | None | Text payload | Full input prompt string |
| `output_text` | `TEXT` | Yes | `NULL` | Text payload | Raw LLM output completion |
| `input_tokens` | `INTEGER` | No | `0` | Non-negative integer | Prompt token count |
| `output_tokens` | `INTEGER` | No | `0` | Non-negative integer | Completion token count |
| `latency_ms` | `INTEGER` | No | `0` | Positive integer | Model response latency in ms |
| `status` | `TEXT` | No | `'success'` | Enum: `'success'`, `'error'`, `'rate_limited'` | API invocation status |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Invocation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_ai_gen_job`: `job_id` -> `ai_jobs(id)` (`ON DELETE SET NULL`)

### Indexes
- `idx_ai_gen_model_date`: `(model_name, created_at)`
- `idx_ai_gen_job`: `(job_id)`

---

## Example Record

```json
{
  "id": "aigen-6001-4372-a567-0e02b2c3d061",
  "job_id": "018f4a2b-7c10-7000-8000-000000000060",
  "model_name": "gemini-1.5-pro",
  "prompt_template_id": "ptemp-100-4372-a567-0e02b2c3d090",
  "prompt_text": "Generate 3 MCQ questions on B+ Tree Indexing...",
  "output_text": "```json\n[{\"question\": \"What is...\"}]\n```",
  "input_tokens": 420,
  "output_tokens": 680,
  "latency_ms": 1420,
  "status": "success",
  "created_at": "2026-07-23T14:30:02Z"
}
```
