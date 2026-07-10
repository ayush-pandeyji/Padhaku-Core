# AI Principles — Padhaku-Core

> AI is a capability, not a magic box. Every AI output that reaches a student must be earned by rigorous prompt engineering, validated by structured output contracts, and backed by a graceful fallback when the model fails.

---

## Overview

Padhaku-Core is an AI-First education platform. Gemini AI, orchestrated by the Hermes agent framework, powers content summarisation, quiz generation, personalised feedback, and learning path recommendations. The quality, safety, and reliability of these AI capabilities directly affect the learning outcomes of students.

These principles define how AI is integrated, operated, and governed within Padhaku-Core. They apply to every AI model call, every prompt, every agent, and every AI-generated output that reaches production. They are not aspirational guidelines — they are operational requirements.

---

## Principles

### P1: Model Agnosticism

**Statement**: All AI integrations must be implemented against an abstract `AIProvider` interface. No business logic, agent, or service may have a direct compile-time dependency on the Gemini SDK or any other specific AI provider library.

**Rationale**: The AI model landscape is evolving rapidly. Gemini Flash and Pro are the current primary models, but Padhaku-Core must be able to swap, supplement, or fall over to alternative providers (Claude, GPT-4, Mistral, self-hosted models) without rewriting agents or business logic. Model agnosticism is an architectural guarantee, not a future aspiration.

**In Practice**:
```typescript
// The contract — defined in /src/interfaces/ai-provider.ts
interface AIProvider {
  generate(request: AIGenerateRequest): Promise<AIGenerateResponse>
  generateStructured<T>(request: AIStructuredRequest<T>): Promise<T>
  embedText(text: string): Promise<number[]>
}

// Gemini implementation — /src/providers/gemini.provider.ts
class GeminiProvider implements AIProvider { ... }

// Claude implementation (future) — /src/providers/claude.provider.ts
class ClaudeProvider implements AIProvider { ... }

// Hermes agent depends on the interface, not the implementation
class ContentSummarizerAgent {
  constructor(private readonly ai: AIProvider) {}
}
```

- The `AIProvider` implementation is injected via Hono context or Hermes dependency injection — never imported directly inside an agent
- Provider selection is controlled by a Cloudflare KV feature flag — switching providers does not require code deployment
- New provider implementations are accepted in PRs without touching any existing agent code

**Anti-pattern**:
- `import { GoogleGenerativeAI } from '@google/generative-ai'` inside an agent or service file
- Model-specific parameters (Gemini-specific safety settings, model names) hardcoded in business logic

---

### P2: Prompt Versioning

**Statement**: Every prompt used in production must be version-controlled, named, and stored in the `/src/prompts/` directory. Inline prompt strings in code are forbidden in production paths.

**Rationale**: Prompts are programs. A change to a prompt can silently alter the quality, tone, safety, or structure of AI outputs in ways that may not be obvious without systematic comparison. Versioning prompts allows regression testing, A/B evaluation, controlled rollout of prompt changes, and rollback when a new prompt underperforms.

**In Practice**:
- Prompts are stored as TypeScript template functions: `/src/prompts/content-summarize.prompt.ts`
- Each prompt file exports a versioned prompt builder: `buildSummarizePrompt(v: '1.0' | '1.1', context: PromptContext): string`
- Prompt versions are never deleted — deprecated versions are marked and kept for rollback capability
- Prompt changes require a prompt evaluation report (sample outputs before and after) in the PR description
- The active prompt version per agent is controlled via a Cloudflare KV configuration key

**Prompt File Convention**:
```typescript
// /src/prompts/content-summarize.prompt.ts
export const CONTENT_SUMMARIZE_PROMPT_VERSION = '1.2.0' as const

export function buildContentSummarizePrompt(context: {
  content: string
  targetGrade: string
  language: 'en' | 'hi'
}): string {
  return `You are an expert educational content summarizer for ${context.targetGrade} students...`
}
```

**Anti-pattern**:
- `const prompt = \`Summarize this: ${content}\`` inline in a route handler
- Editing an existing prompt version in-place without creating a new version

---

### P3: Structured Outputs Only

**Statement**: All AI model responses consumed by Padhaku-Core must be in a structured format (JSON) validated against a Zod schema before any downstream use. Free-form text responses are not used programmatically.

**Rationale**: Language models are probabilistic — they can and do produce unexpected output formats, even when instructed otherwise. Trusting unvalidated AI output in business logic creates fragile systems that fail unpredictably in production. Structured output validation is the contract enforcement layer between the AI model and the rest of the system.

**In Practice**:
- All AI requests use Gemini's structured output / JSON mode with an explicit schema
- Zod schemas are defined for every AI response type in `/src/schemas/ai-responses/`
- The `AIProvider.generateStructured<T>()` method validates output against the schema and throws `AIOutputValidationError` on failure
- No AI response field is accessed without type-safe schema validation

