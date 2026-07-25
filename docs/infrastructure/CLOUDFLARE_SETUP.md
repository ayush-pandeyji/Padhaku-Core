# Cloudflare Account & Resource Provisioning Guide

This document outlines the step-by-step SRE checklist to provision all required Cloudflare resources in a new account or for a new environment.

---

## 🛠️ Step-by-Step Provisioning Checklist

### 1. D1 Databases
D1 is Cloudflare's serverless SQL database. We require separate databases per environment:
```bash
# 1. Development (Local database is emulated by default, but cloud instance can be created)
npx wrangler d1 create padhaku-db
# 2. Staging
npx wrangler d1 create padhaku-db-staging
# 3. Production
npx wrangler d1 create padhaku-db-production
```
*Take note of the output UUID for each database and copy it into the `database_id` field in [wrangler.jsonc](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/wrangler.jsonc).*

---

### 2. R2 Storage Buckets
R2 is Cloudflare's S3-compatible zero-egress cost object storage:
```bash
# 1. Development/Default
npx wrangler r2 bucket create padhaku-bucket
# 2. Staging
npx wrangler r2 bucket create padhaku-bucket-staging
# 3. Production
npx wrangler r2 bucket create padhaku-bucket-production
```

---

### 3. KV Caching Namespaces
KV namespaces are isolated across environments to prevent cache pollution:
```bash
# Development
npx wrangler kv namespace create padhaku-kv
npx wrangler kv namespace create padhaku-search-cache
npx wrangler kv namespace create padhaku-ai-cache
npx wrangler kv namespace create padhaku-session-cache
npx wrangler kv namespace create padhaku-content-cache
npx wrangler kv namespace create padhaku-prompt-cache
npx wrangler kv namespace create padhaku-workflow-cache
npx wrangler kv namespace create padhaku-notification-cache
npx wrangler kv namespace create padhaku-settings-cache

# Staging
npx wrangler kv namespace create padhaku-kv-staging
npx wrangler kv namespace create padhaku-search-cache-staging
npx wrangler kv namespace create padhaku-ai-cache-staging
npx wrangler kv namespace create padhaku-session-cache-staging
npx wrangler kv namespace create padhaku-content-cache-staging
npx wrangler kv namespace create padhaku-prompt-cache-staging
npx wrangler kv namespace create padhaku-workflow-cache-staging
npx wrangler kv namespace create padhaku-notification-cache-staging
npx wrangler kv namespace create padhaku-settings-cache-staging

# Production
npx wrangler kv namespace create padhaku-kv-production
npx wrangler kv namespace create padhaku-search-cache-production
npx wrangler kv namespace create padhaku-ai-cache-production
npx wrangler kv namespace create padhaku-session-cache-production
npx wrangler kv namespace create padhaku-content-cache-production
npx wrangler kv namespace create padhaku-prompt-cache-production
npx wrangler kv namespace create padhaku-workflow-cache-production
npx wrangler kv namespace create padhaku-notification-cache-production
npx wrangler kv namespace create padhaku-settings-cache-production
```

---

### 4. Cloudflare Queues
Cloudflare Queues enable asynchronous background message processing.

> [!IMPORTANT]
> Creating Cloudflare Queues requires a **Workers Paid Plan** subscription ($5/mo baseline).

```bash
# Development
npx wrangler queues create padhaku-ai-generation-dev
npx wrangler queues create padhaku-cms-publishing-dev
npx wrangler queues create padhaku-pdf-processing-dev
npx wrangler queues create padhaku-search-indexing-dev
npx wrangler queues create padhaku-notifications-dev
npx wrangler queues create padhaku-analytics-dev

# Staging
npx wrangler queues create padhaku-ai-generation-staging
npx wrangler queues create padhaku-cms-publishing-staging
npx wrangler queues create padhaku-pdf-processing-staging
npx wrangler queues create padhaku-search-indexing-staging
npx wrangler queues create padhaku-notifications-staging
npx wrangler queues create padhaku-analytics-staging

# Production
npx wrangler queues create padhaku-ai-generation-prod
npx wrangler queues create padhaku-cms-publishing-prod
npx wrangler queues create padhaku-pdf-processing-prod
npx wrangler queues create padhaku-search-indexing-prod
npx wrangler queues create padhaku-notifications-prod
npx wrangler queues create padhaku-analytics-prod
```

---

### 5. Custom Domain & DNS Mapping

To map the Worker to `api.padhakuportal.in` with SSL:

1. **Add DNS Record**: In your Cloudflare Dashboard, navigate to **Websites** > **padhakuportal.in** > **DNS** > **Records**.
2. **Add CNAME Record**:
   * **Type**: `CNAME`
   * **Name**: `api`
   * **Target**: `padhaku-core-api.padhakuportal.workers.dev`
   * **Proxy status**: 🟧 **Proxied**
3. **Route Association**: Go to **Workers & Pages** > **padhaku-core-api** > **Settings** > **Triggers** > **Custom Domains**, and add `api.padhakuportal.in`. Cloudflare will automatically provision SSL certificates.

---

### 6. WAF & Rate Limiting Dashboard Setup
Configure these settings inside the Cloudflare Dashboard to protect the API Gateway:

1. **Rate Limiting Rule**:
   * **Path**: `/v1/*` or `/api/v1/*`
   * **Threshold**: 100 requests per 10 seconds per IP.
   * **Action**: Block / Challenge.
2. **Transform Rules**:
   * Create a request header modification rule to inject `CF-Edge-Request-ID` to help trace requests through backend services.
3. **Logpush Setup**:
   * Navigate to **Analytics & Logs** > **Logpush** and set up a push job to stream your Worker metrics to S3 or Datadog.
