# ADR-0006: Google Gemini as the Primary LLM Provider

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | ai, llm, gemini, google, content-generation, multimodal |

---

## Context

Padhaku-Core is an AI-first educational platform (see [ADR-0010](0010-ai-first-architecture.md)). At its core, the platform uses large language models to generate educational content: practice questions, topic summaries, flashcards, quiz sets, concept explanations, and personalised study plans. These AI capabilities are not peripheral features — they are the primary value proposition of the platform.

The Hermes agent framework (see [ADR-0007](0007-hermes-agent.md)) orchestrates 19+ specialised AI agents, each of which makes LLM calls to generate or evaluate content. The platform's LLM usage patterns include:

- **High-volume generation** — batch generation of thousands of practice questions per subject
- **Low-latency interactive generation** — real-time quiz generation and concept explanation during student study sessions
- **Multimodal inputs** — processing images of handwritten notes, textbook pages, diagrams, and past exam papers
- **Long-context understanding** — analysing full textbook chapters, syllabus PDFs, and extended student conversations
- **Indian educational context** — understanding CBSE, NCERT, JEE, NEET syllabi, Indian academic terminology, and vernacular-English mixed content

The LLM provider selection directly impacts generation quality, cost, latency, and the platform's ability to serve Indian students effectively.

---

## Problem Statement

The team needed to select an LLM provider that:

- **Delivers high-quality educational content** in Indian academic contexts (CBSE, NCERT, JEE, NEET)
- **Supports multimodal inputs** — images of textbook pages, handwritten notes, and diagrams must be processable
- **Has a generous free tier** — early-stage development and prototyping must be cost-free
- **Provides competitive per-token pricing** — high-volume question generation must be economically viable
- **Supports long context windows** — full textbook chapters and syllabus documents can be 100K+ tokens
- **Has a stable, well-documented API** — the Hermes agent framework integrates deeply with the LLM API; it must be stable and versioned
- **Runs reliably from Cloudflare Workers** — LLM API calls are made via the `fetch` API from Workers; the provider must support HTTPS-based API calls

---

## Decision

**We will use Google Gemini (gemini-1.5-pro and gemini-1.5-flash) as the primary LLM provider for all Padhaku-Core AI agents and content generation pipelines.**

Google Gemini is selected as the primary LLM. Two model tiers are used based on the task:

| Model | Use Case | Context Window | Speed |
|-------|---------|---------------|-------|
| `gemini-1.5-flash` | High-volume question generation, real-time quiz creation, short explanations, classification | 1M tokens | Fast |
| `gemini-1.5-pro` | Deep content analysis, long-form note generation, complex reasoning, syllabus processing | 1M tokens | Standard |

The Gemini API is called from Hermes agent Workers using the `@google/generative-ai` SDK (or the Gemini REST API via `fetch` in Workers environments where the SDK is not available).

API keys are stored as Cloudflare Workers secrets (`wrangler secret put GEMINI_API_KEY`) and accessed via `c.env.GEMINI_API_KEY` in Worker context.

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **OpenAI GPT-4o / GPT-4 Turbo** | Market leader, excellent general performance, strong ecosystem, GPT-4V multimodal | No free tier at production level; higher per-token cost; 128K context window (smaller than Gemini's 1M); data residency concerns for Indian user data |
| **Anthropic Claude 3 Sonnet / Opus** | Strong reasoning, long context (200K), constitutional AI safety | No free API tier; per-token pricing is higher; multimodal is less mature than Gemini; limited Indian educational corpus representation |
| **Meta LLaMA 3 (self-hosted)** | Open source, no per-token cost, full data control | Requires GPU infrastructure (incompatible with serverless Workers architecture); operational overhead; multimodal not as capable in smaller variants |
| **Mistral Large** | European provider, GDPR-friendly, competitive pricing | Weaker multilingual and Indian educational context understanding; smaller ecosystem; multimodal not available |
| **Cloudflare Workers AI** | Native to Cloudflare ecosystem, Workers binding, free tier | Smaller models with lower capability; not suitable for complex content generation; limited model selection |

---

## Consequences

### Positive

- **1M token context window** — Gemini 1.5 Pro and Flash support 1 million token contexts, enabling full textbook chapters, complete past paper sets, and extended conversation histories to be processed in a single API call
- **Multimodal capability** — Gemini natively accepts image, text, audio, and video inputs; processing scanned textbook pages, handwritten notes, and diagram images is supported without a separate OCR pipeline
- **Indian educational context** — Gemini's training corpus includes substantial Indian academic content; CBSE, NCERT, JEE, and NEET terminology is well-understood
- **Generous free tier** — Google AI Studio provides a free tier (rate-limited) sufficient for all development, prototyping, and early production workloads
- **Gemini Flash speed** — `gemini-1.5-flash` delivers high-throughput generation at low latency, making real-time quiz generation during student sessions viable
- **Streaming support** — Gemini API supports server-sent event streaming, enabling token-by-token response delivery for a responsive user experience
- **Structured output (JSON mode)** — Gemini supports `responseMimeType: "application/json"` for deterministic JSON output, simplifying agent output parsing
- **Google ecosystem alignment** — Gemini integrates naturally with other Google services (Vertex AI, Cloud Storage) for future enterprise deployment scenarios

### Negative

- **Vendor dependency** — deep integration with the Gemini API (SDK, JSON mode, streaming format) creates switching friction if migrating to another LLM provider
- **Rate limiting** — the free tier imposes strict RPM/TPM limits; high-volume batch generation jobs must implement rate limiting, retry logic, and queue-based throttling
- **Hallucination risk** — like all LLMs, Gemini can generate factually incorrect content; all AI-generated educational content must pass through a validation agent before publication
- **API latency variability** — Gemini API latency can vary under high load; time-sensitive user-facing features must have timeout and fallback handling

### Risks

- **Model deprecation** — Google deprecates model versions; a model version lifecycle strategy (pinned versions + migration timeline tracking) must be maintained
- **Cost at scale** — while the free tier is generous, high-volume production usage (millions of questions generated per month) will incur significant API costs; cost monitoring and budget alerts are required
- **Data privacy** — content sent to Gemini API is processed by Google; for sensitive user data, privacy-preserving prompting (no PII in prompts) must be enforced

---

## Future Impact

- All Hermes agents will abstract LLM calls through a `GeminiProvider` interface, allowing future addition of a secondary provider (e.g., Claude for fallback) without agent code changes
- **Model routing** — a model router will select between `gemini-1.5-flash` and `gemini-1.5-pro` based on task complexity, token count, and cost budget
- **Prompt versioning** — all agent prompts will be versioned in the repository; prompt changes will be treated as schema changes with backward compatibility guarantees
- **Evaluation pipelines** — automated evaluations comparing Gemini model versions will run before upgrading to new model releases
- **Vertex AI migration path** — for enterprise or large-institution deployments, Gemini via Vertex AI (with VPC Service Controls and data residency guarantees) is the migration path

---

## References

- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [Gemini Models Overview](https://ai.google.dev/models/gemini)
- [Gemini API Pricing](https://ai.google.dev/pricing)
- [Google AI Studio](https://aistudio.google.com/)
- [Gemini Structured Output (JSON Mode)](https://ai.google.dev/docs/structured_output)
- [Gemini Streaming API](https://ai.google.dev/docs/streaming)
- [@google/generative-ai SDK](https://www.npmjs.com/package/@google/generative-ai)

---

*Related ADRs: [ADR-0007 — Hermes Agent Framework](0007-hermes-agent.md) · [ADR-0010 — AI-First Architecture](0010-ai-first-architecture.md)*
*[← Back to ADR Index](README.md)*