**Example**:
```typescript
// Schema defined once, reused everywhere
const QuizQuestionSchema = z.object({
  question: z.string().min(10),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(20),
})

// Validated at the boundary — never trust raw AI output
const quiz = await ai.generateStructured({
  prompt: buildQuizPrompt(content),
  schema: QuizQuestionSchema,
})
// quiz is now fully typed as z.infer<typeof QuizQuestionSchema>
```

**Anti-pattern**:
- `const result = await ai.generate(prompt)` followed by `JSON.parse(result.text)` without schema validation
- Accessing `result.choices[0].message.content` and regex-parsing it for structured data

---

### P4: Human-in-the-Loop for High-Stakes Decisions

**Statement**: AI-generated outputs that affect high-stakes student decisions — final grades, course completions, learning pathway changes, disability accommodations — must be reviewed by a human educator before being applied.

**Rationale**: No AI model is infallible. In education, errors in high-stakes outputs have real consequences for students' academic trajectories and wellbeing. Human oversight is not a concession that AI is untrustworthy — it is a recognition that the consequences of error are asymmetric and that educator expertise is irreplaceable in critical decisions.

**In Practice**:
- High-stakes actions are tagged with `requiresHumanReview: true` in the agent output schema
- The Hermes agent framework routes these outputs to a human review queue before applying them
- The Padhaku-Admin dashboard provides a review interface where educators approve, modify, or reject AI recommendations
- AI-suggested grade adjustments are surfaced as "recommendations" — never applied automatically
- Audit logs record every human approval or rejection of an AI recommendation, with the reviewer's identity and timestamp

**High-Stakes Decision Categories**:

| Category | Reason for Human Review |
|---|---|
| Final grade assignment | Permanent academic record impact |
| Course completion certification | Credential integrity |
| Special needs accommodation flags | Legal and ethical sensitivity |
| Expulsion or suspension recommendations | Severe consequence for the student |
| Learning disability identification | Requires professional assessment |

**Anti-pattern**:
- Automatically applying an AI-generated grade without any human review step
- Using human review only as a post-hoc audit, after the AI decision has already been applied

---

### P5: Content Safety Gates

**Statement**: All AI-generated content that will be presented to students must pass through a content safety evaluation before delivery. Unsafe content is rejected and logged — never served.

**Rationale**: Padhaku-Core serves students of all ages, including minors. AI models, despite safety training, can produce inappropriate, harmful, or misleading content. A content safety gate at the point of generation is the last line of defence before content reaches students.

**In Practice**:
- Gemini's built-in safety settings are configured at maximum sensitivity for student-facing content generation
- All generated content passes through a secondary safety validator (Gemini safety classifications API) before storage or delivery
- Content that fails safety validation is rejected, and an alert is sent to the platform safety team
- Safety rejections are logged with the prompt, output, and failure reason for audit and prompt improvement
- Content safety thresholds are configurable per content category — educational content has different thresholds than open-ended Q&A

**Safety Configuration**:
```typescript
const STUDENT_CONTENT_SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_LOW_AND_ABOVE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
] as const
```

**Anti-pattern**:
- Disabling safety settings to "get better outputs" for student-facing content
- Serving AI content to students without any safety evaluation because "it's just a summarisation"

---

### P6: Rate Limit Awareness

**Statement**: All AI model calls must respect provider rate limits through client-side throttling, exponential backoff with jitter, and request queuing. Raw API calls without rate limit handling are forbidden in production.

**Rationale**: Gemini API rate limits are enforced per-minute and per-day. An unthrottled spike of student activity (e.g., an exam period where 500 students simultaneously request AI feedback) can exhaust rate limits instantly, causing all AI features to fail for all students for the remainder of the rate limit window.

**In Practice**:
- The `AIProvider` implementation wraps all Gemini API calls with a rate limiter (Cloudflare KV-backed token bucket)
- Failed requests due to rate limiting (`429`) are retried with exponential backoff: 1s, 2s, 4s, 8s, max 3 retries
- Jitter (random 0-500ms offset) is added to retry delays to prevent thundering herd after rate limit windows reset
- AI request queuing via Cloudflare Queues is used for non-realtime workloads (batch content generation, offline report generation)
- Rate limit headroom is monitored — alerts fire when consumed rate limit exceeds 80% of the daily budget

**Anti-pattern**:
- Calling the Gemini API in a tight loop without any backoff on `429` responses
- Assuming that because an API call succeeded in development (low traffic) it will succeed in production (high concurrency)

---

### P7: Cost Optimisation — Tiered Model Usage

**Statement**: AI model selection must be based on the complexity requirements of the task. High-cost models (Gemini Pro) are reserved for tasks that genuinely require their capabilities. Lower-cost models (Gemini Flash) are used for all other tasks.

**Rationale**: Unconstrained use of the most capable model for every task is economically unsustainable and technically unnecessary. A content summarisation for a single student's reading does not require the same model as generating a comprehensive curriculum plan for an entire school district.

**In Practice**:

