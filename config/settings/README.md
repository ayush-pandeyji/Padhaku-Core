# Settings Configuration Directory

This directory houses the global operational configurations for the Padhaku Ecosystem's core background engines (AI and review workflows).

---

## 1. Overview
The settings configurations control the backend engines that process content. Unlike platforms (which describe product identities) and environments (which map hardware states), the settings define the operational parameters of the AI generation pipeline and administrative publication gates.

## 2. Folder Purpose
To centralize and configure core services. Decoupling these from code ensures:
*   **Engine Decoupling**: AI model versions, timeouts, retry counts, and fallback configurations can be updated dynamically.
*   **Workflow Safety**: Review states, publishing criteria, and approval thresholds can be adapted as compliance rules change.
*   **Operation Control**: Unified rules for logging prompt telemetry, auditing, and cost tracking.

## 3. Design Philosophy
*   **Modularity**: Operational settings are split by engine type (AI vs. Review Workflow) to prevent cross-contamination of settings.
*   **Configuration Driven**: All backend engine actions (e.g., retrying a failed Gemini request, moving content to 'peer_review') are governed by these values.
*   **High Resilience**: Enforce strict validation and safety retry structures to prevent API downtime or corrupted AI content.

## 4. File Descriptions
*   [ai-settings.yaml](file:///a:/GitHub/Padhaku-Core/config/settings/ai-settings.yaml): Settings for AI orchestration. Configures Gemini API keys, provider priorities, retry strategies, and validation filters.
*   [review-settings.yaml](file:///a:/GitHub/Padhaku-Core/config/settings/review-settings.yaml): Settings for editorial content. Configures validation lifecycles, editor roles, SLA timers, and release hooks.

## 5. Examples
Operational configurations define specific parameters for automated systems:
```yaml
ai_orchestration:
  retry_strategy:
    max_retries: 5
    backoff_factor: 2.0
```

## 6. Future Growth
To add a new core engine setting (e.g., search engine indexing parameters):
1.  Create `config/settings/search-settings.yaml`.
2.  Define default fields (e.g., `elasticsearch_host`, `indexing_interval_seconds`).
3.  Add corresponding loader calls in the orchestration service layer.

## 7. Best Practices
1.  **Fail-Safe Defaults**: Always supply system fallbacks (e.g., standard model names) in the code in case a setting file is corrupted.
2.  **Telemetry Safety**: Ensure logging settings redact sensitive student information (PII) before storing records.
3.  **Strict Transitions**: Always validate that every state defined in review workflows exists in the database state-machine models.
