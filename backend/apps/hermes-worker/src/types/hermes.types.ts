// src/types/hermes.types.ts
// All shared types for the Hermes AI Worker

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------

export interface HermesEnv {
  // KV Namespaces
  SESSION_CACHE: KVNamespace;
  HERMES_MEMORY: KVNamespace;

  // Optional: Service Binding back to API Gateway (for tool execution)
  API_GATEWAY?: Fetcher;

  // Configuration vars
  ENVIRONMENT: 'development' | 'staging' | 'production';
  API_GATEWAY_URL: string;
  GEMINI_MODEL: string;
  MAX_TOOL_ITERATIONS: string;
  CONVERSATION_TTL_SECONDS: string;
  MAX_CONVERSATION_TURNS: string;

  // Secrets (wrangler secrets)
  GEMINI_API_KEY: string;
  HERMES_INTERNAL_API_KEY: string; // Shared secret with API Gateway
}

// ---------------------------------------------------------------------------
// Conversation Memory
// ---------------------------------------------------------------------------

export type ConversationRole = 'user' | 'model' | 'tool';

export interface ConversationTurn {
  role: ConversationRole;
  parts: ConversationPart[];
  timestamp: string;
}

export interface ConversationPart {
  text?: string;
  functionCall?: FunctionCallPart;
  functionResponse?: FunctionResponsePart;
}

export interface FunctionCallPart {
  name: string;
  args: Record<string, unknown>;
}

export interface FunctionResponsePart {
  name: string;
  response: Record<string, unknown>;
}

export interface ConversationSession {
  sessionId: string;
  studentId: string;
  turns: ConversationTurn[];
  createdAt: string;
  updatedAt: string;
  metadata: {
    subject?: string;
    topic?: string;
    mode?: ConversationMode;
    totalTokensUsed?: number;
  };
}

export type ConversationMode = 'chat' | 'tutor' | 'quiz' | 'pyq' | 'doubt' | 'revision';

// ---------------------------------------------------------------------------
// Student Context (passed from API Gateway via headers)
// ---------------------------------------------------------------------------

export interface HermesStudentContext {
  studentId: string;
  sessionId: string;
  preferredLanguage?: string;
  preferredExplanationStyle?: string;
  difficultyPreference?: string;
  currentSubject?: string;
  currentTopic?: string;
  jwtToken?: string; // For tool callbacks to API Gateway
}

// ---------------------------------------------------------------------------
// Hermes Request / Response
// ---------------------------------------------------------------------------

export interface HermesChatRequest {
  sessionId?: string; // Optional: creates new session if absent
  message: string;
  mode?: ConversationMode;
  subject?: string;
  topic?: string;
  language?: string;
  stream?: boolean;
  enableTools?: boolean;
}

export interface HermesChatResponse {
  sessionId: string;
  response: string;
  toolsUsed: string[];
  turnCount: number;
  tokensUsed: number;
  followUpQuestions?: string[];
  metadata?: Record<string, unknown>;
}

export interface HermesTutorRequest {
  sessionId?: string;
  query: string;
  tutoringType?: 'derivation' | 'numerical' | 'concept' | 'code' | 'formula';
  subject?: string;
  chapter?: string;
  topic?: string;
  stream?: boolean;
}

export interface HermesTutorResponse {
  sessionId: string;
  explanation: string;
  followUpQuestions: string[];
  relatedTopics?: string[];
  practiceProblems?: string[];
  tokensUsed: number;
}

export interface HermesGenerateRequest {
  prompt: string;
  temperature?: number;
  systemPrompt?: string;
  sessionId?: string;
  enableTools?: boolean;
}

export interface HermesGenerateResponse {
  content: string;
  tokensUsed: number;
  toolsUsed: string[];
}

// ---------------------------------------------------------------------------
// Tool Calling
// ---------------------------------------------------------------------------

export interface HermesTool {
  name: string;
  description: string;
  parameters: GeminiFunctionDeclaration;
  execute: (args: Record<string, unknown>, context: HermesStudentContext, env: HermesEnv) => Promise<Record<string, unknown>>;
}

export interface GeminiFunctionDeclaration {
  type: 'object';
  properties: Record<string, GeminiPropertySchema>;
  required?: string[];
}

export interface GeminiPropertySchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  enum?: string[];
  items?: GeminiPropertySchema;
}

// ---------------------------------------------------------------------------
// Gemini API types
// ---------------------------------------------------------------------------

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiPart {
  text?: string;
  functionCall?: {
    name: string;
    args: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
}

export interface GeminiGenerateRequest {
  contents: GeminiContent[];
  tools?: GeminiToolConfig[];
  systemInstruction?: {
    role: 'system';
    parts: [{ text: string }];
  };
  generationConfig?: {
    temperature?: number;
    maxOutputTokens?: number;
    responseMimeType?: string;
  };
}

export interface GeminiToolConfig {
  functionDeclarations: Array<{
    name: string;
    description: string;
    parameters: GeminiFunctionDeclaration;
  }>;
}

export interface GeminiResponse {
  candidates: Array<{
    content: {
      role: string;
      parts: GeminiPart[];
    };
    finishReason: string;
  }>;
  usageMetadata?: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
}
