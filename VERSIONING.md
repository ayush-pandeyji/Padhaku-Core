# Versioning Policy and Release Workflow

This document defines the Semantic Versioning policy, version numbering
rules, and release guidelines for **Padhaku-Core**.

---

## 1. Semantic Versioning Standards

We strictly follow [Semantic Versioning 2.0.0 (SemVer)](https://semver.org/)
for all infrastructure, configuration schemas, API contracts, prompt formats,
and utilities:

```text
MAJOR.MINOR.PATCH
```

- **MAJOR** version bumps occur when you make incompatible API, schema, or
  system prompt contract changes.
- **MINOR** version bumps occur when you add functionality or new agents in a
  backwards-compatible manner.
- **PATCH** version bumps occur when you make backwards-compatible bug fixes or
  minor documentation changes.

### Versioning Core Assets

1. **API Contracts**: Documented in `docs/api-contract.md`. If a payload schema
   changes in a way that breaks compatibility with Padhaku Portal or Padhaku
   Juniors, the MAJOR version must be incremented.
2. **AI Prompts**: When system prompts under `prompts/` undergo structural
   adjustments that modify generated output formats, it is treated as a
   MINOR or MAJOR version bump.
3. **Data Schemas**: Modifications to shared structures in `schemas/` must
   increment version tags within the schema files and bump the repository tag
   accordingly.

---

## 2. Pre-release and Release Tags

To facilitate staging validation and verification:

- **Alpha releases** (`vX.Y.Z-alpha.N`): Internally deployed to developer
  sandbox environments.
- **Beta releases** (`vX.Y.Z-beta.N`): Deployed to staging and connected to
  Padhaku Portal Staging.
- **Release Candidates** (`vX.Y.Z-rc.N`): Final staging validation prior to
  production deployment.

---

## 3. Release Workflow

```text
[develop] ──> Create release branch [release/vX.Y.Z] ──> QA/Staging ──> Merge [main] & [develop]
```

1. **Prepare Release**: Create a branch `release/vX.Y.Z` from `develop`.
2. **Version Bump**: Update version tags in configuration schemas, documentation,
   and the release changelog.
3. **QA Testing**: Trigger staging deployment. Perform regression testing of
   all Padhaku Ecosystem products against the release candidate.
4. **Merge to Main**: Merge `release/vX.Y.Z` into `main` and tag as `vX.Y.Z`.
5. **Backmerge**: Merge `release/vX.Y.Z` back into `develop` to ensure any
   release adjustments are synchronized.
6. **Publish Changelog**: Generate release notes describing enhancements, fixed
   bugs, and breaking changes.
