# TypeScript Guidelines

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Stack](https://img.shields.io/badge/stack-TypeScript%205.x-3178C6)

## Overview

This document provides TypeScript-specific guidelines for Padhaku-Core. These rules build upon the base [Coding Standards](./coding-standards.md) and focus on type system usage, runtime validation, and Worker-native typing patterns. TypeScript is the only permitted language for all source code in this repository.

---

## 1. Compiler Configuration

### Required `tsconfig.json` Flags

The following flags are non-negotiable and must be present in the repository root `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "bundler",
    "target": "ES2022",
    "lib": ["ES2022"]
  }
}
```

| Flag | Reason |
|---|---|
| `noUncheckedIndexedAccess` | Prevents undefined array/object access at runtime |
| `exactOptionalPropertyTypes` | Distinguishes `undefined` from absent properties |
| `noImplicitOverride` | Forces `override` keyword, preventing silent method mismatches |

---

## 2. `type` vs `interface`

| Use Case | Preferred Construct |
|---|---|
| Object shapes (domain models) | `interface` |
| Union types, mapped types, conditionals | `type` |
| Extending third-party types | `interface` (supports declaration merging) |
| Function signatures | `type` |

```typescript
// Domain model → interface
interface QuizQuestion {
  id: string;
  text: string;
  options: readonly string[];
  correctIndex: number;
}

// Union → type
type QuizStatus = 'pending' | 'active' | 'completed';
```

Avoid using the `I` prefix (e.g., `IQuizAgent`) unless the interface is a contractual abstraction explicitly intended for injection or mocking.

---

## 3. Runtime Validation with Zod

All data crossing a trust boundary (HTTP request bodies, D1 query results, external API responses, KV values) must be validated with Zod.

```typescript
import { z } from 'zod';

const QuizRequestSchema = z.object({
  topic: z.string().min(3).max(200),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  questionCount: z.number().int().min(1).max(20),
});

type QuizRequest = z.infer<typeof QuizRequestSchema>;
```

- Schema files live in `schemas/` subdirectories.
- The inferred type should always be derived from the schema — never written separately.
- Use `.safeParse()` and handle the error branch explicitly; never use `.parse()` at the boundary layer.

---

## 4. Avoid Enums — Use Const Maps

TypeScript `enum` generates runtime code, breaks structural typing, and has known footguns. Use `const` object maps instead.

```typescript
// ❌ Prohibited
enum Difficulty { Easy = 'easy', Medium = 'medium' }

// ✅ Correct
const DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const;

type Difficulty = (typeof DIFFICULTY)[keyof typeof DIFFICULTY];
```

---

## 5. Generics Best Practices

- Constrain generics to the narrowest possible type.
- Use descriptive names for non-trivial generics (`TData`, `TError` rather than `T`, `E` in public APIs).
- Prefer function overloads over overly complex conditional types for public-facing utilities.

```typescript
// ✅ Constrained generic
function wrapResult<TData>(value: TData): Result<TData, never> {
  return { ok: true, value };
}
```

---

## 6. Error Types & Result Pattern

```typescript
interface AppError {
  code: string;        // Machine-readable (e.g., 'QUIZ_NOT_FOUND')
  message: string;     // Human-readable
  statusCode: number;  // HTTP status for edge responses
  cause?: unknown;     // Original error for logging
}

type Result<T, E extends AppError = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

All service functions must return `Result<T, E>`. Never use `throws` in JSDoc as a substitute for typed errors.

---

## 7. Worker Environment Typing

The Cloudflare Workers `Env` interface must be explicitly typed and declared per Worker entry point.

```typescript
// src/types/env.ts
export interface Env {
  // D1 Databases
  DB: D1Database;

  // KV Namespaces
  CACHE: KVNamespace;

  // R2 Buckets
  ASSETS: R2Bucket;

  // Secrets & Config (string bindings)
  GEMINI_API_KEY: string;
  HERMES_API_KEY: string;
  ENVIRONMENT: 'development' | 'staging' | 'production';
}
```

### Hono Context Typing

Always bind the `Env` type to the Hono application instance:

```typescript
import { Hono } from 'hono';
import type { Env } from '@/types/env';

const app = new Hono<{ Bindings: Env }>();

app.get('/health', (c) => {
  const env = c.env; // Fully typed as Env
  return c.json({ status: 'ok' });
});
```

---

## 8. Utility Types

Prefer TypeScript built-in utility types over custom implementations:

| Utility | Use Case |
|---|---|
| `Readonly<T>` | Immutable domain objects |
| `Partial<T>` | PATCH request bodies |
| `Pick<T, K>` | DTO projections |
| `Omit<T, K>` | Remove internal fields from responses |
| `NonNullable<T>` | Post-validation narrowing |
| `ReturnType<T>` | Infer function return types |

---

## Related Documents

- [Coding Standards](./coding-standards.md)
- [Naming Conventions](./naming-conventions.md)

## References

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Zod Documentation](https://zod.dev/)
- [Cloudflare Workers Types](https://github.com/cloudflare/workers-types)
- [Hono TypeScript Guide](https://hono.dev/docs/guides/typescript)