| Task Category | Model | Justification |
|---|---|---|
| Content summarisation (draft) | Gemini Flash | Speed over quality — student iterates |
| Quiz question generation | Gemini Flash | Well-defined structure, low creativity needed |
| Learning path recommendation | Gemini Pro | Complex multi-factor reasoning required |
| Essay feedback (detailed) | Gemini Pro | Nuanced language understanding required |
| Batch content indexing | Gemini Flash | High volume, cost-sensitive workload |
| Curriculum design assistance | Gemini Pro | Strategic, high-stakes educator tool |

- Model selection is configurable per agent type via Cloudflare KV — switching models does not require code deployment
- AI cost metrics (tokens consumed, model distribution, cost per student) are tracked in the observability dashboard
- Monthly AI budget thresholds trigger alerts and automatic throttling to lower-cost models when exceeded

**Anti-pattern**:
- Using Gemini Pro for every single AI call regardless of task complexity
- Optimising solely for cost by using Flash for all tasks, including those that require Pro-level reasoning

---

### P8: Graceful Degradation on AI Failure

**Statement**: Every AI-powered feature must have a defined fallback behaviour that provides a degraded but functional experience when the AI provider is unavailable, rate-limited, or returning invalid outputs.

**Rationale**: AI provider outages happen. Rate limits are hit. Network latency spikes. If the entire platform becomes non-functional when the AI pipeline fails, students lose access to their learning materials during the exact moments (exam preparation, live sessions) when they need them most.

**In Practice**:
- Content summaries fall back to the first 500 characters of the original content with a banner indicating "AI summary unavailable"
- Quiz generation falls back to a pre-generated question bank stored in D1
- Learning path recommendations fall back to the default sequential curriculum order
- All fallback behaviours are documented in the agent specification and tested in integration tests with a mocked AI provider that returns errors
- The Hermes agent framework wraps all AI calls in a `withFallback(primaryFn, fallbackFn)` utility

**Fallback Pattern**:
```typescript
const summary = await withAIFallback(
  () => ai.generateStructured({ prompt, schema: SummarySchema }),
  () => extractFallbackSummary(content.text),  // Deterministic fallback
  { logReason: true, alertThreshold: 5 }        // Alert after 5 consecutive failures
)
```

**Anti-pattern**:
- Returning a `500 Internal Server Error` to a student because the AI model returned a `503`
- Having no fallback for AI features and treating AI availability as 100% guaranteed

---

### P9: No AI Hallucinations in Production Without Validation

**Statement**: AI-generated factual claims — dates, names, statistics, citations, historical facts — must not reach students without a validation step. AI models must not be the sole source of factual content in Padhaku-Core.

**Rationale**: Language models hallucinate. They confidently produce false information that is indistinguishable in form from accurate information. In an education platform, a hallucinated historical fact, an incorrect scientific claim, or a fabricated citation can directly harm students' learning and erode trust in the platform.

**In Practice**:
- AI is used to format, summarise, and explain content — not to generate original factual claims
- All factual content originates from verified sources (educator-uploaded materials, accredited content providers) stored in R2/D1
- When AI is used to generate explanatory content, the source material is explicitly provided in the prompt context and the AI is constrained to summarising that source
- AI-generated content that includes specific facts, dates, or citations is flagged for educator review before student delivery
- Retrieval-Augmented Generation (RAG) is the mandatory pattern for factual AI responses — the AI retrieves, it does not fabricate

**Anti-pattern**:
- Asking an AI model "What are the key events of the Indian independence movement?" and serving the raw response to students
- Using AI to generate "sample exam questions" with factual answers without verifying the answers against a trusted source

---

## AI Decision Authority Matrix

| Decision Type | AI Role | Human Role |
|---|---|---|
| Content summarisation | Generate | Optional review |
| Quiz question creation | Generate options | Educator review before publishing |
| Student grade suggestion | Recommend | Educator approves/overrides |
| Learning path adjustment | Recommend | Student or educator confirms |
| Content safety evaluation | Gate | Platform safety team reviews rejections |
| Curriculum design | Assist | Educator owns the final design |
| Student disciplinary flag | Detect pattern | Administrator must act |

---

## Enforcement

| Mechanism | Scope | Tooling |
|---|---|---|
| **TypeScript interface** | `AIProvider` abstraction enforced at compile time | `tsc --noEmit` in CI |
| **Zod validation** | All AI responses validated before use | Runtime — throws `AIOutputValidationError` |
| **Prompt snapshot tests** | Prompt changes require snapshot review | Vitest snapshot testing |
| **Cost monitoring** | Daily token budget tracked and alerted | Cloudflare Workers Analytics + custom dashboard |
| **Safety gate tests** | Safety rejection paths tested in integration suite | Vitest + mocked AI provider |
| **Human review queue** | High-stakes AI outputs routed to educator queue | Hermes framework + Admin dashboard |

---

## Related Documents

- [Architecture Principles](./architecture-principles.md)
- [Security Principles](./security-principles.md)
- [Engineering Principles](./engineering-principles.md)
- [Hermes Agent Framework](../architecture/hermes-agent-framework.md)
- [AI Provider Adapters](../architecture/ai-providers.md)
- [Prompt Library](../agents/prompts/README.md)
- [Content Safety Policy](../policies/content-safety.md)
