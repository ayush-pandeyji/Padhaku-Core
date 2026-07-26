// src/memory/ConversationMemoryService.ts
// KV-backed per-user conversation memory with TTL and turn limit enforcement.
// Memory is stored per-session and supports cross-session student context.

import type { HermesEnv, ConversationSession, ConversationTurn, ConversationMode } from '../types/hermes.types';

export class ConversationMemoryService {
  private readonly sessionTtlSeconds: number;
  private readonly maxTurns: number;

  constructor(
    private readonly sessionCache: KVNamespace,
    private readonly hermesMemory: KVNamespace,
    env: HermesEnv,
  ) {
    this.sessionTtlSeconds = parseInt(env.CONVERSATION_TTL_SECONDS, 10) || 3600;
    this.maxTurns = parseInt(env.MAX_CONVERSATION_TURNS, 10) || 50;
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  /**
   * Loads an existing conversation session or creates a new one.
   */
  async getOrCreateSession(
    studentId: string,
    sessionId: string,
    mode: ConversationMode = 'chat',
    metadata?: ConversationSession['metadata'],
  ): Promise<ConversationSession> {
    const existing = await this.loadSession(sessionId);
    if (existing) return existing;

    const newSession: ConversationSession = {
      sessionId,
      studentId,
      turns: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: {
        mode,
        ...metadata,
      },
    };

    await this.saveSession(newSession);
    return newSession;
  }

  /**
   * Loads session from KV cache.
   */
  async loadSession(sessionId: string): Promise<ConversationSession | null> {
    const key = this.sessionKey(sessionId);
    try {
      const raw = await this.sessionCache.get(key);
      if (!raw) return null;
      return JSON.parse(raw) as ConversationSession;
    } catch {
      return null;
    }
  }

  /**
   * Appends a new turn to the session and persists.
   */
  async appendTurn(sessionId: string, turn: ConversationTurn): Promise<ConversationSession> {
    const session = await this.loadSession(sessionId);
    if (!session) throw new Error(`Session not found: ${sessionId}`);

    session.turns.push(turn);
    session.updatedAt = new Date().toISOString();

    // Enforce max turn limit — trim oldest turns (keep system context)
    if (session.turns.length > this.maxTurns) {
      const excess = session.turns.length - this.maxTurns;
      session.turns.splice(0, excess);
    }

    await this.saveSession(session);
    return session;
  }

  /**
   * Saves/updates a session in KV.
   */
  async saveSession(session: ConversationSession): Promise<void> {
    const key = this.sessionKey(session.sessionId);
    await this.sessionCache.put(key, JSON.stringify(session), {
      expirationTtl: this.sessionTtlSeconds,
    });
    // Also index this session ID under the student for listing
    await this.indexStudentSession(session.studentId, session.sessionId);
  }

  /**
   * Deletes a session.
   */
  async deleteSession(sessionId: string): Promise<void> {
    const key = this.sessionKey(sessionId);
    await this.sessionCache.delete(key);
  }

  // ---------------------------------------------------------------------------
  // Student Long-Term Memory
  // ---------------------------------------------------------------------------

  /**
   * Stores a long-term memory key for a student (persists across sessions).
   * Used for learning preferences, weak topics, mastered topics, etc.
   */
  async setStudentMemory(studentId: string, key: string, value: string): Promise<void> {
    const memKey = this.studentMemoryKey(studentId, key);
    await this.hermesMemory.put(memKey, value, {
      expirationTtl: 86400 * 30, // 30 days
    });
  }

  /**
   * Retrieves a long-term memory value for a student.
   */
  async getStudentMemory(studentId: string, key: string): Promise<string | null> {
    const memKey = this.studentMemoryKey(studentId, key);
    return this.hermesMemory.get(memKey);
  }

  /**
   * Retrieves all recent sessions for a student (last 10).
   */
  async getStudentSessions(studentId: string): Promise<string[]> {
    const indexKey = this.studentIndexKey(studentId);
    const raw = await this.sessionCache.get(indexKey);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  }

  /**
   * Formats session turns for Gemini's `contents` array.
   * Converts our internal ConversationTurn format to Gemini's GeminiContent format.
   */
  formatHistoryForGemini(session: ConversationSession): Array<{ role: string; parts: Array<{ text?: string; functionCall?: unknown; functionResponse?: unknown }> }> {
    return session.turns
      .filter(t => t.role !== 'tool') // Tool responses are embedded in model turns
      .map(turn => ({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: turn.parts.map(p => {
          if (p.functionCall) {
            return { functionCall: p.functionCall };
          }
          if (p.functionResponse) {
            return { functionResponse: p.functionResponse };
          }
          return { text: p.text ?? '' };
        }),
      }));
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private sessionKey(sessionId: string): string {
    return `hermes:session:${sessionId}`;
  }

  private studentMemoryKey(studentId: string, key: string): string {
    return `hermes:memory:${studentId}:${key}`;
  }

  private studentIndexKey(studentId: string): string {
    return `hermes:index:${studentId}`;
  }

  private async indexStudentSession(studentId: string, sessionId: string): Promise<void> {
    const indexKey = this.studentIndexKey(studentId);
    const raw = await this.sessionCache.get(indexKey);
    const sessions: string[] = raw ? (JSON.parse(raw) as string[]) : [];

    if (!sessions.includes(sessionId)) {
      sessions.unshift(sessionId); // Most recent first
      if (sessions.length > 10) sessions.pop(); // Keep last 10
      await this.sessionCache.put(indexKey, JSON.stringify(sessions), {
        expirationTtl: this.sessionTtlSeconds * 10,
      });
    }
  }
}
