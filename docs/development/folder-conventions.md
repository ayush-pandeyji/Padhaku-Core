# Folder Conventions

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Stack](https://img.shields.io/badge/stack-Cloudflare%20Workers%20%7C%20TypeScript-orange)

## Overview

This document defines the directory structure, file placement, and naming conventions for the Padhaku-Core repository. A consistent, predictable structure reduces onboarding time, prevents merge conflicts, and enables automated tooling to locate files reliably.

---

## 1. Casing Rules

| Artifact | Convention | Example |
|---|---|---|
| Directories | `kebab-case` | `quiz-agent/`, `auth-middleware/` |
| Source files | `kebab-case` | `quiz-agent.ts`, `result-type.ts` |
| Test files | `kebab-case` with `.test.ts` | `quiz-agent.test.ts` |
| Schema files | `kebab-case` with `.schema.ts` | `quiz-request.schema.ts` |
| Type declaration files | `kebab-case` with `.types.ts` | `quiz.types.ts` |
| README | Uppercase | `README.md` |
| ADR files | Numbered prefix | `0012-adopt-durable-objects.md` |

---

## 2. Domain-Driven Directory Structure

The top-level `src/` directory is organized by domain. Each domain is self-contained with its own agents, routes, schemas, and types.

```
src/
├── agents/                  # AI agent implementations
│   ├── quiz-agent/
│   │   ├── index.ts         # Public API surface
│   │   ├── quiz-agent.ts    # Core implementation
│   │   ├── quiz-agent.test.ts
│   │   ├── schemas/
│   │   │   └── quiz-request.schema.ts
│   │   └── types/
│   │       └── quiz-agent.types.ts
│   └── README.md
├── routes/                  # Hono route handlers
│   ├── quiz/
│   │   ├── index.ts
│   │   ├── quiz.routes.ts
│   │   └── quiz.routes.test.ts
│   └── README.md
├── lib/                     # Shared utilities (no domain logic)
│   ├── result.ts
│   ├── logger.ts
│   └── README.md
├── types/                   # Global type declarations
│   ├── env.ts               # Cloudflare Workers Env interface
│   └── README.md
├── constants/               # Application-wide constants
│   ├── http-status.ts
│   └── README.md
└── index.ts                 # Worker entry point
```

---

## 3. README Requirement

**Every directory must contain a `README.md`** that describes:
- The purpose of the directory
- What belongs here and what does not
- Key files and their roles

This is enforced during PR review. A directory without a README will block merge.

---

## 4. Module Entry Points

Each domain module must expose its public API through a single `index.ts` file. Internal implementation files are not imported from outside the module boundary.

```typescript
// src/agents/quiz-agent/index.ts
// ✅ Only export what external callers should access
export { QuizAgent } from './quiz-agent';
export type { QuizAgentConfig } from './types/quiz-agent.types';
```

```typescript
// src/routes/quiz/quiz.routes.ts
// ❌ Prohibited — importing across module boundary without index
import { QuizAgent } from '../../agents/quiz-agent/quiz-agent';

// ✅ Correct — via module entry point
import { QuizAgent } from '../../agents/quiz-agent';
```

---

## 5. Barrel Re-Export Policy

Barrel files (`index.ts`) are permitted **only** for module entry points. Do not create barrel re-exports that aggregate across multiple domains — this causes circular dependency risks and inflates Worker bundle size.

```typescript
// ❌ Prohibited: cross-domain barrel
// src/index.ts
export * from './agents/quiz-agent';
export * from './agents/reading-agent';
export * from './lib/result';
```

---

## 6. Test File Co-location

Test files live **next to the file they test**, not in a separate `__tests__` directory.

```
quiz-agent/
├── quiz-agent.ts          # Implementation
├── quiz-agent.test.ts     # Unit tests (co-located)
└── index.ts
```

This ensures tests move together with implementation during refactors and are never orphaned.

---

## 7. Special Directories

| Directory | Purpose |
|---|---|
| `schemas/` | Zod validation schemas for the parent module's I/O |
| `types/` | TypeScript type and interface declarations |
| `constants/` | Immutable configuration values and lookup maps |
| `docs/` | All documentation (never source code) |
| `docs/adr/` | Architecture Decision Records |
| `docs/development/` | Developer standards and guides |
| `.github/` | GitHub Actions workflows and templates |

---

## 8. docs/ Directory Structure

```
docs/
├── development/         # Standards you are reading now
├── architecture/        # System design and component overviews
├── adr/                 # Architecture Decision Records
├── api/                 # API reference documentation
└── README.md
```

---

## Related Documents

- [Naming Conventions](./naming-conventions.md)
- [Coding Standards](./coding-standards.md)
- [TypeScript Guidelines](./typescript-guidelines.md)

## References

- [Cloudflare Workers Project Structure](https://developers.cloudflare.com/workers/get-started/guide/)
- [Domain-Driven Design Principles](https://martinfowler.com/bliki/DomainDrivenDesign.html)
