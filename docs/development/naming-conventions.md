# Naming Conventions

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Stack](https://img.shields.io/badge/stack-TypeScript%20%7C%20D1%20%7C%20Cloudflare-orange)

## Overview

Consistent naming is one of the highest-leverage investments in a codebase. This document defines canonical naming rules for every artifact in Padhaku-Core — from TypeScript identifiers to database tables to Cloudflare Worker names. When in doubt, prefer clarity over brevity.

---

## 1. File & Directory Names

All files and directories use `kebab-case`. No exceptions.

| Artifact | Convention | Example |
|---|---|---|
| Source files | `kebab-case` | `quiz-agent.ts` |
| Test files | `kebab-case.test.ts` | `quiz-agent.test.ts` |
| Schema files | `kebab-case.schema.ts` | `quiz-request.schema.ts` |
| Type files | `kebab-case.types.ts` | `quiz-agent.types.ts` |
| Module entry | `index.ts` | `index.ts` |
| Directories | `kebab-case` | `quiz-agent/`, `auth-middleware/` |
| ADR files | `XXXX-short-title.md` | `0012-adopt-durable-objects.md` |

---

## 2. TypeScript Identifiers

### Classes

`PascalCase`. Class names should be nouns describing what the class *is*.

```typescript
class QuizAgent { ... }
class ReadingProgressTracker { ... }
class D1SessionRepository { ... }
```

### Interfaces

`PascalCase` without an `I` prefix for domain models. Reserve the `I` prefix only for injectable abstractions intended for dependency injection or mocking.

```typescript
// Domain model — no prefix
interface QuizQuestion { ... }
interface UserSession { ... }

// Explicit contract for injection — I prefix acceptable
interface IQuizRepository {
  findById(id: string): Promise<Result<QuizQuestion, AppError>>;
}
```

### Functions & Methods

`camelCase`. Function names should begin with a verb.

```typescript
function generateQuiz(params: QuizParams): Promise<Result<Quiz, AppError>> { ... }
function validateTopicInput(input: unknown): Result<string, ValidationError> { ... }
async function fetchUserProgress(userId: string): Promise<UserProgress> { ... }
```

### Variables

`camelCase`. Boolean variables should use an `is`, `has`, or `can` prefix.

```typescript
const quizResponse = await generateQuiz(params);
const isAuthenticated = validateToken(token).ok;
const hasCompletedOnboarding = user.onboardingCompletedAt !== null;
```

### Constants

`SCREAMING_SNAKE_CASE` for module-level immutable values.

```typescript
const MAX_RETRY_COUNT = 3;
const DEFAULT_QUIZ_LENGTH = 10;
const CACHE_TTL_SECONDS = 300;
```

### Type Aliases & Generics

`PascalCase` for type aliases. Use descriptive generic parameter names in public APIs.

```typescript
type QuizStatus = 'pending' | 'active' | 'completed';
type Result<TData, TError extends AppError = AppError> = ...;
```

---

## 3. Environment Variables

All environment variables use `SCREAMING_SNAKE_CASE`. They must be declared in the `Env` interface and in `wrangler.toml` before use.

| Variable | Example |
|---|---|
| API keys | `GEMINI_API_KEY`, `HERMES_API_KEY` |
| Database bindings | `DB` (D1), `CACHE` (KV) |
| Storage bindings | `ASSETS` (R2) |
| Application config | `ENVIRONMENT`, `APP_VERSION` |

---

## 4. Database (Cloudflare D1)

All database identifiers use `snake_case`.

| Artifact | Convention | Example |
|---|---|---|
| Table names | `snake_case` plural | `quiz_questions`, `user_sessions` |
| Column names | `snake_case` | `created_at`, `correct_index` |
| Index names | `idx_table_column` | `idx_quiz_questions_topic` |
| Foreign keys | `table_id` | `quiz_id`, `user_id` |

---

## 5. API Routes

All HTTP route paths use `kebab-case` with plural resource nouns.

| Route | Example |
|---|---|
| Resource collection | `/api/v1/quiz-questions` |
| Single resource | `/api/v1/quiz-questions/:id` |
| Nested resource | `/api/v1/users/:userId/progress` |
| Action endpoint | `/api/v1/quiz-sessions/:id/submit` |

---

## 6. Cloudflare Resources

| Resource | Convention | Example |
|---|---|---|
| Worker names | `kebab-case` | `padhaku-core-quiz`, `padhaku-core-auth` |
| KV namespace names | `SCREAMING_SNAKE_CASE` | `PADHAKU_CACHE`, `PADHAKU_SESSIONS` |
| D1 database names | `kebab-case` | `padhaku-core-db` |
| R2 bucket names | `kebab-case` | `padhaku-assets`, `padhaku-uploads` |
| Pages project names | `kebab-case` | `padhaku-portal` |

---

## 7. GitHub & ADR Artifacts

| Artifact | Convention | Example |
|---|---|---|
| Branch names | See [Branch Strategy](./branch-strategy.md) | `feature/CORE-142-quiz-agent` |
| ADR files | `XXXX-short-title.md` | `0001-use-cloudflare-workers.md` |
| GitHub Actions workflows | `kebab-case.yml` | `deploy-production.yml` |
| Label names | `kebab-case` | `needs-review`, `breaking-change` |

---

## Quick Reference

```
Files          → kebab-case.ts
Classes        → PascalCase
Interfaces     → PascalCase (I-prefix only for DI contracts)
Functions      → camelCase (verb-first)
Constants      → SCREAMING_SNAKE_CASE
Env vars       → SCREAMING_SNAKE_CASE
DB tables      → snake_case plural
API routes     → /kebab-case/plural
Workers        → kebab-case
```

---

## Related Documents

- [Folder Conventions](./folder-conventions.md)
- [Coding Standards](./coding-standards.md)
- [Commit Conventions](./commit-conventions.md)

## References

- [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)
- [Cloudflare Workers Naming](https://developers.cloudflare.com/workers/configuration/bindings/)
