# Branch Strategy

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Model](https://img.shields.io/badge/model-GitFlow%20Lite-informational)

## Overview

Padhaku-Core uses a lightweight GitFlow branching model adapted for continuous deployment to Cloudflare Workers. The strategy prioritizes small, short-lived branches, mandatory code review, and clean integration history. Direct commits to long-lived branches are prohibited.

---

## 1. Branch Map

```
main ──────────────────────────────────────────────── production
  └── develop ─────────────────────────────────────── integration
        ├── feature/CORE-142-quiz-adaptive-difficulty
        ├── bugfix/CORE-201-null-correct-index
        ├── docs/update-api-reference
        └── refactor/extract-quiz-validation-middleware

main ── hotfix/CORE-999-critical-auth-bypass ──────── emergency patch
```

---

## 2. Long-Lived Branches

| Branch | Purpose | Deployment Target |
|---|---|---|
| `main` | Production-ready code. Every commit here is a release. | Cloudflare Workers (production) |
| `develop` | Integration branch. All features merge here first. | Cloudflare Workers (staging) |

### Protection Rules

Both `main` and `develop` are protected branches with the following ruleset:

| Rule | `main` | `develop` |
|---|---|---|
| Direct push | ❌ Prohibited | ❌ Prohibited |
| PR required | ✅ | ✅ |
| Required reviewers | 2 | 1 |
| Required status checks | CI + bundle size + typecheck | CI + typecheck |
| Signed commits required | ✅ | ✅ |
| Linear history enforced | ✅ | ✅ |

---

## 3. Short-Lived Branch Types

| Pattern | Use Case | Example |
|---|---|---|
| `feature/TICKET-description` | New functionality | `feature/CORE-142-quiz-adaptive-difficulty` |
| `bugfix/TICKET-description` | Non-critical bug fix | `bugfix/CORE-201-null-correct-index` |
| `hotfix/TICKET-description` | Critical production fix | `hotfix/CORE-999-critical-auth-bypass` |
| `docs/description` | Documentation-only changes | `docs/update-api-reference` |
| `refactor/description` | Code restructuring, no feature change | `refactor/extract-quiz-validation` |
| `chore/description` | Tooling, dependency updates | `chore/upgrade-hono-4.6` |

### Branch Naming Rules

- Always include a ticket reference (`CORE-XXX`) for `feature/` and `bugfix/` branches.
- Use `kebab-case` for the description portion.
- Keep descriptions short (3–5 words maximum).
- No personal usernames in branch names (e.g., `ayush/quiz-fix` is prohibited).

---

## 4. Merge Strategy

| Target | Strategy | Rationale |
|---|---|---|
| `develop` ← `feature/*` | **Squash merge** (preferred) | Clean linear history; one commit per feature |
| `develop` ← `bugfix/*` | **Squash merge** | Keeps fix atomic and revertable |
| `main` ← `develop` | **Merge commit** | Preserves develop history as a release marker |
| `main` ← `hotfix/*` | **Merge commit** | Traceability for emergency changes |

> [!NOTE]
> Squash merges require the PR author to write a descriptive squash commit message following [Commit Conventions](./commit-conventions.md).

---

## 5. Branch Lifecycle & Stale Policy

| Policy | Rule |
|---|---|
| Maximum branch lifetime | 2 weeks from creation |
| Stale branch warning | Automated GitHub notification at 10 days |
| Stale branch deletion | Branches inactive for 14 days are automatically deleted |
| Merged branch cleanup | Delete on merge is enabled for all PRs |

Stale branches are a signal of blocked work. If a branch needs more than 2 weeks, break it into smaller PRs or raise a planning issue.

---

## 6. Workflow: Feature Development

```
1. Create branch from develop
   git checkout develop && git pull
   git checkout -b feature/CORE-142-quiz-adaptive-difficulty

2. Develop, commit locally following commit conventions

3. Push and open Pull Request to develop
   - Fill in the PR template
   - Link the Jira/GitHub issue
   - Assign at least 1 reviewer

4. Address review feedback

5. Squash and merge into develop

6. Delete the branch
```

---

## 7. Workflow: Hotfix (Emergency Production Patch)

```
1. Branch from main (not develop)
   git checkout main && git pull
   git checkout -b hotfix/CORE-999-critical-auth-bypass

2. Apply minimal fix. No refactors in a hotfix branch.

3. Open PR to main with expedited review (1 approver minimum)

4. Merge commit to main → triggers production deployment

5. Back-merge main into develop immediately
   git checkout develop && git merge main

6. Tag the release (see Release Strategy)
```

---

## Related Documents

- [Commit Conventions](./commit-conventions.md)
- [Release Strategy](./release-strategy.md)
- [Coding Standards](./coding-standards.md)

## References

- [GitHub Branch Protection Rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Atlassian GitFlow Workflow](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow)
