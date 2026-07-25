# Support

> Need help with **Padhaku-Core**? You're in the right place.
> This document outlines all the ways to get support, what to include in
> your requests, and answers to the most common questions.

---

## 📖 Documentation First

Before reaching out, please consult the available documentation — your
answer may already be there:

| Resource | Description |
| ---------- | ------------- |
| [README](./README.md) | Project overview, quickstart, and architecture |
| [docs/](./docs/) | In-depth guides, API references, and ADRs |
| [CONTRIBUTING](./CONTRIBUTING.md) | How to contribute to the project |
| [CHANGELOG](./CHANGELOG.md) | Version history and release notes |
| [SECURITY](./SECURITY.md) | How to report security vulnerabilities |

---

## 💬 Ways to Get Help

### 1. GitHub Discussions (Preferred)

For questions, general help, ideas, and community conversation:

**🔗 [github.com/ayush-pandeyji/Padhaku-Core/discussions](https://github.com/ayush-pandeyji/Padhaku-Core/discussions)**

Use the following discussion categories:

| Category | When to Use |
| ---------- | ------------- |
| **Q&A** | You have a question and want an answer |
| **Ideas** | Suggest a feature or improvement |
| **Show and Tell** | Share something you built with Padhaku-Core |
| **General** | Anything that doesn't fit the above |

### 2. GitHub Issues

For confirmed bugs and actionable feature requests only — **not** for
general questions:

**🔗 [github.com/ayush-pandeyji/Padhaku-Core/issues](https://github.com/ayush-pandeyji/Padhaku-Core/issues)**

Use the appropriate issue template:

- 🐛 **Bug Report** — Something is broken
- ✨ **Feature Request** — You want a new capability
- 📝 **Documentation** — Something in the docs is missing, wrong, or unclear
- ❓ **Question** — A technical question (prefer Discussions instead)

### 3. Email Support

For non-public inquiries, enterprise support, or private matters:

**📧 [support@padhaku.com](mailto:support@padhaku.com)**

> Please use GitHub Issues or Discussions for technical questions. Email
> support is intended for enterprise or private communication only.

---

## 📋 What to Include in a Support Request

Whether you're opening an issue or starting a discussion, including the
following information helps us resolve your request much faster:

```text
1. What are you trying to accomplish? (Goal / use case)
2. What did you try? (Steps you took)
3. What happened? (Actual behavior / error)
4. What did you expect to happen? (Expected behavior)
5. Environment:
   - Worker name(s)
   - Wrangler version (`wrangler --version`)
   - Node.js version (`node --version`)
   - OS and platform
   - Relevant `wrangler.toml` or config snippets (redact secrets!)
6. Logs or error messages (in a code block)
```

> ⚠️ **Never include secrets, API keys, or tokens in your support requests.**

---

## ⏱️ Response Time Expectations

| Channel | Expected Response Time |
| --------- | ---------------------- |
| GitHub Discussions (Q&A) | 1–3 business days |
| GitHub Issues (Bug) | 2–5 business days |
| GitHub Issues (Feature Request) | 1–2 weeks (triaged in next sprint) |
| Email Support | 2–4 business days |

> Response times are best-effort. Padhaku-Core is currently maintained by
> a small core team. Community members are encouraged to help answer
> questions in Discussions.

---

## 🤝 Community Guidelines

All participants in Padhaku-Core's community — in Issues, Discussions, PRs,
and email — are expected to follow our community standards:

- **Be respectful** — Treat everyone with kindness and professionalism
- **Be constructive** — Critique ideas, not people; offer suggestions
  alongside concerns
- **Be specific** — Vague reports are hard to act on; provide details
- **Be patient** — Maintainers are humans with limited time
- **Search first** — Check existing issues and discussions before opening
  a new one
- **Stay on topic** — Keep conversations relevant to Padhaku-Core

Violations of these guidelines may result in removal from the community.
See our [Code of Conduct](./CODE_OF_CONDUCT.md) for full details.

---

## ❓ Frequently Asked Questions

### Q1: How do I set up Padhaku-Core locally for the first time?

**A:** Follow these steps:

```bash
# 1. Clone the repository
git clone https://github.com/ayush-pandeyji/Padhaku-Core.git
cd Padhaku-Core

# 2. Install dependencies
npm install

# 3. Configure your local environment
cp .dev.vars.example .dev.vars
# Edit .dev.vars with your Cloudflare account details and API keys

# 4. Start the development server
npm run dev
# or: wrangler dev
```

See the [README Quickstart](./README.md#quickstart) for the full guide.

---

### Q2: How do I add a new Hermes agent?

**A:** Hermes agents are defined in the `src/agents/` directory. To add
a new agent:

1. Create a new file: `src/agents/your-agent.ts`
2. Extend the base `HermesAgent` class and implement the required `run()`
   and `describe()` methods
3. Register the agent in `src/agents/index.ts`
4. Add the agent's schema in `src/schemas/`

Refer to the [Agent Architecture docs](./docs/architecture/agents.md) for
detailed guidance.

---

### Q3: My Cloudflare Worker is deployed but returning 500 errors. How do I debug?

**A:** Start with the following steps:

1. **Check Worker logs** — Run `wrangler tail` to stream live logs from
   your deployed Worker
2. **Check D1 migrations** — Ensure all migrations have been applied:
   `wrangler d1 migrations apply <DB_NAME> --remote`
3. **Check KV / R2 bindings** — Verify that bindings in `wrangler.toml`
   match what's configured in your Cloudflare dashboard
4. **Check secrets** — Run `wrangler secret list` to confirm all required
   secrets are set
5. **Review the Cloudflare dashboard** — Check the **Workers & Pages**
   section for error metrics and log history

---

### Q4: How do I configure Gemini AI for my environment?

**A:** Gemini AI integration requires a Google AI API key. Set it as a
Worker secret:

```bash
wrangler secret put GEMINI_API_KEY
# Paste your key when prompted
```

For local development, add it to your `.dev.vars` file:

```env
GEMINI_API_KEY=your_api_key_here
```

Then reference it in your Worker via `env.GEMINI_API_KEY`. See the
[AI Integration guide](./docs/guides/gemini-integration.md) for model
configuration options.

---

### Q5: How do I run D1 database migrations?

**A:** Padhaku-Core uses Cloudflare D1 for its database layer. To manage
migrations:

```bash
# Apply migrations locally (development)
wrangler d1 migrations apply <DB_NAME>

# Apply migrations to production
wrangler d1 migrations apply <DB_NAME> --remote

# Create a new migration
wrangler d1 migrations create <DB_NAME> <migration-name>

# List applied migrations
wrangler d1 migrations list <DB_NAME>
```

Migration files are located in `migrations/`. Always review migration SQL
carefully before applying to production.

---

### Q6: How do I report a security vulnerability?

**A:** **Do not open a public GitHub Issue for security vulnerabilities.**
Instead, email us directly at **[security@padhaku.com](mailto:security@padhaku.com)**
with a detailed description of the issue. We aim to respond within 48 hours.
See [SECURITY.md](./SECURITY.md) for the full responsible disclosure policy
and process.

---

### Q7: Can I use Padhaku-Core for my own educational platform?

**A:** Padhaku-Core is a **private** repository. Usage is governed by the
license terms in [LICENSE](./LICENSE). If you are interested in using
Padhaku-Core's technology for your own platform, contact us at
**[hello@padhaku.com](mailto:hello@padhaku.com)** to discuss licensing
or collaboration options.

---

## 🔗 Additional Resources

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Hono Framework Documentation](https://hono.dev/)
- [Wrangler CLI Documentation](https://developers.cloudflare.com/workers/wrangler/)
- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [Google Gemini API Documentation](https://ai.google.dev/docs)

---

Last updated: July 2026 · Maintained by the Padhaku-Core team
