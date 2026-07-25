# Cloudflare Secrets Management Guide

Secrets are encrypted environment variables. They are not visible in the Cloudflare dashboard or wrangler configuration files, and they must never be checked into version control.

---

## 🔑 Required Secrets & Provisioning Commands

Run the following commands to provision the required secrets for both staging and production:

### 1. Primary Authentication & LLM Keys
```bash
# JWT Session Signing Key
npx wrangler secret put JWT_SECRET --env staging
npx wrangler secret put JWT_SECRET --env production

# JWT Refresh Signing Key
npx wrangler secret put JWT_REFRESH_SECRET --env staging
npx wrangler secret put JWT_REFRESH_SECRET --env production

# Gemini AI API Key
npx wrangler secret put GEMINI_API_KEY --env staging
npx wrangler secret put GEMINI_API_KEY --env production

# OpenAI API Key
npx wrangler secret put OPENAI_API_KEY --env staging
npx wrangler secret put OPENAI_API_KEY --env production
```

### 2. Integrations & Client Credentials
```bash
# Email Integration (Resend)
npx wrangler secret put RESEND_API_KEY --env staging
npx wrangler secret put RESEND_API_KEY --env production

# Google OAuth2 Client Keys
npx wrangler secret put GOOGLE_CLIENT_ID --env staging
npx wrangler secret put GOOGLE_CLIENT_ID --env production
npx wrangler secret put GOOGLE_CLIENT_SECRET --env staging
npx wrangler secret put GOOGLE_CLIENT_SECRET --env production
npx wrangler secret put GOOGLE_APPLICATION_CREDENTIALS --env staging
npx wrangler secret put GOOGLE_APPLICATION_CREDENTIALS --env production
```

### 3. Core System & Security Keys
```bash
# Search & Internal Admin Management API Keys
npx wrangler secret put SEARCH_API_KEY --env staging
npx wrangler secret put SEARCH_API_KEY --env production
npx wrangler secret put ADMIN_API_KEY --env staging
npx wrangler secret put ADMIN_API_KEY --env production

# Webhook verification signature secret
npx wrangler secret put WEBHOOK_SECRET --env staging
npx wrangler secret put WEBHOOK_SECRET --env production

# Data encryption & Session secrets
npx wrangler secret put ENCRYPTION_KEY --env staging
npx wrangler secret put ENCRYPTION_KEY --env production
npx wrangler secret put SESSION_SECRET --env staging
npx wrangler secret put SESSION_SECRET --env production
```

---

## 🔒 Production Secrets Checklist

* [ ] Secrets must never be stored or committed inside [wrangler.jsonc](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/wrangler.jsonc).
* [ ] Verify all secret values are updated in the cloud dashboard before performing a major deployment.
* [ ] Rotate `JWT_SECRET` and `ENCRYPTION_KEY` at least once every 90 days to prevent compromise.
* [ ] Dev values in `.dev.vars` must never mirror production credentials.
