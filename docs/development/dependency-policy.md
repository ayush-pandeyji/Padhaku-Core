# Dependency Policy

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Runtime](https://img.shields.io/badge/runtime-Cloudflare%20Workers-orange)

## Overview

Cloudflare Workers imposes a **1 MB compressed bundle size limit** and runs in a V8 isolate — not Node.js. Every dependency added to Padhaku-Core must be evaluated against these hard constraints. This policy defines how to assess, approve, and maintain dependencies across the repository.

---

## 1. Minimal Dependencies Philosophy

Dependencies are liabilities. Each package added to the repository:

- Increases bundle size and cold-start time
- Introduces a new attack surface for supply chain exploits
- Creates future upgrade debt
- May rely on Node.js APIs unavailable in Workers

The default answer to "should we add this dependency?" is **no**. The burden of proof is on the proposer to justify the addition.

---

## 2. Evaluation Criteria

Before proposing a new dependency, the proposer must answer all of the following:

| Criterion | Question to Answer |
|---|---|
| **Bundle size** | What is the minified + gzipped size? Is it under 50 KB? |
| **Workers compatibility** | Does it use only Web APIs (fetch, URL, crypto, etc.)? Does it avoid `fs`, `http`, `net`, `os`? |
| **Tree-shaking** | Does it have ESM exports and support dead-code elimination? |
| **Maintenance** | Was it updated in the last 12 months? Does it have an active maintainer? |
| **Security history** | Has it had critical CVEs? Check `npm audit` and Snyk. |
| **Adoption** | Is it widely used (> 100K weekly downloads) or at least well-regarded in its niche? |
| **Alternatives** | Can this be implemented in < 50 lines of native code instead? |

---

## 3. Approved Dependency Categories

These packages are pre-approved for use in Padhaku-Core:

| Package | Category | Justification |
|---|---|---|
| `hono` | Web framework | Workers-native, zero Node.js dependencies, tiny bundle |
| `zod` | Schema validation | Tree-shakeable, no Node.js deps, type inference |
| `date-fns` | Date utilities | Modular ESM exports, no Node.js deps, widely adopted |
| `@cloudflare/workers-types` | Type definitions (devDep only) | Official Cloudflare types; zero runtime bundle impact |
| `wrangler` | CLI tooling (devDep only) | Official Cloudflare deployment tool |
| `vitest` | Testing (devDep only) | Fast, ESM-native, Workers-compatible via `@cloudflare/vitest-pool-workers` |
| `typescript` | Compiler (devDep only) | Core language toolchain |

---

## 4. Banned Dependency Categories

The following categories of dependencies are **prohibited** from appearing in `dependencies` or `devDependencies` when they affect the runtime bundle:

| Category | Examples | Reason |
|---|---|---|
| Node.js built-in wrappers | `node-fetch`, `form-data`, `buffer` | Workers has native equivalents; these add dead weight |
| Node.js filesystem access | Anything using `fs`, `path`, `os` | Not available in V8 isolate |
| Full HTTP servers | `express`, `fastify`, `koa` | Not compatible with Workers request model |
| Native addons | Any package with `.node` bindings | Cannot execute in V8 isolate |
| Heavy cryptography | `node-forge`, `bcrypt` | Use `SubtleCrypto` (Web Crypto API) instead |
| Large data processing | `lodash` (full), `moment.js` | Bundle size; native alternatives exist |

> [!WARNING]
> Installing a banned dependency — even transitively — that inflates the bundle beyond 1 MB will fail the CI bundle size check and block the PR.

---

## 5. Dependency Review Process

New runtime dependencies require **formal review**:

1. **Propose** — Open a GitHub Issue with the template `[dep-request]`. Include the evaluation criteria answers from §2.
2. **Review** — Two maintainers must approve the issue before the dependency is added.
3. **Add** — Open a PR with only the dependency change and a minimal integration test.
4. **Verify** — CI reports bundle size delta. Must remain under 1 MB total.
5. **Document** — Add the dependency to the Approved list in this document.

For `devDependencies` that have zero runtime bundle impact, a single maintainer approval via PR review is sufficient.

---

## 6. Dependabot Configuration

Padhaku-Core uses GitHub Dependabot for automated security and version updates. Configuration lives at `.github/dependabot.yml`.

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
      - "chore"
    ignore:
      # Major version bumps require manual review
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
```

Dependabot PRs for minor/patch updates are auto-merged if CI passes. Major version bumps require manual review and a migration entry in the PR description.

---

## 7. Lock File Policy

| Rule | Detail |
|---|---|
| **Package manager** | `pnpm` is the only permitted package manager |
| **Lock file** | `pnpm-lock.yaml` must always be committed |
| **Lock file mutations** | Only allowed via `pnpm install`, `pnpm add`, `pnpm remove` |
| **CI enforcement** | `pnpm install --frozen-lockfile` is used in all CI jobs |
| **Manual edits** | Editing `pnpm-lock.yaml` by hand is prohibited |

Using `npm` or `yarn` in this repository will cause CI failures due to lock file conflicts.

---

## Related Documents

- [Coding Standards](./coding-standards.md)
- [Release Strategy](./release-strategy.md)
- [Branch Strategy](./branch-strategy.md)

## References

- [Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers Compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)
- [pnpm Documentation](https://pnpm.io/)
- [GitHub Dependabot](https://docs.github.com/en/code-security/dependabot)
