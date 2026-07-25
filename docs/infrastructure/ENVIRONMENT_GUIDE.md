# Environment Configuration Guide

This guide details the separation of variables, bindings, and custom domains across the Development, Staging, and Production tiers of the `padhaku-core-api` Gateway.

---

## 📊 Environment Configurations Matrix

| Attribute / Resource | Development (Local Dev) | Staging (`env.staging`) | Production (`env.production`) |
| :--- | :--- | :--- | :--- |
| **Worker Name** | `padhaku-core-api` | `padhaku-core-api-staging` | `padhaku-core-api-production` |
| **Custom Domain** | `http://localhost:8787` | `api-staging.padhakuportal.in` | `api.padhakuportal.in` |
| **Environment Variable** | `ENVIRONMENT="development"` | `ENVIRONMENT="staging"` | `ENVIRONMENT="production"` |
| **Hermes API Link** | `http://localhost:8080` | `https://staging-hermes.padhakuportal.in` | `https://hermes.padhakuportal.in` |
| **Search Engine Provider** | `d1` | `d1` | `d1` |
| **D1 Database ID** | `ed9a9d88-3569-4f6d-8dc4-7dab851c7f3b` | `31a46810-ffbf-4ca5-8cd9-c9ae3f4c36f6` | `b7d5f12d-1004-487a-be01-b04953797a15` |
| **R2 Storage Bucket** | `padhaku-bucket` | `padhaku-bucket-staging` | `padhaku-bucket-production` |
| **KV Core ID** | `2eea0518cdf7419095b3a84ef52bfcdf` | `80268a62ab0c47e39b8b6f5885d2a14f` | `8770136e123540449094904aba163b5f` |
| **KV Search Cache ID** | `e478ce813fa14a1f8a55ea48c495aad9` | `e850508de45141189a5670f913f85db4` | `7ece7e10ff174ac0b45e3b2e22f3b1db` |

---

## 🔒 Resource Isolation Principle

1. **Database Isolation**: D1 staging and production databases are fully separated. Staging runs tests and migrations before production deployment.
2. **Object Isolation**: Staging uploads cannot overwrite production assets. Buckets are isolated.
3. **Cache Invalidation**: Cache namespacing ensures staging performance tests do not invalidate production caches or leak user sessions.

---

## 🚦 Routing and Request Lifecycle

1. **DNS resolution**: Custom domains `api.padhakuportal.in` resolve via Cloudflare proxy (orange-clouded).
2. **SSL/TLS**: SSL terminates at Cloudflare's edge using high-strength certificates before proxying the requests to the Worker runtime.
3. **Route Rules**:
   * Staging Worker runs on `api-staging.padhakuportal.in/*` routes.
   * Production Worker runs on `api.padhakuportal.in/*` routes.
