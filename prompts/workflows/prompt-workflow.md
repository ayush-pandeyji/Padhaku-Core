# Prompt Execution Workflow Specification

This document defines the sequential pipeline, validation gates, and delivery stages tracing prompt execution in the Padhaku Ecosystem.

---

## 1. Overview
The Prompt Execution Workflow structures the lifecycle of AI content generation. It coordinates requirements, context gathering, templates, and safety validation checks.

## 2. Purpose
To ensure that all generated questions, notes, and study sheets travel through a standard quality control pipeline before being published to students.

## 3. Scope
Governs all content generation pipelines running in Padhaku-Core.

---

## 2. Prompt Execution Lifecycle Flow

```
[Requirement] ──> [Context Build] ──> [Prompt Select] ──> [Variable Inject]
                                                                │
[Publishing]  <── [Review Queue]  <──  [Validation]   <── [AI Inference]
```

### Step 1: Requirement Initiation
*   **Trigger**: A teacher requests new study notes or the scheduler triggers daily DPP generation.
*   **Data Captured**: Target platform (`portal`/`juniors`), subject, chapter, topic, and difficulty bounds.

### Step 2: Context Building & Grounding
*   **Action**: The system queries RAG databases (Pinecone/Milvus) for relevant textbook segments, past exam questions, and syllabus constraints.
*   **Purpose**: Grounding the model in verified facts to prevent hallucinations.

### Step 3: Prompt Selection
*   **Action**: The system loads the matching template (e.g. `generate-notes-prompt.yaml`) from the version-controlled prompt registry.
*   **Rule**: The version loaded must match the API configuration version pin.

### Step 4: Variable Injection & Sanitization
*   **Action**: Dynamic variables (e.g. `{{topic}}`, `{{difficulty}}`) are sanitized to remove injection threats and injected into the template double curly brackets.
*   **Safety Gate**: If variables fail validation rules, execution is aborted.

### Step 5: AI Generation (Inference)
*   **Action**: The compiled prompt payload is transmitted to the LLM endpoint (Gemini) using settings defined in `ai-settings.yaml` (temperature, retry controls).

### Step 6: Validation & Error Feedback Loop
*   **Action**: The generated response is parsed as a JSON object and validated against schema structures, LaTeX balancing, and plagiarism limits.
*   **Fallback**: If checks fail, trigger automatic feedback loops (up to 3 retries). If failures persist, route the item to the review queue with a `REJECTED` status.

### Step 7: Admin Review Queue
*   **Action**: Approved generations are routed to the human-in-the-loop review queue. Peer reviewers and faculty sign off on educational accuracy.

### Step 8: Publishing & CDN Sync
*   **Action**: Content status changes to `PUBLISHED`. The assets are saved to primary databases, search indexes (Meilisearch) are updated, CDNs (Cloudflare) are invalidated, and user notifications are triggered.

---

## 3. Examples

### Pipeline Step Configuration Specification (JSON format)
```json
{
  "pipeline_id": "daily-dpp-generator",
  "steps": [
    {
      "step_number": 1,
      "name": "grounding_search",
      "service": "content-pipeline/grounding-engine.js"
    },
    {
      "step_number": 2,
      "name": "variable_validation",
      "rules_ref": "prompts/validation/validation-rules.md"
    },
    {
      "step_number": 3,
      "name": "post_generation_schema_check",
      "schema_ref": "schemas/dpp/dpp.schema.json"
    }
  ]
}
```

---

## 4. Design Considerations & Best Practices

### Design Considerations
*   **Graceful Retries**: Retries must append the error trace to the system instructions, allowing the model to correct its mistakes.
*   **Asynchronous Publishing**: Database writes and CDN invalidations should run asynchronously using message queues to prevent timeouts on reviewer dashboards.

### Common Mistakes
*   *Bypassing Validation*: Allowing admin approval tools to write content straight to `PUBLISHED` without running the validation gate, causing parser failures on mobile clients due to bad LaTeX formats.

---

## 5. Future Enhancements
*   **Dynamic Staging Flags**: Automated pipelines that publish content to a sandboxed "student beta cohort" to collect telemetry before full rollouts.
*   **Self-Healing Prompt Pipelines**: Schedulers that audit prompts with high failure rates and automatically tweak instructions to improve performance.
