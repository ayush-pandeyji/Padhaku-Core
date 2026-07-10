# Security Policy

> **Padhaku-Core** takes the security of our platform and our users' data seriously.
> We appreciate the efforts of security researchers and our community in keeping Padhaku-Core safe.

---

## 🛡️ Supported Versions

Only the versions listed below currently receive active security patches. We strongly recommend always running the latest stable release.

| Version | Support Status         | End of Life    |
|---------|------------------------|----------------|
| `v1.x`  | ✅ **Active Support**  | Not yet set    |
| `v0.x`  | ❌ No longer supported | 2025-01-01     |

> If you are on an unsupported version, please upgrade to `v1.x` before reporting a vulnerability.

---

## 📬 Reporting a Vulnerability

**Please do NOT disclose security vulnerabilities publicly** (e.g., via GitHub Issues, Discussions, or social media) before a fix has been released. Public disclosure of unpatched vulnerabilities puts all users at risk.

### How to Report

Send a detailed email to:

**📧 [security@padhaku.com](mailto:security@padhaku.com)**

Please include the following in your report:

- **Summary** — A clear, concise description of the vulnerability
- **Severity** — Your assessment (Critical / High / Medium / Low) and CVSS score if available
- **Affected Component(s)** — Which part of Padhaku-Core is affected (e.g., Auth middleware, Hermes agent, R2 integration)
- **Steps to Reproduce** — A precise, numbered list of steps to trigger the vulnerability
- **Proof of Concept** — Code, screenshots, or video demonstrating the issue (if possible)
- **Impact** — What an attacker could achieve by exploiting this vulnerability
- **Suggested Fix** — Your recommended remediation approach (optional but appreciated)

### Response SLA

| Milestone                        | Target Timeline            |
|----------------------------------|----------------------------|
| **Acknowledgement of report**    | Within **48 hours**        |
| **Initial triage and assessment**| Within **5 business days** |
| **Status update to reporter**    | Every **7 days** until resolved |
| **Patch released**               | Depends on severity (see below) |

### Patch Timeline by Severity

| Severity     | Target Patch Release |
|--------------|----------------------|
| Critical     | ≤ 7 days             |
| High         | ≤ 14 days            |
| Medium       | ≤ 30 days            |
| Low          | Next scheduled release |

---

## 🔄 Security Vulnerability Process

```
Reporter                Padhaku Security Team          Engineering
   │                           │                           │
   │──── Email Report ─────────▶│                           │
   │                           │── Acknowledge (48h) ──────▶│
   │                           │                           │
   │                           │◀── Triage & Severity ─────│
   │◀─── Status Update ────────│                           │
   │                           │── Develop Fix ────────────▶│
   │                           │◀── Fix Ready ─────────────│
   │                           │── Internal Validation ────▶│
   │                           │◀── Validated ─────────────│
   │◀─── Draft Advisory ───────│                           │
   │──── Review & Approve ─────▶│                           │
   │                           │── Release Patch ──────────▶│
   │                           │── Public Disclosure ───────▶ (CVE / Advisory)
   │◀─── Attribution / Thanks ─│                           │
```

### Phases in Detail

1. **Report** — Researcher submits a vulnerability report via `security@padhaku.com`.
2. **Triage** — Security team assesses severity, scope, and reproducibility within 5 business days.
3. **Fix** — Engineering develops and validates a patch in a private branch.
4. **Disclosure** — A coordinated disclosure is made after the patch ships. A CVE may be requested if applicable. Reporters are credited unless they opt out.

---

## 🎯 Scope

The following are considered **in-scope** for security reports:

### In-Scope Components

| Component                | Description                                              |
|--------------------------|----------------------------------------------------------|
| **Cloudflare Workers**   | Worker logic, routing, middleware, authentication        |
| **Hermes Agent System**  | Agent orchestration, prompt injection, data leakage      |
| **Gemini AI Integration**| Prompt injection, response manipulation, data exposure   |
| **D1 Database**          | SQL injection (via Hono/D1 bindings), unauthorized access |
| **R2 Storage**           | Unauthorized object access, bucket misconfiguration      |
| **KV Store**             | Unauthorized key access, cache poisoning                 |
| **Authentication**       | Auth bypass, session hijacking, privilege escalation     |
| **API Endpoints**        | Unauthorized access, IDOR, rate-limit bypass             |

---

## 🚫 Out of Scope

The following are **not** considered security vulnerabilities for this project:

- **Intentional Features** — Behaviors that are documented and work as designed
- **Social Engineering** — Attacks requiring manipulation of Padhaku team members
- **Physical Security** — Physical access to infrastructure
- **Third-Party Dependencies** — Vulnerabilities in upstream packages not directly caused by our integration (please report those to the respective maintainers)
- **Cloudflare Platform Vulnerabilities** — Report these directly to [Cloudflare's security team](https://www.cloudflare.com/disclosure/)
- **Self-XSS** — Attacks that require a victim to deliberately execute malicious code in their own browser
- **Rate Limiting / DoS** — Volumetric attacks against the Cloudflare layer
- **Missing HTTP headers** — If not exploitable in a documented scenario
- **Theoretical vulnerabilities** — Without a concrete proof of concept

---

## 🔐 Security Best Practices for Contributors

All contributors to Padhaku-Core are expected to follow these security practices:

### Secrets & Credentials

- **Never commit secrets** — API keys, tokens, passwords, or connection strings must **never** appear in source code
- Use `wrangler secret put` for Worker secrets and environment variables
- Add `.env` and `.dev.vars` to `.gitignore`
- Rotate any accidentally committed secret immediately

### Code Security

- **Validate all inputs** — Validate and sanitize all user-supplied data before processing
- **Principle of Least Privilege** — Workers and bindings should only have the permissions they need
- **Avoid `eval()` and `Function()`** — Dynamic code execution is prohibited
- **Content Security Policy** — All Pages deployments must include appropriate CSP headers
- **Dependency Hygiene** — Review new dependencies for known CVEs before adding them; prefer minimal, audited packages

### AI-Specific Security (Gemini / Hermes)

- **Prompt Injection Mitigation** — Always sanitize and bound user inputs before passing to AI models
- **Output Validation** — Never trust AI-generated output that will be executed as code or used in privileged operations
- **Data Minimization** — Do not include sensitive PII or user data in prompts unless strictly necessary and documented
- **Context Isolation** — Ensure agent sessions are isolated and cannot bleed context across users

### Dependency Management

- Keep dependencies up to date using Dependabot (configured in this repository)
- Run `npm audit` before each release
- Pin major versions in `package.json` and review lockfile changes in PRs

---

## 🏆 Recognition

We believe in recognizing security researchers who help keep Padhaku-Core secure.

Researchers who responsibly disclose valid, **in-scope** security vulnerabilities will be:

- Listed in our **Security Hall of Fame** (unless they prefer to remain anonymous)
- Acknowledged in the release notes / security advisory for the patch
- Sent a personal thank-you from the Padhaku team

> **Note:** Padhaku-Core does not currently offer a monetary bug bounty program. This may change in future versions.

---

## 📚 References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [OWASP LLM Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/)
- [CVE Program](https://www.cve.org/)
- [GitHub Security Advisories](https://docs.github.com/en/code-security/security-advisories)
- [Cloudflare Security Disclosure](https://www.cloudflare.com/disclosure/)
- [NIST NVD](https://nvd.nist.gov/)

---

*Last updated: July 2026 · Maintained by the Padhaku Security Team*
