---
name: 🐛 Bug Report
about: Report a reproducible bug or unexpected behavior in Padhaku-Core
title: "[BUG] "
labels: ["bug", "needs-triage"]
assignees: ["ayush-pandeyji"]
---

<!--
  Thank you for taking the time to report a bug!
  Please fill out this template as completely as possible.
  Incomplete reports may be closed without investigation.

  Before submitting:
  ✓ Search existing issues: https://github.com/ayush-pandeyji/Padhaku-Core/issues
  ✓ Check the documentation: https://github.com/ayush-pandeyji/Padhaku-Core/docs
  ✓ Ensure you are on the latest version
-->

## 🐛 Bug Description

<!-- A clear and concise description of what the bug is. -->
<!-- Example: "The Hermes agent fails to initialize when GEMINI_API_KEY is set via wrangler secret" -->

> _Describe the bug here._

---

## 🔁 Steps to Reproduce

<!-- Provide a precise, numbered list of steps to consistently reproduce the bug. -->
<!-- The more specific, the faster we can fix it. -->

1. 
2. 
3. 
4. 

**Minimal reproducible example (if applicable):**

```typescript
// Paste the smallest possible code that reproduces the issue
```

---

## ✅ Expected Behavior

<!-- What did you expect to happen? -->

> _Describe what you expected to see._

---

## ❌ Actual Behavior

<!-- What actually happened? Be specific — include error messages, wrong output, etc. -->

> _Describe what actually happened._

---

## 🖥️ Environment

<!-- Please complete all fields. This is critical for reproducing the bug. -->

| Field                    | Value                                          |
|--------------------------|------------------------------------------------|
| **OS / Platform**        | <!-- e.g. Windows 11, macOS 14.5, Ubuntu 22.04 --> |
| **Node.js Version**      | <!-- `node --version` -->                      |
| **npm Version**          | <!-- `npm --version` -->                       |
| **Wrangler Version**     | <!-- `wrangler --version` -->                  |
| **Worker Name**          | <!-- e.g. padhaku-api, padhaku-agents -->      |
| **Deployment Target**    | <!-- Local (wrangler dev) / Cloudflare (deployed) --> |
| **Cloudflare Account Type** | <!-- Free / Pro / Business / Enterprise --> |
| **Hono Version**         | <!-- check package.json -->                    |

---

## 📋 Logs / Error Messages

<!-- Paste any relevant log output, error stack traces, or console messages below. -->
<!-- Use `wrangler tail` for deployed Worker logs. Remove any sensitive data before pasting. -->

```
# Paste logs or error messages here
```

**Browser console errors (if applicable):**

```
# Paste browser console errors here
```

---

## 🤔 Possible Cause

<!-- Optional: If you have a hypothesis about what's causing the bug, share it here. -->
<!-- Even an educated guess can save significant debugging time. -->

> _e.g., "This might be related to the KV binding not being initialized before the route handler fires."_

---

## 📎 Additional Context

<!-- Any other context about the problem: -->
<!-- - Screenshots or screen recordings -->
<!-- - Related issues or PRs -->
<!-- - Relevant sections of wrangler.toml (redact secrets!) -->
<!-- - Workarounds you've found -->

<details>
<summary>Relevant <code>wrangler.toml</code> excerpt (redact secrets!)</summary>

```toml
# Paste relevant wrangler.toml sections here
```

</details>

<details>
<summary>Relevant environment variables (names only, no values!)</summary>

```
# List the names of relevant env vars set, e.g.:
# GEMINI_API_KEY=<redacted>
# HERMES_CONFIG=<redacted>
```

</details>
