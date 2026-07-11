# Tests Directory

## Purpose
Houses all automated testing suites for the Padhaku-Core API worker.

## Structure
- `unit/`: Pure isolated tests with mocked bindings, verifying controllers, services, and utility logic.
- `integration/`: Testing data bindings (like D1 mock databases using Miniflare) or multi-service pipelines.
- `e2e/`: Testing request pipelines from router inputs to final JSON responses.

## Allowed Dependencies
- `vitest` test runner.
- Mocking libraries and test double definitions.
- `@cloudflare/workers-types` for context mocking.

## Coding Rules
- Mirror the file structure of `src/` inside the `tests/` sub-folders (e.g. `tests/unit/services/health.service.test.ts` targets `src/services/health.service.ts`).
- Avoid testing real external APIs (e.g. Gemini)—always mock network operations in tests.
- Run tests via `npm run test`.
