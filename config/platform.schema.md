# Platform Configuration Schema Specification

This document details the configuration contract that every product-specific YAML file (under `config/platforms/`) must satisfy.

---

## 1. Schema Definition & Field Documentation

Every platform configuration file defines the behavior of a specific product (e.g., Portal, Juniors, AI Tutor). Below is the comprehensive documentation of every root and nested field.

### 1.1 Root Fields

| Field | Type | Required | Description | Architectural Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `id` | String | **Yes** | A unique, lowercase kebab-case identifier matching the filename. | Used as a key in database lookups, logs, telemetry, and directory matching. |
| `name` | String | **Yes** | Human-readable platform name. | Displayed in admin dashboards, reports, and communication emails. |
| `audience` | Object | **Yes** | Metadata block describing the target demographics. | Shapes the generation prompt contexts and UX configurations. |
| `education_levels` | Array | No | The academic levels supported (B.Tech, M.Tech, etc.). | Matches curriculum indexing; used by university-based systems. |
| `curriculum` | Object | No | School curriculum details (boards, syllabus year). | Governs content verification against government boards (K-12). |
| `supported_universities` | Array | No | Mapped universities (for higher-ed portals). | Defines academic boundaries for content categorization. |
| `supported_languages` | Array | **Yes** | List of languages enabled for learning. | Restricts content generation translation pipelines. |
| `content_types` | Array | **Yes** | Collection of study formats supported by the platform. | Registers schema models and word limit validators. |
| `review_workflow` | Object | **Yes** | The pipeline content travels through before publishing. | Sets quality standards and approvals for content items. |
| `notification_strategy` | Object | **Yes** | Defines notifications sent during lifecycle events. | Automates communication for review updates and streak updates. |
| `ai_capabilities` | Object | **Yes** | Parameters for generation model control. | Configures agents, models, tone, and strictness thresholds. |
| `future_expansion` | Object | **Yes** | Config flags and feature toggles. | Controls incremental feature launches without redeploying APIs. |

---

### 1.2 Detail Specifications (Nested Blocks)

#### `audience` Object
*   `level` (String, **Req**): General category (e.g., `Higher Education`, `K-12`).
*   `age_range` (String, **Req**): Expected age bracket (e.g., `11-18`).
*   `demographic` (String, **Req**): A description of the student base for prompt context.

#### `supported_languages` Array Item
*   `code` (String, **Req**): ISO-639-1 language code (e.g., `en`, `hi`).
*   `name` (String, **Req**): Human-readable name of the language.
*   `role` (String, **Req**): The role in learning (e.g., `primary`, `bilingual-instruction`, `conversational-tutor-only`).

#### `content_types` Array Item
*   `type` (String, **Req**): Unique content format name (e.g., `lecture_notes`, `gamified_quiz`).
*   `schema_ref` (String, **Req**): File path pointing to the JSON validation schema.
*   `requires_math_renderer` (Boolean, **Req**): Mapped to flag KaTeX rendering on client interfaces.
*   `min_word_count` (Integer, **Req**): Hard minimum size allowed by the quality validator.
*   `has_hints` (Boolean, Opt): Indicates if the AI should generate multi-step hints for questions.

#### `review_workflow` Object
*   `enabled` (Boolean, **Req**): Toggles manual peer/expert verification.
*   `stages` (Array, **Req**): Ordered list of workflow states:
    *   `name` (String, **Req**): Stage name (e.g., `draft`, `ai_validation`, `expert_review`, `published`).
    *   `description` (String, **Req**): Administrative detail explaining the state.
    *   `auto_advance` (Boolean, **Req**): If `true`, the platform attempts automatic transition (e.g., if AI validation passes).
    *   `validator_service` (String, Opt): Path to validation script executed for auto-advancing.
    *   `required_approvals` (Integer, Opt): Number of human reviews required to promote state.

#### `notification_strategy` Object
*   `channels` (Object, **Req**): Outbound message configurations:
    *   `telegram` (Object, Opt): Configures Telegram alerts. Requires `bot_token_env` and `channel_id`.
    *   `email` (Object, Opt): Configures Email alerts. Requires `sender` and `recipient_group`.
    *   `slack` (Object, Opt): Configures Slack Webhooks. Requires `webhook_env`.
    *   `whatsapp` (Object, Opt): Configures WhatsApp alerts. Requires `api_env` and `recipient_group`.
*   `events` (Object, **Req**): Mappings from runtime triggers (e.g., `on_generation_failure`, `on_content_published`) to channels.

