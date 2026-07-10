# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0-rc1] - 2026-07-10

### Added
- **Architecture Decisions**: Added 10 new Architecture Decision Records (ADRs) under `docs/adr/` covering Workers, Hono, D1, R2, KV, Gemini AI, Hermes agent framework, API-first design, Documentation-first design, and AI-first architecture.
- **Principles Framework**: Added `docs/principles/` detailing architecture, engineering, documentation, AI, security, and Cloudflare platform principles.
- **Cloudflare Platform Docs**: Created `docs/cloudflare/` containing Workers, D1, R2, KV, Pages, bindings, environment management, deployment strategy, cost optimization, and platform limits.
- **Development Standards**: Added `docs/development/` detailing coding standards, TypeScript strictness, folder structure, naming conventions, commits, branches, releases, and dependencies.
- **Observability**: Added logging, monitoring, health checks, metrics, tracing, and error reporting blueprints under `docs/observability/`.
- **Database Blueprint**: Created detailed entity model overview, index strategy, and relationship map under `docs/database/`.
- **Backend Blueprint**: Created layered architecture overview, folder conventions, worker design, middleware rules, and services guides under `docs/backend/`.
- **Security Blueprint**: Added JWT, RBAC, API Keys, and secret management guides under `docs/security/`.
- **Ecosystem Diagrams**: Added 9 new Mermaid system and workflow diagrams under `docs/diagrams/`.
- **GitHub Templates**: Standardized `.github/` issue templates (bug, feature, docs, question) and pull request templates. Added `SECURITY.md`, `SUPPORT.md`, Dependabot, and stale bot configurations.
- **Glossary**: Added `docs/glossary.md` to define core ecosystem terms.

### Changed
- **Ecosystem Alignment**: Updated `docs/deployment-plan.md` to run entirely Cloudflare-native instead of referencing Docker.
- **Security Overview**: Expanded the security overview document in `docs/security.md`.

---

## [0.1.0] - 2025-10-15
- Initial repository setup.
- Added base schema outlines for Quiz, Notes, and Assignments.
- Created repository directories for 19+ agents.
