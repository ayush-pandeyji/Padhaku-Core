# Padhaku Core Configuration Architecture

Welcome to the centralized configuration gateway for the **Padhaku Ecosystem**. This directory houses all architectural configurations, environment parameters, brand design systems, and AI models utilized across all current and future platforms.

---

## 1. Overview
The Padhaku Configuration Layer serves as the single source of truth for runtime behaviors, content generation workflows, and branding across all educational products. By keeping configurations decoupled from application binaries, the ecosystem can support rapid launches of new portals (e.g., Competitive Exams, Coding Platform) without modifying core code.

## 2. Folder Purpose
This directory is structured into isolated domains, each responsible for a distinct dimension of the ecosystem's behavior:
*   `platforms/`: Domain-specific settings (supported universities, curriculum standards, reviews, languages) for specific products.
*   `environments/`: Configuration mappings and non-sensitive parameters for deployment environments.
*   `branding/`: Design tokens, typography styles, iconography rules, and accessibility constraints.
*   `settings/`: Operational defaults including AI provider priorities, temperature thresholds, and human-in-the-loop content lifecycles.

## 3. Design Philosophy
*   **Documentation First**: Every configuration schema is meticulously documented to enable self-service platform onboarding.
*   **Configuration Driven Architecture**: Business logic changes (such as scaling model retries or adding a university) must be executed by tweaking configuration files, never by writing code.
*   **Security by Design**: Strictly zero secrets in this repository. All sensitive credentials are mapped via environment variable interpolation.
*   **Hierarchical Override**: Settings follow a strict deterministic resolution sequence:
    $$\text{Global Defaults} \longrightarrow \text{Platform Yaml} \longrightarrow \text{Environment Config} \longrightarrow \text{Runtime Environment Variables}$$

## 4. File Descriptions
Here is the layout of the configuration directory:
*   [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md): The contract specifying fields required in platform configurations.
*   [platforms/](file:///a:/GitHub/Padhaku-Core/config/platforms/):
    *   [portal.yaml](file:///a:/GitHub/Padhaku-Core/config/platforms/portal.yaml): Configuration for the Engineering Education Portal.
    *   [juniors.yaml](file:///a:/GitHub/Padhaku-Core/config/platforms/juniors.yaml): Configuration for the School Education Portal.
*   [environments/](file:///a:/GitHub/Padhaku-Core/config/environments/):
    *   [development.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/development.yaml): Local environment defaults.
    *   [staging.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/staging.yaml): Testing and QA settings.
    *   [production.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/production.yaml): Live production tuning parameters.
*   [branding/](file:///a:/GitHub/Padhaku-Core/config/branding/):
    *   [branding.yaml](file:///a:/GitHub/Padhaku-Core/config/branding/branding.yaml): Style and UI design tokens.
*   [settings/](file:///a:/GitHub/Padhaku-Core/config/settings/):
    *   [ai-settings.yaml](file:///a:/GitHub/Padhaku-Core/config/settings/ai-settings.yaml): Gemini and provider orchestration settings.
    *   [review-settings.yaml](file:///a:/GitHub/Padhaku-Core/config/settings/review-settings.yaml): Content validation and publishing workflow states.

## 5. Examples
When the AI Tutor agent starts up on the Padhaku Portal under a staging environment, it merges configurations using this conceptual logic:
```json
{
  "platform": "padhaku-portal",
  "environment": "staging",
  "ai_provider": "gemini-1.5-pro",
  "branding": {
    "primary_color": "#4F46E5",
    "theme": "glassmorphism-dark"
  },
  "workflows": {
    "stages": ["draft", "ai_validated", "peer_review", "published"]
  }
}
```

## 6. Future Growth
To onboard a new product (e.g., "Competitive Exams"):
1.  Read the contract in [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md).
2.  Create a file named `config/platforms/competitive.yaml`.
3.  Add the new platform branding variables in `config/branding/branding.yaml` under a new key.
4.  Configure the review lifecycle and launch the platform without redeploying backend APIs.

## 7. Best Practices
1.  **Strict YAML Validation**: Run the schema validator script before making pull requests.
2.  **No Credentials**: Avoid committing raw strings containing passwords, access keys, or client secrets. Use environment variables (e.g., `${DATABASE_PASSWORD}`) to reference them.
3.  **Naming Convention**: Use lowercase kebab-case for keys where possible and snake_case for field parameters.