#### `ai_capabilities` Object
*   `default_engine` (String, **Req**): AI Orchestration engine framework (e.g., `hermes-agent`).
*   `model_mappings` (Object, **Req**): Models mapped to specific tasks. Mapped to Gemini models (`gemini-1.5-pro`, `gemini-1.5-flash`).
*   `tone_style` (String, **Req**): System prompt instruction defining style (e.g., `encouraging-friendly`, `academic-authoritative`).
*   `latex_rendering` (Boolean, **Req**): Forces equations to be structured in LaTeX tags (`$$...$$` or `$...$`).
*   `readability_index` (Object, Opt): Configures difficulty checking:
    *   `enabled` (Boolean, **Req**): Toggles readability checks.
    *   `metric` (String, **Req**): Readability scale used (e.g., `Flesch-Kincaid`).
    *   `grade_limit_caps` (Object, **Req**): Class-level target ranges.
*   `content_moderation` (Object, Opt): Child-safety and prompt injection filters.
*   `concept_deduplication` (Object, **Req**): Prevents generation of redundant notes/questions:
    *   `enabled` (Boolean, **Req**): Toggles deduplication.
    *   `similarity_threshold` (Float, **Req**): Cosine similarity limit (0.0 to 1.0) on vector matching.

---

## 2. Scalability Validation: Competitive Exam Platform Example

To demonstrate the schema's flexibility, here is a complete, production-grade configuration for a future **Competitive Exams Platform** (`config/platforms/competitive.yaml`). It shows how the schema accommodates specialized concepts like competitive syllabi, highly strict AI checks, and instant review flows.

```yaml
###############################################################################
# Padhaku Ecosystem Platform Configuration
# Platform: Competitive Exam Preparation
# Mapped to: JEE, NEET, GATE National Examinations
###############################################################################

id: "padhaku-competitive"
name: "Competitive Exams Portal"

audience:
  level: "Competitive Test Preparation"
  age_range: "16-25"
  demographic: "Aspirants preparing for engineering, medical, and graduate exams"

education_levels:
  - "Post-Secondary Competitive Exams"
  - "Post-Graduate Admissions Exams"

curriculum:
  boards:
    - id: "nta"
      name: "National Testing Agency"
      country: "India"
      syllabus_year: "2026"
    - id: "iit-gate-board"
      name: "Graduate Aptitude Test in Engineering"
      country: "India"
      syllabus_year: "2026"

supported_languages:
  - code: "en"
    name: "English"
    role: "primary"
  - code: "hi"
    name: "Hindi"
    role: "bilingual-support"

content_types:
  - type: "time_bound_mock_question"
    schema_ref: "schemas/mock-question.schema.json"
    requires_math_renderer: true
    min_word_count: 50
    has_hints: true
  - type: "solution_walkthrough"
    schema_ref: "schemas/solution-walkthrough.schema.json"
    requires_math_renderer: true
    min_word_count: 300
    has_hints: true

review_workflow:
  enabled: true
  stages:
    - name: "draft"
      description: "AI generation of mock questions following actual exam patterns"
      auto_advance: false
    - name: "ai_validation"
      description: "Automatic syllabus matching and vector-similarity check"
      auto_advance: true
      validator_service: "validators/competitive-syllabus-match.js"
    - name: "academic_expert_review"
      description: "Manual proofing by subject experts (IIT-JEE/NEET Educators)"
      auto_advance: false
      required_approvals: 2 # Double-blind expert review required for high-stakes exam content
    - name: "published"
      description: "Released to live exam simulators"
      auto_advance: false

notification_strategy:
  channels:
    telegram:
      enabled: true
      bot_token_env: "PADHAKU_TELEGRAM_COMPETITIVE_BOT_TOKEN"
      channel_id: "@padhaku_competitive_ops"
    email:
      enabled: true
      sender: "exams-reviewer@padhaku.com"
      recipient_group: "competitive-faculty"
  events:
    on_generation_failure: ["telegram"]
    on_review_requested: ["email"]
    on_content_published: ["telegram"]

ai_capabilities:
  default_engine: "hermes-agent"
  model_mappings:
    creative_writing: "gemini-1.5-pro"
    factual_qa: "gemini-1.5-pro" # High reasoning requirements require Pro models
    numerical_check: "gemini-1.5-pro"
  tone_style: "academic-precise" # Direct, factual, and strictly aligned to official test rubrics
  latex_rendering: true
  syllabus_strictness: "extreme" # Reject generated content if syllabus mapping alignment < 98%
  concept_deduplication:
    enabled: true
    similarity_threshold: 0.70 # Relaxed to allow multiple variations of similar mathematical templates

future_expansion:
  ai_doubt_solving_bot:
    enabled: true
    response_mode: "step-by-step-socratic"
  simulated_test_series:
    enabled: true
    max_duration_minutes: 180
```
