# Commit Conventions

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Spec](https://img.shields.io/badge/spec-Conventional%20Commits%201.0-yellow)

## Overview

All commits to Padhaku-Core must follow the [Conventional Commits 1.0 specification](https://www.conventionalcommits.org/en/v1.0.0/). This enables automated changelog generation, semantic versioning, and a clean, scannable `git log` for the entire engineering team.

Commit message validation is enforced via `commitlint` in the pre-commit hook and in the CI pipeline on pull requests.

---

## 1. Commit Message Format

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

All three sections have specific rules detailed below.

---

## 2. Allowed Types

| Type | When to Use |
|---|---|
| `feat` | A new feature visible to users or downstream consumers |
| `fix` | A bug fix |
| `docs` | Documentation-only changes |
| `style` | Code formatting, whitespace, missing semicolons — no logic change |
| `refactor` | Code restructuring with no feature or bug change |
| `perf` | Performance improvements (e.g., reducing D1 query count) |
| `test` | Adding or correcting tests |
| `chore` | Build process, dependency updates, tooling configuration |
| `ci` | Changes to GitHub Actions workflows and CI/CD configuration |

> [!IMPORTANT]
> `feat` and `fix` types trigger version bumps in the automated release process. Do not use them for documentation or tooling changes.

---

## 3. Scope Examples

The scope is **optional but strongly recommended**. It identifies the subsystem affected.

| Scope | Meaning |
|---|---|
| `quiz-agent` | Quiz AI agent |
| `reading-agent` | Reading comprehension agent |
| `auth` | Authentication and authorization |
| `d1` | Cloudflare D1 database layer |
| `r2` | Cloudflare R2 storage |
| `kv` | Cloudflare KV namespace operations |
| `schemas` | Zod schema definitions |
| `routes` | Hono route handlers |
| `deps` | Dependency updates |
| `ci` | GitHub Actions workflows |

---

## 4. Subject Rules

- Use **imperative mood**: "add feature" not "added feature" or "adds feature"
- **No period** at the end
- **Maximum 72 characters** (including type and scope)
- **No sentence case** — start with a lowercase letter after the colon

```
# ✅ Correct
feat(quiz-agent): add adaptive difficulty scoring

# ❌ Wrong tense
feat(quiz-agent): added adaptive difficulty scoring

# ❌ Trailing period
fix(auth): resolve token expiry validation.

# ❌ Too vague
chore: update stuff
```

---

## 5. Body

The body is optional for minor changes but **required** for non-trivial commits. Use it to explain:
- **What** changed (brief summary)
- **Why** the change was made (motivation, trade-offs)
- **How** it differs from the previous behaviour

Wrap body text at 72 characters. Separate from the subject with a blank line.

```
feat(quiz-agent): add adaptive difficulty scoring

Previously, all quizzes generated questions at a fixed difficulty
regardless of user history. This change reads the last 5 session
scores from D1 and adjusts the Gemini prompt accordingly.

Closes CORE-142
```

---

## 6. Footer

The footer communicates breaking changes and ticket references.

### Ticket References

```
Closes CORE-142
Fixes CORE-201
Refs CORE-189
```

### Breaking Changes

Breaking changes must appear in the footer and in the subject line with `!`.

```
feat(auth)!: remove legacy session cookie support

BREAKING CHANGE: The `__session` cookie is no longer issued or read.
Clients must migrate to Authorization header bearer tokens.
See migration guide in docs/architecture/auth-migration.md.

Closes CORE-300
```

---

## 7. Examples by Type

```bash
# Feature
feat(quiz-agent): add adaptive difficulty scoring based on session history

# Bug fix
fix(d1): handle NULL correct_index in quiz_questions table

# Documentation
docs(development): add commit conventions guide

# Refactor
refactor(routes): extract quiz validation into shared middleware

# Performance
perf(kv): cache Gemini responses to reduce API call count

# Test
test(quiz-agent): add unit tests for difficulty scoring algorithm

# Chore
chore(deps): upgrade hono to 4.6.0

# CI
ci: add bundle size check step to PR workflow

# Breaking change
feat(api)!: rename /quiz to /quiz-sessions for REST consistency
```

---

## 8. Commit Signing

All commits to `main` and `develop` must be **GPG-signed**. Branch protection rules enforce this.

```bash
# Configure signing in git
git config --global user.signingkey <YOUR_GPG_KEY_ID>
git config --global commit.gpgsign true
```

Unsigned commits will be rejected by the branch protection ruleset on push.

---

## Related Documents

- [Branch Strategy](./branch-strategy.md)
- [Release Strategy](./release-strategy.md)
- [Coding Standards](./coding-standards.md)

## References

- [Conventional Commits Specification](https://www.conventionalcommits.org/)
- [commitlint Documentation](https://commitlint.js.org/)
- [GitHub: Signing Commits](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits)
