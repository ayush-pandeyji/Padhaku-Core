# Release Checklist — Padhaku-Core Quality

This document defines the step-by-step checklist that must be completed to promote code from the `develop` branch to staging, and subsequently to the production `main` branch.

---

## 1. Release Candidate Preparation (`develop` → `release-candidate`)

- [ ] **Branch Synchronization**: Ensure `develop` contains all approved feature PRs.
- [ ] **Semantic Versioning**: Determine the next version number (MAJOR.MINOR.PATCH) following [Semantic Versioning rules](file:///a:/GitHub/Padhaku-Core/docs/development/release-strategy.md).
- [ ] **Changelog Update**: Update `CHANGELOG.md` at the root, moving completed items under the new version header with the release date.
- [ ] **Create Release Branch**: Create a release branch named `release/v<version>` (e.g., `release/v1.0.0`).

---

## 2. QA & Staging Validation

- [ ] **Staging Migration**: Apply D1 database migrations to the staging environment:
  ```bash
  npx wrangler d1 migrations apply padhaku-core-db --remote --env staging
  ```
- [ ] **Staging Deploy**: Deploy the API Workers and Pages functions to staging:
  ```bash
  npx wrangler deploy --env staging
  ```
- [ ] **End-to-End Testing**: Execute automated suite tests against the staging endpoints.
- [ ] **Manual Verification**: Verify core user flows (logins, content requests, AI generations) using Postman or test dashboards.

---

## 3. Production Promotion (`release-candidate` → `main`)

- [ ] **Pull Request**: Open a PR from `release/v<version>` to `main`.
- [ ] **Code Sign-off**: Verify that all automated CI checks (linter, types, tests) are green.
- [ ] **Approve & Merge**: Squash merge the release branch into `main`.
- [ ] **Production Migration**: Apply migrations to production D1:
  ```bash
  npx wrangler d1 migrations apply padhaku-core-db --remote --env production
  ```
- [ ] **Production Deploy**: Deploy to the production Cloudflare edge:
  ```bash
  npx wrangler deploy --env production
  ```

---

## 4. Post-Release Verification

- [ ] **Health Endpoint Verification**: Query the production readiness endpoint `/health/ready` to verify database, KV, and Gemini connections.
- [ ] **Live Logs Inspection**: Monitor Cloudflare tail logs for immediate 5xx server exceptions:
  ```bash
  npx wrangler tail --env production
  ```
- [ ] **Tagging**: Create and push a signed git tag for the release version:
  ```bash
  git tag -a v1.0.0 -m "Release v1.0.0"
  git push origin v1.0.0
  ```
- [ ] **GitHub Release**: Generate the release notes on GitHub referencing the matching tag and CHANGELOG entries.
