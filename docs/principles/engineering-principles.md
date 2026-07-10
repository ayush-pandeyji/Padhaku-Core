# Engineering Principles — Padhaku-Core

> Good engineering is a discipline, not a talent. These principles define the non-negotiable standards every engineer on Padhaku-Core commits to when they contribute code.

---

## Overview

Engineering principles govern the craft of building Padhaku-Core — how code is written, reviewed, tested, committed, and deployed. They sit below architectural principles (which govern system structure) and above implementation guidelines (which govern specific technologies). Every engineer on the team, regardless of seniority, is expected to uphold these principles on every contribution.

These principles are especially critical in a serverless, edge-deployed system where bugs reach global production instantly and recovery windows are narrow.

---

## Principles

### P1: Documentation First

**Statement**: No feature, API endpoint, or significant change is implemented until its intent, interface, and expected behaviour are documented. Documentation is the specification — code is the implementation.

**Rationale**: Documentation-first disciplines engineers to think clearly about a feature before writing code. Ambiguities caught in a document are trivially cheap to resolve. Ambiguities caught in production are expensive and sometimes irreversible. For Padhaku-Core, which is a platform consumed by multiple downstream products, undocumented behaviour creates invisible contracts that are impossible to safely evolve.

**In Practice**:
- New API endpoints begin with an OpenAPI schema entry in `/docs/api/` — approved in PR before any route code is written
- New agents begin with a specification document in `/docs/agents/` describing inputs, outputs, tool usage, and failure modes
- Significant refactors require an ADR (`/docs/adr/`) explaining what is changing and why
- Every new module directory must contain a `README.md` before code is merged

**Anti-pattern**:
- Merging a route handler for a new endpoint without a corresponding API spec
- Writing an agent with no specification document and expecting reviewers to reverse-engineer intent from the code

---

### P2: Type Safety — TypeScript Strict Mode

**Statement**: All TypeScript code in Padhaku-Core must compile under `strict: true` with zero type errors. Type casting (`as any`, `as unknown`) is forbidden except in formally justified adapter layers.

**Rationale**: TypeScript's strict mode catches a significant category of runtime bugs — null dereferences, missing property accesses, incorrect function signatures — at compile time. In a Cloudflare Workers environment there is no traditional runtime error monitoring safety net; catching errors before deployment is the only viable strategy.

**In Practice**:
- `tsconfig.json` enforces: `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`, `"noUncheckedIndexedAccess": true`
- All Cloudflare binding types are declared in `worker-configuration.d.ts` and never treated as `any`
- Zod schemas are the single source of truth for runtime validation — inferred types (`z.infer<typeof Schema>`) are used throughout, never manually declared duplicates
- External API responses are validated through Zod before use — never trusted as typed without validation

**Anti-pattern**:
```typescript
// ❌ Suppressing type errors
const result = (await env.DB.prepare(sql).first()) as any
console.log(result.student_id)  // silent runtime crash if student_id is absent

// ✅ Typed, validated access
const result = await env.DB.prepare(sql).first<StudentRow>()
if (!result) throw new AppError('STUDENT_NOT_FOUND', 404)
console.log(result.student_id)
```

---

### P3: Test-Driven Mentality

**Statement**: All business logic, service-layer functions, and agent behaviours must have corresponding tests before a PR is marked ready for review. Tests are not optional polish — they are a definition-of-done requirement.

**Rationale**: In a serverless, globally-distributed platform, manual pre-deployment testing is insufficient. The only reliable safety net is an automated test suite that exercises every significant code path. Padhaku-Core's AI pipelines are particularly prone to regressions — a prompt change can silently degrade output quality in ways that are invisible without regression tests.

**In Practice**:
- Vitest is the test framework — all tests live in `__tests__/` directories co-located with the code they test
- Cloudflare Worker bindings are mocked using `@cloudflare/vitest-pool-workers`
- Minimum coverage thresholds: Services ≥ 80%, Repositories ≥ 90%, Utilities ≥ 95%
- AI agent tests use snapshot testing for prompt outputs — prompt changes that alter snapshots require explicit reviewer sign-off
- CI blocks merges when coverage drops below thresholds

**Anti-pattern**:
- Submitting a PR with "tests to follow in next PR" — tests must accompany the code they cover
- Writing tests that only test the happy path and skip error conditions

---

### P4: Conventional Commits

**Statement**: All commits must follow the Conventional Commits specification (`type(scope): description`). Non-conforming commits are rejected by CI.

**Rationale**: Conventional Commits enable automated changelog generation, semantic versioning, and efficient PR review. In Padhaku-Core, where multiple engineers may be modifying overlapping modules, clear commit semantics dramatically reduce review time and improve the quality of the release history.

**In Practice**:

| Type | When to Use |
|---|---|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `docs` | Documentation changes only |
| `refactor` | Code change with no behaviour change |
| `test` | Adding or updating tests |
| `chore` | Build system, dependency updates |
| `perf` | Performance improvements |
| `ci` | CI/CD pipeline changes |

