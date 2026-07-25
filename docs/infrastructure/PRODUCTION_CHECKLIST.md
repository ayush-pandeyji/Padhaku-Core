# Production Readiness & Release Checklist

This checklist represents the final quality gates required before declaring the `padhaku-core-api` Worker fully ready for public production traffic.

---

## 🔒 1. Security & Hardening Check
- [ ] **Secrets Audit**: Verify that no secrets (`JWT_SECRET`, `GEMINI_API_KEY`, `RESEND_API_KEY`, etc.) are committed in `wrangler.jsonc` or source code.
- [ ] **CORS Settings**: CORS origins must lock down staging and production domains (`*.padhakuportal.in`). No wildcard `*` allowed in production.
- [ ] **Security Headers**: HSTS, X-Content-Type-Options, X-Frame-Options, and Referrer-Policy must be verified in the response headers.
- [ ] **WAF Rate Limiting**: Configure a 100 req/10s per-IP limit on `/v1/*` in the Cloudflare WAF dashboard to prevent brute-force attacks.
- [ ] **Transform Rules**: Enable a header modification rule to add `CF-Edge-Request-ID` to request headers.

---

## ⚙️ 2. Infrastructure & Bindings Check
- [ ] **D1 Database**: Staging and production databases have applied all 18 schema migrations cleanly.
- [ ] **R2 Buckets**: Production buckets exist and lifecycle policies are set (e.g. log cleanups).
- [ ] **KV Caching**: Cache namespaces mapped correctly for fast lookup of sessions and search configurations.
- [ ] **Queue Provisioning**: Cloudflare Queues are fully provisioned and consumers bound.
- [ ] **Service Bindings**: Service bindings (`HERMES_SERVICE`, `SEARCH_SERVICE`) are configured and linked to their respective Workers.
- [ ] **Smart Placement**: Smart placement is enabled (`placement: { mode: "smart" }`) for low-latency routing.

---

## 📈 3. Observability & SRE Verification
- [ ] **Health Checks**: Verify response status code `200` on the `/health` liveness endpoint.
- [ ] **Readiness Check**: Verify that `/ready` returns all systems (`d1_database`, `r2_storage`, `kv_namespace`, `gemini_api`) as `ok`.
- [ ] **Tail Logs**: Connect live log tailing to ensure no exception noise:
  ```bash
  npx wrangler tail --env production
  ```
- [ ] **Logpush Integration**: Set up Logpush to stream Worker logs to Datadog or S3.
- [ ] **Analytics Engine**: Confirm `padhaku_analytics_production` dataset is active and writing telemetry datapoints.
