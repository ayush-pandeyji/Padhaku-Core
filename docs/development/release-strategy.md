# Release Strategy

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Versioning](https://img.shields.io/badge/versioning-SemVer%202.0-informational)

## Overview

Padhaku-Core follows [Semantic Versioning 2.0.0](https://semver.org/) for all production releases. Every release is a deliberate, reviewable event — not an automatic side effect of merging to `main`. This document defines the end-to-end release process, version management, tagging conventions, and hotfix release procedures.

---

## 1. Semantic Versioning

```
MAJOR.MINOR.PATCH
  │      │     └── Bug fixes, non-breaking changes
  │      └──────── New backwards-compatible features
  └─────────────── Breaking changes (API, schema, contract)
```

| Change Type | Version Bump | Example |
|---|---|---|
| Breaking API or schema change | `MAJOR` | `1.0.0` → `2.0.0` |
| New agent, new route, new feature | `MINOR` | `1.2.0` → `1.3.0` |
| Bug fix, security patch, docs | `PATCH` | `1.3.0` → `1.3.1` |

Pre-release identifiers: `1.3.0-rc.1`, `1.3.0-beta.2`

---

## 2. Version File Location

The canonical version is stored in `package.json` at the repository root. It is the single source of truth.

```json
{
  "name": "padhaku-core",
  "version": "1.3.0"
}
```

No other file should hardcode the version string. The version is injected at build time via `wrangler.toml` vars or a build-time constant.

---

## 3. Standard Release Process

```
develop ──► release/v1.3.0 ──► main ──► tag v1.3.0 ──► deploy
                │
                └── (RC testing period)
```

### Step-by-Step

| Step | Action | Owner |
|---|---|---|
| 1 | Create `release/vX.Y.Z` branch from `develop` | Release Manager |
| 2 | Bump version in `package.json` | Release Manager |
| 3 | Update `CHANGELOG.md` (see §5) | Release Manager |
| 4 | Open PR: `release/vX.Y.Z` → `main` | Release Manager |
| 5 | Tag the RC: `git tag v1.3.0-rc.1` | CI (automated) |
| 6 | Deploy RC to staging for validation | QA / Team |
| 7 | Approval from 2 maintainers on the PR | Maintainers |
| 8 | Merge to `main` via merge commit | Release Manager |
| 9 | Tag `main` with `v1.3.0` | CI (automated) |
| 10 | Back-merge `main` into `develop` | CI (automated) |
| 11 | Create GitHub Release (see §6) | CI (automated) |
| 12 | Production deployment triggered | GitHub Actions |

---

## 4. Release Checklist

Before merging a release branch to `main`, confirm all items are complete:

- [ ] All targeted issues and PRs are merged to `develop`
- [ ] `package.json` version bumped correctly
- [ ] `CHANGELOG.md` updated with release notes
- [ ] TypeScript compilation passes: `pnpm typecheck`
- [ ] All tests pass: `pnpm test`
- [ ] Bundle size is within limits (< 1 MB for Workers)
- [ ] RC deployed to staging and manually verified
- [ ] No known `P0` or `P1` issues open against this release
- [ ] PR approved by 2 maintainers
- [ ] Commit is GPG-signed

---

## 5. CHANGELOG.md Requirements

Every release must update `CHANGELOG.md` at the repository root. Format follows [Keep a Changelog](https://keepachangelog.com/).

```markdown
## [1.3.0] - 2026-07-10

### Added
- Adaptive difficulty scoring in quiz-agent (CORE-142)
- R2 storage for uploaded reading materials (CORE-155)

### Fixed
- NULL correct_index crash in D1 quiz_questions table (CORE-201)

### Changed
- Hono upgraded from 4.5.0 to 4.6.0

### Breaking Changes
- None
```

An empty or missing CHANGELOG update will block the release PR from merging.

---

## 6. Tag Naming & GitHub Releases

### Tag Format

```bash
v{MAJOR}.{MINOR}.{PATCH}         # Production: v1.3.0
v{MAJOR}.{MINOR}.{PATCH}-rc.{N}  # Release candidate: v1.3.0-rc.1
```

Tags are created by the CI pipeline automatically on merge to `main`. Manual tagging is not permitted (prevents duplicate or malformed tags).

### GitHub Release

The CI pipeline creates a GitHub Release for every production tag with:
- Auto-generated release notes from merged PR titles
- The CHANGELOG section for this version
- A link to the Cloudflare Workers deployment

---

## 7. Hotfix Release Process

Hotfixes bypass the standard release cycle. They go directly to `main`.

```
1. Branch from main: hotfix/CORE-999-critical-auth-bypass
2. Apply fix, bump PATCH version in package.json
3. Update CHANGELOG.md with a [HOTFIX] entry
4. PR to main — requires 1 maintainer approval minimum
5. Merge to main → CI auto-tags (e.g., v1.3.1)
6. Verify production deployment
7. Back-merge main into develop immediately
```

> [!CAUTION]
> Never skip the back-merge step. A hotfix not merged back into `develop` will be overwritten at the next standard release.

---

## Related Documents

- [Branch Strategy](./branch-strategy.md)
- [Commit Conventions](./commit-conventions.md)
- [Dependency Policy](./dependency-policy.md)

## References

- [Semantic Versioning 2.0.0](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [Cloudflare Workers Deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/)
