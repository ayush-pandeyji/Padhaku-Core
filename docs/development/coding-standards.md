# Coding Standards

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Stack](https://img.shields.io/badge/stack-TypeScript%20%7C%20Hono%20%7C%20Cloudflare-orange)

## Overview

This document defines the mandatory coding standards for all source code in the Padhaku-Core repository. All contributors — including core maintainers, feature developers, and AI-assisted tooling — must adhere to these standards. These rules exist to ensure correctness, maintainability, and long-term codebase health across the platform.

---

## 1. Language & Type Safety

### TypeScript Strict Mode (Required)

All files must compile under TypeScript strict mode with zero errors. The `tsconfig.json` at the repository root is the single source of truth.

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

- **No `any` types** — usage of `any` is a lint error. Use `unknown` when the type is genuinely unknown, then narrow.
- **Explicit return types** — all exported functions and class methods must declare their return type explicitly.
- **No implicit `any`** from third-party types — use type assertion wrappers or declaration merging.

```typescript
// ❌ Prohibited
function fetchData(id: any): any { ... }

// ✅ Correct
function fetchData(id: string): Promise<Result<QuizData, AppError>> { ... }
```

---

## 2. Linting & Formatting

### ESLint Configuration

All code must pass ESLint with the project's shared configuration. Key rules enforced:

| Rule | Enforcement |
|---|---|
| `@typescript-eslint/no-explicit-any` | Error |
| `@typescript-eslint/explicit-function-return-type` | Error |
| `@typescript-eslint/no-floating-promises` | Error |
| `no-console` | Warning (use structured logger) |
| `prefer-const` | Error |

### Prettier Configuration

All code must be formatted with Prettier before commit. Pre-commit hooks enforce this via `lint-staged`. Manual formatting is **not** acceptable as a substitute.

```bash
pnpm lint        # ESLint check
pnpm format      # Prettier write
pnpm typecheck   # tsc --noEmit
```

---

## 3. File & Function Length Guidelines

These are strong recommendations, not hard limits. Exceeding them requires a comment explaining why.

| Artifact | Recommended Limit | Rationale |
|---|---|---|
| File length | 300 lines | Encourages single-responsibility modules |
| Function length | 50 lines | Improves testability and readability |
| Class length | 200 lines | Large classes indicate missing decomposition |
| Nesting depth | 3 levels | Deep nesting hides logic; prefer early returns |

---

## 4. Error Handling

### Result Pattern (Required for Fallible Operations)

Padhaku-Core uses an explicit `Result<T, E>` pattern rather than throwing exceptions for expected failure paths.

```typescript
type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

- Use `throw` only for truly unexpected, unrecoverable programmer errors.
- All service-layer and repository functions that touch I/O must return `Result<T, E>`.
- Never swallow errors silently — always propagate or log.

---

## 5. Comments & Documentation

### Comment Philosophy: WHY, Not WHAT

Code should be self-describing. Comments must explain intent, constraints, and trade-offs — not restate what the code does.

```typescript
// ❌ Prohibited: explains WHAT
// Increment the counter by 1
counter++;

// ✅ Correct: explains WHY
// Cloudflare D1 does not support batch upserts; we loop individually
// to maintain atomicity per row. See ADR-0012.
for (const row of rows) { ... }
```

### TODO Policy

No `TODO`, `FIXME`, or `HACK` comment may be merged without a linked ticket reference.

```typescript
// ✅ Acceptable
// TODO(CORE-142): Replace polling with Durable Object alarm once DO billing is confirmed.

// ❌ Not acceptable
// TODO: fix this later
```

---

## 6. Import Order

Imports must be ordered and grouped as follows (enforced by ESLint):

1. Node built-ins (rare — Workers environment)
2. External packages (e.g., `hono`, `zod`)
3. Internal aliases (`@/lib`, `@/agents`)
4. Relative imports (`./`, `../`)

---

## Related Documents

- [TypeScript Guidelines](./typescript-guidelines.md)
- [Naming Conventions](./naming-conventions.md)
- [Folder Conventions](./folder-conventions.md)

## References

- [TypeScript Strict Mode](https://www.typescriptlang.org/tsconfig#strict)
- [Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Conventional Commits](https://www.conventionalcommits.org/)
