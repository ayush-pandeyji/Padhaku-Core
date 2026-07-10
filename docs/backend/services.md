# Service Layer Design

![Pattern](https://img.shields.io/badge/pattern-Clean_Architecture-6C63FF)
![Language](https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white)
![Status](https://img.shields.io/badge/status-Blueprint-yellow)

## Overview

The service layer is the **core of Padhaku-Core's business logic**. Services are the innermost application layer that contains all rules, workflows, and decisions that define what the platform does — independently of how data is stored or how requests arrive.

This document defines service responsibilities, naming conventions, method patterns, dependency management, and a complete inventory of all planned services.

---

## Service Layer Responsibility

Services enforce a strict responsibility contract:

| Services ARE responsible for | Services are NOT responsible for |
|---|---|
| Business rule enforcement | HTTP request/response handling |
| Orchestrating repository calls | Database query construction |
| Coordinating multiple domains | Reading from `Request` objects |
| Calling external APIs (Gemini) | Setting HTTP headers or status codes |
| Domain-level error creation | File I/O or direct storage access |
| Data transformation and enrichment | Authentication or rate limiting |
| Workflow state management | CORS or logging |

> [!IMPORTANT]
> A service method must be callable from a unit test with zero HTTP or database infrastructure. If a service method cannot be tested this way, its responsibility boundary has been violated.

---

## Service Naming Convention

Services follow a **domain-noun + `Service` suffix** pattern. The service name reflects the business domain it governs, not the data store or API it uses:

| Domain | Service Class Name |
|---|---|
| Content management | `ContentService` |
| User management | `UserService` |
| Agent pipeline | `PipelineService` |
| Knowledge graph | `KnowledgeService` |
| Assessment (quizzes/flashcards) | `AssessmentService` |
| Platform administration | `PlatformService` |
| AI model interaction | `AIService` |
| Authentication workflows | `AuthService` |
| Notification delivery | `NotificationService` |

---

## Service Method Patterns

### Async by Default

All service methods are `async` and return `Promise<T>`. Synchronous service methods are permitted only for pure transformations with no I/O.

### Result Type Pattern

Service methods return a typed result or throw a typed domain error. The `Result<T, E>` type is used explicitly for operations where partial success or known failure modes must be handled by the caller without exception flow.

```
// Method signature pattern:
async createQuiz(input: CreateQuizInput): Promise<Quiz>

// For operations with known failure paths:
async generateFlashcards(input: GenerateInput): Promise<Result<FlashcardDeck, GenerationError>>
```

The `Result<T, E>` type encodes either a success value or a typed error without throwing:

```
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E }
```

### Error Throwing Convention

For most service methods, **throwing typed domain errors** is preferred over returning `Result` types. Domain errors are classes that extend a base `DomainError` and carry a `code`, `message`, and optional `statusCode`:

| Domain Error Class | Thrown When |
|---|---|
| `NotFoundError` | A requested entity does not exist |
| `ConflictError` | A create operation would violate uniqueness |
| `ValidationError` | Business-level validation fails (beyond Zod) |
| `ForbiddenError` | Business rule denies the operation (not auth) |
| `ExternalServiceError` | Gemini, Hermes, or other external API fails |
| `QuotaExceededError` | User has exceeded their plan's usage quota |

### Input/Output Types

Service methods accept **typed input objects** (not raw HTTP body objects, not Zod schema types directly). Input types are defined in `src/types/domain/` and may be derived from Zod schema inference — but the service layer imports from the types folder, not from the schemas folder.

---

## Service Dependencies

Services receive their dependencies via **constructor injection** at startup (see [dependency-injection.md](./dependency-injection.md)). A service may depend on:

- **Repositories** (for data access, via interface)
- **Other services** (for cross-domain operations, carefully)
- **`AIService`** (for Gemini API calls)
- **External HTTP clients** (for Hermes or third-party APIs)

### Dependency Rules

1. A service may depend on repositories in its own domain.
2. A service may call **other services** in other domains — but only through the other service's public interface, never through the other service's repository.
3. Circular service dependencies are forbidden.
4. `AIService` is a shared service that any domain service may depend on.

---

## Shared Services vs Domain Services

| Category | Description | Examples |
|---|---|---|
| **Domain Services** | Encapsulate logic for a specific business domain | `ContentService`, `UserService`, `AssessmentService` |
| **Shared Services** | Provide cross-cutting capabilities to multiple domain services | `AIService`, `NotificationService`, `AuthService` |

Shared services live in `src/services/` alongside domain services. They must not import from domain services (to avoid circular dependencies). Domain services may import shared services.

---

## AI Service

`AIService` is a dedicated **wrapper service** around Google Gemini via the Cloudflare AI Gateway. It is not a domain service — it is a shared infrastructure service that provides a clean, typed interface for AI capabilities.

### AIService Responsibilities

| Method | Purpose |
|---|---|
| `generateText(prompt, options)` | Freeform text generation |
| `generateStructured<T>(prompt, schema, options)` | Structured JSON output constrained to a Zod schema |
| `generateEmbedding(text)` | Text embedding vector generation |
| `analyzeImage(imageUrl, prompt)` | Multimodal image analysis |
| `streamText(prompt, options)` | Streaming text generation for SSE responses |

### AIService Design Rules

1. **All Gemini calls go through `AIService`** — no other service makes direct `fetch` calls to Gemini endpoints.
2. **Rate limiting and retry logic** live in `AIService`, not in calling services.
3. **Model selection** is a configuration concern managed by `AIService`.
4. **Prompt construction** is the responsibility of the calling domain service, not `AIService`.
5. **Cost tracking** — `AIService` logs token usage per call for billing observability.

---

## Planned Service Inventory

### Domain Services

#### `ContentService`
Manages the lifecycle of raw educational content.

| Method | Responsibility |
|---|---|
| `ingestContent(input)` | Validate and store new content items; enqueue for pipeline |
| `getContentById(id, principal)` | Retrieve a content item with access control |
| `listContent(filters, pagination)` | Paginated, filtered content listing |
| `updateContentMetadata(id, updates)` | Update content attributes |
| `archiveContent(id)` | Soft-delete a content item |
| `getContentBySource(sourceId)` | Retrieve all items from a specific source |
| `linkMediaAsset(contentId, assetId)` | Associate an R2 media asset with a content item |

#### `UserService`
Manages learner profiles, preferences, and progress.

| Method | Responsibility |
|---|---|
| `getUserById(id)` | Retrieve user profile |
| `updateProfile(id, updates)` | Update name, preferences, learning goals |
| `recordProgress(userId, conceptId, score)` | Log a learning event |
| `getLearningPath(userId)` | Retrieve personalized concept sequence |
| `getUserStats(userId)` | Aggregated progress statistics |
| `deactivateUser(id)` | Soft-delete with GDPR-compliant data handling |

#### `PipelineService`
Orchestrates AI agent pipeline execution.

| Method | Responsibility |
|---|---|
| `enqueueJob(input)` | Create a pipeline job record in D1; return job ID |
| `getJobStatus(jobId)` | Retrieve current job status and progress |
| `cancelJob(jobId)` | Mark a queued or running job as cancelled |
| `listJobs(filters)` | Paginated job listing with status filters |
| `dispatchPendingJobs()` | Called by cron Worker; sends queued jobs to Hermes |
| `handleJobCallback(payload)` | Process Hermes completion webhook |
| `retryFailedJobs(maxAge)` | Re-enqueue failed jobs younger than `maxAge` |

#### `KnowledgeService`
Manages the knowledge graph and concept relationships.

| Method | Responsibility |
|---|---|
| `getConceptById(id)` | Retrieve a concept node |
| `searchConcepts(query)` | Semantic search over knowledge nodes |
| `getRelatedConcepts(id, depth)` | Graph traversal to find related nodes |
| `upsertConcept(input)` | Create or update a concept from pipeline output |
| `linkConcepts(fromId, toId, relationshipType)` | Add a typed edge to the graph |
| `getKnowledgeMapForUser(userId)` | Retrieve user-contextualized knowledge view |

#### `AssessmentService`
Manages quiz and flashcard generation, delivery, and scoring.

| Method | Responsibility |
|---|---|
| `generateQuiz(input)` | Orchestrate AI quiz generation for a concept |
| `getQuizById(id)` | Retrieve quiz with questions |
| `submitQuizAnswers(quizId, answers, userId)` | Score a submission; record progress |
| `generateFlashcardDeck(input)` | AI-powered flashcard generation |
| `getDeckById(id)` | Retrieve a flashcard deck |
| `scheduleReview(userId, deckId)` | Spaced repetition scheduling |
| `recordCardReview(userId, cardId, quality)` | Log SM-2 review quality |

#### `PlatformService`
Administrative and platform management operations.

| Method | Responsibility |
|---|---|
| `getFeatureFlag(key)` | Retrieve a feature flag value from KV |
| `setFeatureFlag(key, value)` | Update a feature flag |
| `getAuditLog(filters)` | Retrieve platform audit events |
| `getSystemMetrics()` | Aggregate platform health metrics |
| `manageUserRoles(userId, roles)` | Admin role assignment |

### Shared Services

#### `AuthService`
Handles authentication token lifecycle.

| Method | Responsibility |
|---|---|
| `signIn(credentials)` | Validate credentials; issue JWT |
| `refreshToken(refreshToken)` | Issue new access token from refresh token |
| `revokeToken(jti)` | Blocklist a JWT ID in KV |
| `validateToken(token)` | Verify and decode a JWT |
| `hashPassword(plain)` | Bcrypt-equivalent hashing (Web Crypto) |

#### `NotificationService`
Delivers notifications to users.

| Method | Responsibility |
|---|---|
| `sendEmail(to, template, data)` | Dispatch email via configured provider |
| `queueNotification(userId, payload)` | Store a notification in KV/D1 for delivery |
| `getPendingNotifications(userId)` | Retrieve queued notifications |
| `markRead(notificationId)` | Mark a notification as read |

#### `AIService`
Gemini API wrapper (described above in [AI Service](#ai-service)).

---

## Related Documents

- [Architecture Overview](./architecture.md)
- [Repositories](./repositories.md)
- [Modules](./modules.md)
- [Middleware](./middleware.md)
- [Dependency Injection](./dependency-injection.md)

---

## References

- [Hono Documentation](https://hono.dev/docs/)
- [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)
- [Google Gemini API Documentation](https://ai.google.dev/api)
- [Zod Schema Inference](https://zod.dev/#inferring-the-inferred-type)
