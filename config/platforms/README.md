# Platforms Configuration Directory

This directory contains the platform-specific runtime configuration profiles for all products in the Padhaku Ecosystem.

---

## 1. Overview
Platform configurations act as the identity and operational blueprint for the Padhaku products. Each file represents a product (e.g., Padhaku Portal, Padhaku Juniors) and defines its audience, content workflows, university or school affiliations, supported languages, AI behaviors, and notification channels.

## 2. Folder Purpose
The purpose of this folder is to decouple target product business rules from the core AI engine and publishing service. Rather than implementing hardcoded conditionals (e.g., `if (platform === "juniors")`), the codebase reads these declarative profiles at runtime to shape content validation, UI rendering parameters, and agent logic.

## 3. Design Philosophy
*   **Declarative Rulesets**: All platform features must be defined as data structures, not code paths.
*   **Deterministic Schema**: Every YAML file in this directory must strictly conform to the blueprint outlined in [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md).
*   **Separation of Concerns**: Only details intrinsic to the platform identity, audience, and editorial workflow reside here. Branding variables are delegated to the `branding/` workspace.

## 4. File Descriptions
*   [portal.yaml](file:///a:/GitHub/Padhaku-Core/config/platforms/portal.yaml): Profile for the Engineering College platform (Padhaku Portal). Mapped to university-level engineering curricula.
*   [juniors.yaml](file:///a:/GitHub/Padhaku-Core/config/platforms/juniors.yaml): Profile for the School Education platform (Padhaku Juniors). Mapped to school curriculum boards (K-12).

## 5. Examples
Below is a simplified example of how platforms are registered (see [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md) for the exhaustive specification):
```yaml
id: "padhaku-custom-exam"
name: "Competitive Exam Prep"
audience:
  level: "Post-Graduate"
  demographic: "Aspirants"
```

## 6. Future Growth
To add a new platform:
1.  Verify the requirements against the [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md).
2.  Create a new YAML file (e.g., `config/platforms/placement.yaml`).
3.  Fill in the metadata, audience details, active universities/boards, AI guardrails, and notification bindings.
4.  Commit the file. The orchestrator will automatically load and cache the new platform profile.

## 7. Best Practices
1.  **Platform ID Uniqueness**: The `id` field must match the filename (without extension) and must be unique across the ecosystem.
2.  **No Dynamic Scripting**: YAML files must contain strictly static data structures. Do not attempt to inject code or dynamic evaluations.
3.  **Strict Mode**: Every content type enabled in a platform file must have a corresponding schema in the `schemas/` directory of this repository.
