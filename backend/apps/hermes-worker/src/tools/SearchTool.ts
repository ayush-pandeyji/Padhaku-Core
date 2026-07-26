// src/tools/SearchTool.ts
// Hermes Tool: Calls the Padhaku Search Engine via the API Gateway.
// Gives Hermes the ability to search notes, PYQs, and content
// to ground its responses in real platform content.

import type { HermesTool, HermesStudentContext, HermesEnv, GeminiFunctionDeclaration } from '../types/hermes.types';

export const SearchTool: HermesTool = {
  name: 'search_content',
  description: 'Search the Padhaku knowledge base for notes, PYQs, quiz questions, and educational content. Use this when you need specific content to answer a student query accurately.',

  parameters: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query — what to find in the Padhaku content library',
      },
      entityType: {
        type: 'string',
        description: 'Filter by content type',
        enum: ['notes', 'pyq', 'quiz', 'all'],
      },
      subject: {
        type: 'string',
        description: 'Filter results to a specific subject (e.g., "Physics", "History", "Mathematics")',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results to return (default: 5)',
      },
    },
    required: ['query'],
  } satisfies GeminiFunctionDeclaration,

  async execute(
    args: Record<string, unknown>,
    context: HermesStudentContext,
    env: HermesEnv,
  ): Promise<Record<string, unknown>> {
    const query = String(args['query'] ?? '');
    const entityType = String(args['entityType'] ?? 'all');
    const subject = args['subject'] ? String(args['subject']) : undefined;
    const limit = Number(args['limit'] ?? 5);

    const url = new URL(`${env.API_GATEWAY_URL}/v1/search`);
    url.searchParams.set('q', query);
    url.searchParams.set('type', entityType);
    url.searchParams.set('limit', String(Math.min(limit, 10)));
    if (subject) url.searchParams.set('subject', subject);

    try {
      const response = await callApiGateway(url.toString(), 'GET', null, context, env);
      if (!response.ok) {
        return { error: `Search failed: HTTP ${response.status}`, results: [] };
      }
      const data = await response.json() as { data?: { results?: unknown[] } };
      const results = data?.data?.results ?? [];
      return {
        query,
        totalResults: (results as unknown[]).length,
        results: (results as unknown[]).slice(0, limit),
      };
    } catch (err) {
      return { error: `Search tool error: ${(err as Error).message}`, results: [] };
    }
  },
};

// ---------------------------------------------------------------------------
// Helper: Call API Gateway with student auth headers
// ---------------------------------------------------------------------------
export async function callApiGateway(
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  body: unknown,
  context: HermesStudentContext,
  env: HermesEnv,
): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Request-Source': 'hermes-worker',
    'X-Hermes-Student-Id': context.studentId,
  };

  // Forward JWT for authenticated API calls
  if (context.jwtToken) {
    headers['Authorization'] = `Bearer ${context.jwtToken}`;
  }

  // Use Cloudflare Service Binding if available (internal Worker-to-Worker)
  if (env.API_GATEWAY) {
    return env.API_GATEWAY.fetch(url, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
  }

  // Fallback: direct HTTP fetch to API Gateway URL
  return fetch(url, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
}
