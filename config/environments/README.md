# Environments Configuration Directory

This directory hosts environment-specific configuration templates and parameters for the Padhaku Ecosystem.

---

## 1. Overview
The environment configurations control infrastructure bindings, third-party log levels, database configurations, and security policies for various runtime stages (Local Development, Staging/QA, and Live Production).

## 2. Folder Purpose
To maintain clean separation between software logic and environmental contexts. By leveraging declarative configurations here, we ensure:
*   Different database connection profiles are loaded depending on the environment.
*   System log levels and debugging triggers are customized (e.g., debug logs enabled in local dev, disabled in prod).
*   AI validation and safety guardrails adjust based on testing vs live requirements.

## 3. Design Philosophy
*   **Zero Secret Mappings**: Under no circumstances should passwords, API tokens, or secrets be committed here. They must always reference environment variable placeholders (e.g., `${PADHAKU_DB_PASSWORD}`).
*   **Documentation First**: Every parameter must be annotated with comments explaining its operational purpose and security impact.
*   **Failsafe Defaults**: Configurations fall back to standard development modes if an environment file cannot be resolved.

## 4. File Descriptions
*   [development.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/development.yaml): Local environment default bindings. Enables debugging, local databases, and loose validation limits.
*   [staging.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/staging.yaml): Testing/QA environment setting. Configured for load testing, review flow simulation, and QA databases.
*   [production.yaml](file:///a:/GitHub/Padhaku-Core/config/environments/production.yaml): Live production environment configuration. High-availability databases, strict safety boundaries, and rate limits.

## 5. Examples
Environmental profiles map external resources using dynamic placeholder replacement engines:
```yaml
db_connection:
  host: "localhost"
  port: 5432
  user: "padhaku_dev"
  password: "${PADHAKU_DB_PASSWORD}" # Resolved at runtime
```

## 6. Future Growth
To onboard a new environment (e.g., a "UAT" or "Sandboxed Demo" environment):
1.  Create `config/environments/uat.yaml`.
2.  Populate parameters using `staging.yaml` as a baseline template.
3.  Inject corresponding system values in the CI/CD pipeline environment bindings.

## 7. Best Practices
1.  **Failsafe Mappings**: Use default parameter fallbacks when mapping environment variables where possible.
2.  **Environment Syncing**: Keep schemas in sync across development, staging, and production files. If a new parameter is added to `development.yaml`, ensure it is documented in `staging.yaml` and `production.yaml`.
3.  **Audit Logs**: Enable extensive auditing settings in production to track configuration changes.
