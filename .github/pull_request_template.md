<!--
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  Padhaku-Core — Pull Request                                                │
  │                                                                             │
  │  Thank you for contributing! Please fill out this template carefully.       │
  │  Incomplete PRs may be returned for revision before review begins.          │
  │                                                                             │
  │  Before submitting, ensure:                                                 │
  │  ✓ Your branch is rebased against the latest `main`                        │
  │  ✓ All CI checks are passing                                               │
  │  ✓ You have reviewed the diff yourself                                      │
  │  ✓ Secrets, tokens, and credentials are NOT included                        │
  └─────────────────────────────────────────────────────────────────────────────┘
-->

## 📦 PR Type

<!-- Check the ONE primary type that best describes this PR. -->

- [ ] ✨ **feat** — New feature or capability
- [ ] 🐛 **fix** — Bug fix
- [ ] 📝 **docs** — Documentation changes only
- [ ] ♻️ **refactor** — Code restructuring (no functional change)
- [ ] ⚡ **perf** — Performance improvement
- [ ] 🧹 **chore** — Maintenance, dependency updates, tooling
- [ ] 🧪 **test** — Adding or updating tests
- [ ] 🔒 **security** — Security fix or hardening
- [ ] 🚀 **ci** — CI/CD pipeline changes

---

## 📋 Summary

<!-- Write a clear, concise description of what this PR does and WHY. -->
<!-- Focus on the "why" — the code itself shows the "what". -->

> _Describe the change and its motivation in 2–5 sentences._

---

## 🔗 Related Issues

<!-- Link all related issues. Use GitHub keywords to auto-close them on merge. -->
<!-- Docs: https://docs.github.com/en/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue -->

- Closes #
- Relates to #
- Part of #

---

## 🔀 Changes Made

<!-- List the key changes introduced by this PR. Be specific. -->
<!-- Group related changes together for clarity. -->

**Core changes:**
- 
- 

**Supporting changes:**
- 
- 

**Files changed (notable):**
- `src/` — 
- `docs/` — 
- `.github/` — 

---

## 🧪 Testing Done

<!-- Describe how you tested your changes. Be thorough. -->
<!-- What scenarios did you test? What edge cases did you cover? -->

**Manual testing:**
- [ ] Tested locally with `wrangler dev`
- [ ] Tested against a deployed preview Worker
- [ ] Verified the fix against the original bug report / issue

**Test scenarios covered:**

| Scenario | Expected Result | ✅ Pass / ❌ Fail |
|----------|-----------------|------------------|
| | | |
| | | |

**Automated tests:**
- [ ] Existing tests pass (`npm test`)
- [ ] New tests added for this change
- [ ] No tests needed (explain why): ___________

---

## ✅ Contributor Checklist

<!-- Complete ALL applicable items before requesting review. -->
<!-- Mark items N/A with a comment if they genuinely do not apply. -->

### Code Quality
- [ ] Code follows the existing style and conventions of this project
- [ ] No dead code, commented-out blocks, or debug statements left in
- [ ] No `console.log` / `console.error` left in production paths (use structured logging)
- [ ] TypeScript types are correct — no unnecessary `any` types introduced

### Schema & Validation
- [ ] Zod schemas updated if data structures changed
- [ ] Input validation added for any new user-facing endpoints
- [ ] API response types updated in relevant type definition files

### Documentation
- [ ] README updated (if setup steps, config, or usage changed)
- [ ] Inline code comments added for complex logic
- [ ] JSDoc added for new public functions and exported types
- [ ] Relevant docs in `docs/` updated or created
- [ ] CHANGELOG updated with a concise entry under the correct version header

### Architecture & Design
- [ ] An ADR (Architecture Decision Record) created in `docs/adr/` if this introduces an architectural decision
- [ ] No new external dependencies added without prior discussion (or this PR explains the rationale)
- [ ] New dependencies reviewed for security vulnerabilities (`npm audit`)

### Security
- [ ] No secrets, tokens, API keys, or credentials committed
- [ ] All user inputs are validated and sanitized
- [ ] AI prompt inputs are sanitized (no prompt injection surface introduced)
- [ ] No sensitive data logged or exposed in error messages
- [ ] New endpoints are behind appropriate authentication/authorization

### CI/CD
- [ ] All CI checks are green (linting, type-check, tests, build)
- [ ] `wrangler deploy --dry-run` succeeds (if Worker code changed)
- [ ] Migrations created and tested if D1 schema changed

---

## 📸 Screenshots / Recordings

<!-- If this PR includes UI changes, API response changes, or any visual output, -->
<!-- include before/after screenshots or a short screen recording. -->
<!-- Delete this section if not applicable. -->

<details>
<summary>Before</summary>

<!-- Paste screenshot or recording here -->

</details>

<details>
<summary>After</summary>

<!-- Paste screenshot or recording here -->

</details>

---

## 🚀 Deployment Notes

<!-- Describe anything that reviewers or the deployment team need to know before merging. -->
<!-- Examples: new wrangler secrets required, DB migrations to run, feature flags to set, etc. -->

- [ ] No special deployment steps required
- [ ] **New secrets required** — Run: `wrangler secret put <KEY_NAME>`
- [ ] **D1 migration required** — Run: `wrangler d1 migrations apply <DB_NAME> --remote`
- [ ] **KV namespace creation required** — Create via Cloudflare dashboard or CLI
- [ ] **R2 bucket creation required** — Create via Cloudflare dashboard or CLI
- [ ] **Environment variables to set** — List: 
- [ ] **Other** — Describe: 

---

## 🗒️ Reviewer Notes

<!-- Anything specific you want reviewers to focus on, questions you have, -->
<!-- or areas where you're uncertain and would like a second opinion. -->

> _e.g., "Please pay close attention to the token expiry logic in `src/auth/session.ts:L42–L67`. I'm not 100% sure the edge case where the token expires mid-request is handled correctly."_