- Commitlint is configured in `commitlint.config.ts` and runs as a pre-commit hook via Husky
- Breaking changes are marked with `!` after the type: `feat(api)!: change student response schema`
- Scope refers to the affected module: `feat(agents): add quiz generation agent`

**Anti-pattern**:
- `git commit -m "fix stuff"` — no scope, no type, no description
- `git commit -m "WIP"` — work-in-progress commits must be squashed before PR submission

---

### P5: Code Review Culture

**Statement**: Every code change, regardless of author seniority or urgency, requires at least one synchronous review from a qualified team member before merge. Self-merges are forbidden.

**Rationale**: Code review is the primary mechanism for knowledge transfer, architecture compliance, and defect prevention in Padhaku-Core. The review must be substantive — not just a rubber stamp. Reviewers are expected to check for correctness, security implications, performance implications, test coverage, and documentation completeness.

**In Practice**:
- GitHub branch protection rules enforce: 1 required approving review, all CI checks passing, no direct pushes to `main`
- PRs must include a description following the PR template: what changed, why, how to test, risk assessment
- Reviewers check the [PR Review Checklist](../contributing/pr-checklist.md) — not just code style
- AI-assisted reviews (e.g., GitHub Copilot review) are permitted as a supplement, not a substitute for human review
- Large PRs (> 400 lines changed) must be split or pre-approved by the Engineering Lead before submission

**Anti-pattern**:
- Approving a PR after reading it for 30 seconds
- Leaving only style comments (typos, formatting) while ignoring logical correctness
- Merging a PR because "it's urgent" without review

---

### P6: Performance Budget — Worker CPU Limits

**Statement**: Every Cloudflare Worker request handler must complete its CPU work within defined budgets. CPU-intensive operations must be identified, measured, and explicitly justified.

**Rationale**: Cloudflare Workers on the free tier are limited to 10ms CPU time per request; the paid tier allows 50ms. Exceeding these limits causes request failures. More importantly, exceeding CPU budgets under load causes cascading failures for all students using the platform simultaneously.

**In Practice**:

| Tier | CPU Budget | Wall-Clock Budget |
|---|---|---|
| Free | 10ms | 30s |
| Paid (Workers Paid) | 50ms | 30s |
| Workers with Durable Objects | Configurable | 30s |

- All AI calls are asynchronous network I/O — they do not consume Worker CPU time
- Heavy JSON parsing or transformation operations must be benchmarked; if they approach 5ms CPU they require a performance review
- Background work (embedding generation, async processing) must be dispatched to Cloudflare Queues, not performed in request handlers
- `console.time()` / `console.timeEnd()` measurements are used in development; production uses Cloudflare Workers Analytics

**Anti-pattern**:
- Performing synchronous, CPU-bound operations (large array sorts, string manipulation loops) inside request handlers
- Assuming that because an operation is "fast on my machine" it will be fast within the 10ms CPU budget

---

### P7: Zero-Trust Security Posture

**Statement**: No request, token, or identity is trusted by default. Every request must be authenticated and authorised at the point of entry, regardless of its origin.

**Rationale**: In a distributed, edge-deployed platform, there is no "internal network" that can be trusted. A request coming from another Cloudflare Worker, from a Service Binding, or from a Cloudflare Pages frontend could all potentially be compromised or spoofed. Zero-trust eliminates the false comfort of network perimeter security.

**In Practice**:
- All API routes require a valid, verified JWT — no unauthenticated routes except explicit public endpoints documented in the API spec
- Service-to-service calls via Cloudflare Service Bindings still pass a service identity token
- Role and permission checks are re-validated on every request — no cached authorisation decisions persist across requests
- See [Security Principles](./security-principles.md) for full zero-trust implementation details

**Anti-pattern**:
- Skipping authentication on a route because "only our frontend calls it"
- Trusting a `userId` field from a request body instead of extracting it from the verified JWT

---

### P8: Least Privilege Access

**Statement**: Every Worker, service, agent, and developer must have access to the minimum set of permissions, bindings, and secrets required to fulfil their function — nothing more.

**Rationale**: Least privilege limits the blast radius of any security incident. If an AI agent is compromised, it must not have write access to student records. If a content Worker's KV binding is misconfigured, it must not be able to read authentication tokens.

**In Practice**:
- Each Worker's `wrangler.toml` bindings list is reviewed at deployment time — unused bindings are removed
- D1 database access uses per-service database users with only the required `SELECT`, `INSERT`, `UPDATE`, `DELETE` grants
- Developer access to production secrets is gated behind Cloudflare Access policies with MFA
- Secrets are scoped to specific Workers — a secret for the AI Worker is not available to the content Worker

**Anti-pattern**:
- Giving every Worker access to all D1 databases and KV namespaces "for convenience"
- Using a single superuser database credential for all Worker environments

---

### P9: No Magic Numbers

**Statement**: All numeric constants, string identifiers, timeout values, and configuration parameters must be defined as named constants with explanatory comments. Inline literals are forbidden in business logic.

