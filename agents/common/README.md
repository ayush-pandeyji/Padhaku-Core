# Common Agent Standards Domain

This directory defines the core lifecycle policies, naming rules, communication channels, and error-handling standards applied to all AI agents in the Padhaku Ecosystem.

---

## 1. Overview
The common folder defines the execution and data standards shared across all AI agents in Padhaku-Core. It maps structural lifecycles, retries, and monitoring guidelines.

## 2. Folder Purpose
To ensure that all agents—regardless of the underlying framework (Hermes, LangGraph, etc.) or deployment host—interact uniformly. Centralizing these standards prevents interface drift and simplifies developer onboarding.

## 3. Design Philosophy
*   **Loose Coupling**: Agents communicate via standard JSON payloads over asynchronous messaging systems.
*   **Resiliency**: Catch exceptions internally. Maintain strict retry rules and timeout parameters to prevent cascade failures.
*   **Auditability**: Every agent transaction must write logs detailing process times, model tags, and errors.

## 4. File Descriptions
*   [SPECIFICATION.md](file:///a:/GitHub/Padhaku-Core/agents/common/SPECIFICATION.md): Core naming, communication, and state management specifications.
*   [DOCUMENTATION.md](file:///a:/GitHub/Padhaku-Core/agents/common/DOCUMENTATION.md): Retry rules, error logs, and health monitoring guidelines.

## 5. Examples
For code-level examples of implementing these specifications, refer to [SPECIFICATION.md](file:///a:/GitHub/Padhaku-Core/agents/common/SPECIFICATION.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce new telemetry metrics (such as GPU usage auditing):
1.  Extend `DOCUMENTATION.md` with new metric keys.
2.  Incorporate verification checkpoints in health trackers.
3.  Deploy.

## 7. Best Practices
1.  **Enforce snake_case**: Keep variable names strictly aligned to schema rules.
2.  **UTC Dates Only**: Timestamp all log statements in ISO 8601 format ending in `Z`.
3.  **Refuse Code Dependencies**: Avoid direct imports between different agent modules.
