# Cloudflare Pages — Padhaku-Core

![Pages](https://img.shields.io/badge/Service-Cloudflare_Pages-F38020?style=flat-square&logo=cloudflare)
![SSR](https://img.shields.io/badge/Rendering-SSR_+_SSG-6366F1?style=flat-square)
![GitHub](https://img.shields.io/badge/Deploy-GitHub_Actions-181717?style=flat-square&logo=github)

## Overview

Cloudflare Pages hosts the two primary frontend applications of the Padhaku ecosystem: **Padhaku Portal** (the main learner and educator interface) and **Padhaku Juniors** (the children's learning interface). Pages provides a Git-integrated deployment pipeline, global CDN distribution, and support for Pages Functions — enabling edge-side rendering without a separate Worker deployment.

---

## Hosted Applications

| Project Name | Cloudflare Pages Project | Target Audience |
|---|---|---|
| `padhaku-portal` | `padhaku-portal` | Students, educators, administrators |
| `padhaku-juniors` | `padhaku-juniors` | Young learners (ages 6–12) |

---

## Pages Functions

Pages Functions enable server-side logic at the edge without a separate Worker. Functions are co-located with the frontend in the `functions/` directory and share the Pages deployment lifecycle.

```
padhaku-portal/
├── public/           # Static assets
├── src/              # React/framework source
├── functions/        # Pages Functions (edge handlers)
│   ├── api/
│   │   ├── auth/
│   │   │   └── [[route]].ts   # Auth endpoints proxied to core API
│   │   └── user/
│   │       └── [[route]].ts   # User-context SSR data
│   └── _middleware.ts          # Edge middleware (auth checks, redirects)
└── package.json
```

### Pages Functions vs Workers for API Routes

| Concern | Pages Functions | Workers (Core API) |
|---|---|---|
| Frontend-collocated routes | ✅ Best fit | ❌ Separate deployment |
| Heavy business logic | ❌ Keep thin | ✅ Best fit |
| D1 / KV / R2 bindings | ✅ Supported | ✅ Supported |
| Independent scaling | ❌ Tied to Pages deploy | ✅ Independent |
| Complex AI agent logic | ❌ Avoid here | ✅ Best fit |

> [!IMPORTANT]
> Pages Functions should remain **thin proxies and middleware**. All business logic, AI agent calls, and database operations must route through the `padhaku-core-api` Worker. Pages Functions handle authentication, redirects, and lightweight SSR data fetching only.

---

## Build Configuration

### Padhaku Portal

```toml
# pages.toml (conceptual — configured in Cloudflare Dashboard)
[build]
  command       = "pnpm build"
  output_dir    = ".output/public"

[build.environment]
  NODE_VERSION  = "20"
  PNPM_VERSION  = "9"
```

In the Cloudflare Pages dashboard, the following settings apply:

| Setting | Value |
|---|---|
| Build command | `pnpm build` |
| Build output directory | `.output/public` or `dist` |
| Root directory | `apps/portal` (monorepo) |
| Node.js version | 20 |

---

## Custom Domains

| Project | Production Domain | Preview Domain Pattern |
|---|---|---|
| Padhaku Portal | `www.padhaku.com` / `padhaku.com` | `{branch}.padhaku-portal.pages.dev` |
| Padhaku Juniors | `juniors.padhaku.com` | `{branch}.padhaku-juniors.pages.dev` |

Custom domains are configured under **Workers & Pages → Project → Custom domains** in the Cloudflare dashboard. DNS records are automatically provisioned when the domain's zone is managed by Cloudflare.

---

## Environment Variables in Pages

Pages environment variables are managed per-environment (Production / Preview) in the dashboard or via Wrangler:

```bash
# Set a production environment variable
wrangler pages secret put API_BASE_URL --project-name padhaku-portal

# List all secrets
wrangler pages secret list --project-name padhaku-portal
```

| Variable | Value (Production) | Purpose |
|---|---|---|
| `API_BASE_URL` | `https://api.padhaku.com` | Core API endpoint for SSR fetches |
| `PUBLIC_GEMINI_ENDPOINT` | AI Gateway URL | Client-side Gemini calls via AI Gateway |
| `ENVIRONMENT` | `production` | Runtime environment flag |

> [!CAUTION]
> Never store secrets (API keys, database IDs, JWT secrets) in Pages environment variables that are exposed to the browser. Use `wrangler pages secret put` for server-side secrets only. Variables prefixed with `PUBLIC_` or `VITE_` are typically bundled into the client JavaScript.

---

## Deployment from GitHub

Pages integrates natively with GitHub for automatic deployments:

| Trigger | Deployment Target | Notes |
|---|---|---|
| Push to `main` | Production | Auto-deploys after CI passes |
| Push to `staging` | Preview (staging alias) | Staging alias promoted manually |
| Pull Request opened | Preview (branch alias) | Unique URL per PR for review |

### Deployment Flow

```
GitHub Push → Pages Build (Cloudflare CI) → Deploy to CDN → Purge Cache
```

Build logs are visible in the Cloudflare Pages dashboard under **Deployments**. Failed builds do not replace the live deployment.

---

## Preview Deployments

Every branch and pull request gets an isolated preview URL:

```
https://{commit-hash}.padhaku-portal.pages.dev
https://{branch-name}.padhaku-portal.pages.dev
```

Preview deployments use **Preview** environment variables and bindings, not production. They are ideal for QA review and stakeholder demos before merging.

---

## Related Documents

- [Workers Documentation](./workers.md)
- [Bindings Reference](./bindings.md)
- [Environment Management](./environment-management.md)
- [Deployment Strategy](./deployment-strategy.md)

---

## References

- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages/)
- [Pages Functions](https://developers.cloudflare.com/pages/functions/)
- [Pages Build Configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Pages Custom Domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
