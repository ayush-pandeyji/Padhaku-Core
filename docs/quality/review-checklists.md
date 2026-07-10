# Pull Request Review Checklist — Padhaku-Core Quality

This document defines the mandatory code review checks that must be completed and signed off before any pull request is merged into `develop` or `main`.

---

## Code Quality & Style

- [ ] **Strict Typing**: No `any` type annotations are used. All parameters and return values have explicit type definitions.
- [ ] **Lint & Format**: Files have been formatted using Prettier and pass ESLint rules without warnings.
- [ ] **Code Complexity**: Single functions do not exceed 50 lines, and files do not exceed 300 lines of code (unless explicitly justified).
- [ ] **Comments & Documentation**: Code comments explain *why* something is done, not *what* the code does. Complex algorithms include brief explanatory headers.

---

## Schema & Data Validation

- [ ] **Zod Verification**: Input payloads have corresponding Zod validation schemas. Error responses return specific validation messages.
- [ ] **SQL Query Safety**: SQL queries in repositories use query parameter bindings (e.g. `?`). Direct string concatenation is prohibited.
- [ ] **D1 Database Migrations**: New database migrations include down/compensatory scripts and have been tested against local SQLite.

---

## Architecture & Platform Rules

- [ ] **Workers CPU Budget**: The code does not block the thread or run CPU-heavy operations that risk exceeding the 10ms/50ms CPU limits.
- [ ] **Dependency Evaluation**: New npm dependencies have been reviewed for bundle size impact, edge-compatibility, and active maintenance.
- [ ] **Layer Boundaries**: The code adheres to clean architecture boundaries. Outer layers (Controllers) do not bypass Services to query Repositories directly.

---

## Security & Observability

- [ ] **Secret Safety**: No hardcoded API keys, passwords, or configuration parameters are present in the code or environment variable declarations.
- [ ] **Structured Logs**: Critical mutations, errors, and authentication actions include structured JSON logs with the active `trace_id`.
- [ ] **Error Propagation**: Unhandled exceptions are routed through the global error handling middleware, formatting responses cleanly.