**Rationale**: Magic numbers are a maintenance hazard. When a number appears in code without context, no engineer can confidently change it, test around it, or understand its origin. In Padhaku-Core's AI pipelines, a value like `0.7` could be a temperature, a threshold, or a rate — and guessing wrong causes silent bugs.

**In Practice**:
```typescript
// ❌ Magic numbers
if (score > 0.7) { ... }
const ttl = 3600
model.generate({ temperature: 0.3, maxTokens: 2048 })

// ✅ Named constants
const PASSING_SCORE_THRESHOLD = 0.7  // Minimum score to pass a quiz assessment
const CONTENT_CACHE_TTL_SECONDS = 3600  // 1 hour — refreshed on content update events
const AI_GENERATION_CONFIG = {
  temperature: 0.3,   // Low temperature for factual, deterministic outputs
  maxTokens: 2048,    // Covers average lesson summary length
} as const
```

- Constants are defined in `/src/constants/` organised by domain (`ai.constants.ts`, `cache.constants.ts`, etc.)
- All constants include a comment explaining the value and its rationale

**Anti-pattern**:
- Inline `setTimeout(() => ..., 5000)` with no explanation of why 5 seconds
- String identifiers like `if (role === 'admin')` — use an enum or constant

---

### P10: No Hardcoded Secrets

**Statement**: No API key, database credential, service token, or secret of any kind may appear in source code, configuration files committed to the repository, or log output.

**Rationale**: Hardcoded secrets in source code are a critical security vulnerability. Repository history is permanent — even if a secret is removed in a subsequent commit, it remains accessible in the git history. Padhaku-Core handles student data and must meet the highest security standards.

**In Practice**:
- All secrets are stored in Cloudflare Workers Secrets (`wrangler secret put`) — never in `wrangler.toml`
- `.gitignore` includes `.env`, `.env.local`, `.dev.vars`, and any file matching `*.secret.*`
- `wrangler.toml` contains only non-sensitive configuration — environment names, binding names, and route patterns
- Pre-commit hooks scan for common secret patterns using `detect-secrets` or equivalent
- If a secret is accidentally committed, it is immediately rotated — removing it from history is not sufficient

**Anti-pattern**:
```typescript
// ❌ Hardcoded secret in source code
const GEMINI_API_KEY = 'AIzaSy...'

// ❌ Secret in wrangler.toml
[vars]
GEMINI_API_KEY = "AIzaSy..."

// ✅ Secret accessed from Worker environment
const summary = await generateSummary(c.env.GEMINI_API_KEY, prompt)
```

---

### P11: Fail Fast

**Statement**: Invalid inputs, unexpected states, and unmet preconditions must cause an immediate, explicit error at the point of detection. Silent failures, default fallbacks on invalid data, and error-swallowing catch blocks are forbidden.

**Rationale**: Silent failures are the most dangerous class of bugs. A function that returns `null` instead of throwing on an invalid input will cause a confusing null-dereference error somewhere completely unrelated, hours later, in a different request. Failing fast keeps error causes co-located with their effects and makes debugging tractable.

**In Practice**:
- Input validation with Zod throws immediately on schema violation — handlers do not attempt to proceed with invalid data
- Functions with preconditions use guard clauses at the top: `if (!condition) throw new AppError(...)`
- Catch blocks must either re-throw, log and re-throw, or handle the error explicitly — `catch (e) {}` is a lint error
- Optional chaining (`?.`) is not used to silently swallow missing required data

**Anti-pattern**:
```typescript
// ❌ Silent failure — null propagates silently through the system
const student = await repo.findById(id)
const score = student?.score ?? 0  // If student is null, score silently becomes 0

// ✅ Fail fast — error is raised at the point of detection
const student = await repo.findById(id)
if (!student) throw new AppError('STUDENT_NOT_FOUND', 404, `No student with id ${id}`)
const score = student.score
```

---

## Enforcement

| Mechanism | Scope | Tooling |
|---|---|---|
| **Commitlint** | Commit message format | Husky pre-commit hook |
| **ESLint** | Code quality, no-magic-numbers, no-explicit-any | CI Pipeline |
| **TypeScript Compiler** | Strict type checking | `tsc --noEmit` in CI |
| **Vitest Coverage** | Test coverage thresholds | CI Pipeline (blocks merge) |
| **detect-secrets** | Secret scanning | Pre-commit hook + CI |
| **PR Review Checklist** | Documentation, tests, performance | Human reviewer |
| **Wrangler Validate** | Worker configuration correctness | CI Pipeline |

---

## Related Documents

- [Architecture Principles](./architecture-principles.md)
- [Security Principles](./security-principles.md)
- [Documentation Principles](./documentation-principles.md)
- [Cloudflare Principles](./cloudflare-principles.md)
- [Contributing Guide](../contributing/README.md)
- [PR Review Checklist](../contributing/pr-checklist.md)
- [ADR Index](../adr/README.md)
