// src/tools/TutorTool.ts
// Hermes Tool: Fetches detailed tutoring explanations from the AI Tutor Service.
// Used when Hermes needs highly structured explanations (derivations, numericals)
// that require the full tutor pipeline with student memory context.

import type { HermesTool, HermesStudentContext, HermesEnv, GeminiFunctionDeclaration } from '../types/hermes.types';
import { callApiGateway } from './SearchTool';

export const TutorTool: HermesTool = {
  name: 'get_tutoring_explanation',
  description: 'Get a detailed tutoring explanation for a concept, derivation, numerical, or code problem. The explanation is personalized to the student\'s learning profile. Use this when a student needs a deep, step-by-step explanation.',

  parameters: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The exact concept, derivation, or problem to explain',
      },
      tutoringType: {
        type: 'string',
        description: 'Type of explanation needed',
        enum: ['derivation', 'numerical', 'concept', 'code', 'formula'],
      },
      subject: {
        type: 'string',
        description: 'Subject context for the explanation',
      },
      chapter: {
        type: 'string',
        description: 'Chapter or unit context',
      },
      topic: {
        type: 'string',
        description: 'Specific topic context',
      },
    },
    required: ['query', 'tutoringType'],
  } satisfies GeminiFunctionDeclaration,

  async execute(
    args: Record<string, unknown>,
    context: HermesStudentContext,
    env: HermesEnv,
  ): Promise<Record<string, unknown>> {
    const payload = {
      query: String(args['query'] ?? ''),
      tutoringType: String(args['tutoringType'] ?? 'concept'),
      subject: args['subject'] ? String(args['subject']) : undefined,
      chapter: args['chapter'] ? String(args['chapter']) : undefined,
      topic: args['topic'] ? String(args['topic']) : undefined,
    };

    const url = `${env.API_GATEWAY_URL}/v1/learn/tutor`;
    try {
      const response = await callApiGateway(url, 'POST', payload, context, env);
      if (!response.ok) {
        return { error: `Tutor API failed: HTTP ${response.status}`, explanation: null };
      }
      const data = await response.json() as { data?: unknown };
      return { tutoring: data?.data ?? {}, requestedFor: payload };
    } catch (err) {
      return { error: `Tutor tool error: ${(err as Error).message}`, explanation: null };
    }
  },
};
