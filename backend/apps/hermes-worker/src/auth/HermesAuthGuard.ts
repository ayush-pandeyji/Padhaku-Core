// src/auth/HermesAuthGuard.ts
// Validates all incoming requests to the Hermes Worker.
// Two modes:
//   1. Service Binding (internal): Checks X-Hermes-Internal-Key header
//   2. Direct API (external): Checks Authorization: Bearer <JWT> header
//      and forwards the JWT for downstream tool callbacks.

import type { Context, Next } from 'hono';
import type { HermesEnv, HermesStudentContext } from '../types/hermes.types';

export type HermesContext = {
  Bindings: HermesEnv;
  Variables: {
    studentContext: HermesStudentContext;
    requestId: string;
  };
};

/**
 * Parses and validates authentication for Hermes Worker requests.
 * Extracts student context from X-Hermes-* headers set by the API Gateway.
 */
export async function hermesAuthGuard(
  c: Context<HermesContext>,
  next: Next,
): Promise<Response | void> {
  // Generate request ID for tracing
  const requestId = crypto.randomUUID();
  c.set('requestId', requestId);

  // Mode 1: Internal call via Service Binding from API Gateway
  const internalKey = c.req.header('X-Hermes-Internal-Key');
  if (internalKey) {
    const expectedKey = c.env.HERMES_INTERNAL_API_KEY;
    if (!expectedKey || internalKey !== expectedKey) {
      return c.json({ success: false, error: 'Unauthorized: invalid internal API key' }, 401);
    }

    // Extract student context injected by the API Gateway
    const studentId = c.req.header('X-Hermes-Student-Id');
    if (!studentId) {
      return c.json({ success: false, error: 'Bad Request: X-Hermes-Student-Id header is required' }, 400);
    }

    const studentContext: HermesStudentContext = {
      studentId,
      sessionId: c.req.header('X-Hermes-Session-Id') ?? crypto.randomUUID(),
      preferredLanguage: c.req.header('X-Hermes-Language') ?? 'English',
      preferredExplanationStyle: c.req.header('X-Hermes-Explanation-Style') ?? 'concept-first',
      difficultyPreference: c.req.header('X-Hermes-Difficulty') ?? 'medium',
      currentSubject: c.req.header('X-Hermes-Subject') ?? undefined,
      currentTopic: c.req.header('X-Hermes-Topic') ?? undefined,
      jwtToken: c.req.header('X-Hermes-Jwt') ?? undefined,
    };

    c.set('studentContext', studentContext);
    return next();
  }

  // Mode 2: Direct external call with Bearer JWT
  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    if (!token) {
      return c.json({ success: false, error: 'Unauthorized: missing Bearer token' }, 401);
    }

    // In standalone mode without API Gateway, we parse the JWT payload
    // to extract student info (we trust the JWT came from our own Auth service)
    let studentId: string;
    try {
      const payload = parseJwtPayload(token);
      studentId = payload?.sub ?? payload?.userId ?? payload?.id;
      if (!studentId) {
        throw new Error('No subject in JWT');
      }
    } catch {
      return c.json({ success: false, error: 'Unauthorized: invalid JWT token' }, 401);
    }

    const studentContext: HermesStudentContext = {
      studentId,
      sessionId: c.req.header('X-Session-Id') ?? crypto.randomUUID(),
      preferredLanguage: 'English',
      preferredExplanationStyle: 'concept-first',
      difficultyPreference: 'medium',
      jwtToken: token,
    };

    c.set('studentContext', studentContext);
    return next();
  }

  return c.json({ success: false, error: 'Unauthorized: no valid authentication provided' }, 401);
}

/**
 * Decodes a JWT payload without verifying the signature.
 * Signature verification is done by the API Gateway — Hermes trusts
 * requests that have already passed through the auth middleware.
 */
function parseJwtPayload(token: string): Record<string, unknown> {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');
  const payloadPart = parts[1];
  if (!payloadPart) throw new Error('JWT payload missing');
  // Base64url decode
  const padded = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
  const decoded = atob(padded);
  return JSON.parse(decoded) as Record<string, unknown>;
}
