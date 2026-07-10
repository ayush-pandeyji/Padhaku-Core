# Padhaku-Core Future Agents & Roadmap Specification

This directory contains specifications, standards, boilerplate structures, and guidelines for developing future agents within the Padhaku-Core ecosystem.

---

## Purpose
The primary purpose of the **Future** directory is to provide a blueprint for incoming agent integrations. By establishing standardized interfaces, event envelopes, error-handling conventions, and security guidelines, it ensures that new agents (e.g., translation, simulation, or feedback agents) can be introduced seamlessly into the system without breaking architectural boundaries.

## Responsibilities & Design Standards
Any new agent introduced must conform to the design protocols defined herein:
- **Statelessness**: Agents must remain stateless, persisting data to Postgres, ClickHouse, or Redis.
- **Event-Driven Design**: Asynchronous messaging via RabbitMQ should be the primary method of communication.
- **Strict Data Typing**: Input and output JSON schemas must be registered under the central `/schemas/` repository.
- **Observability**: New agents must expose Prometheus `/metrics` and `/healthz` endpoints.

## Scope
- **In-Scope**:
  - Architectural requirements for future agents (`translation-agent`, `feedback-agent`, `simulation-agent`).
  - Standardized protobuf and JSON schemas for system communication.
  - Development boilerplates and lint rules.
- **Out-of-Scope (Non-Responsibilities)**:
  - Defining business logic details for individual upcoming features.
  - Managing active production code paths (this folder is for architectural blueprints and guidelines).

## Planned Future Agents Roadmap
1. **Translation Agent**: Dedicated to localization, converting questions and study materials between English, Hindi, and regional languages (Tamil, Telugu, etc.) while preserving LaTeX equations.
2. **Feedback Agent**: Analyzes student qualitative feedback comments using NLP to flag inaccuracies or confusing phrasing.
3. **Simulation Agent**: Generates interactive coding sandboxes or scientific experiment templates linked to study topics.

## Related Core Agents
- [Content Validator Agent](../content-validator-agent/README.md)
- [Review Agent](../review-agent/README.md)
- [Analytics Agent](../analytics-agent/README.md)
