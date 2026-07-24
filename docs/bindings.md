# Cloudflare Workers Bindings & Configuration

Padhaku-Core Worker relies on standard Cloudflare resources bound via `wrangler.jsonc`.

## Resources
- **D1Database (DB)**: Primary SQL store for quizzes, questions, and analytics logs.
- **KVNamespace (KV)**: Shared key-value storage used for CacheManager and rate-limiting sliding windows.
- **R2Bucket (BUCKET)**: Object store for original PDFs and backup markdown social posts / study guides.
- **Queue (SEARCH_ANALYTICS_QUEUE)**: Decoupled pipeline for logging search and AI usage events asynchronously.

## Secrets
- **JWT_SECRET**: Encrypting Hono authentication cookies and headers.
- **GEMINI_API_KEY**: Standard authorization credential used to authenticate calls with Google Gemini API endpoints.
