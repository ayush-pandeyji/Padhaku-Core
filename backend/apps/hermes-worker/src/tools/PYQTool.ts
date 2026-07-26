// src/tools/PYQTool.ts
// Hermes Tool: Calls the Padhaku PYQ Intelligence Engine.
// Allows Hermes to fetch PYQ analysis, trend data, and model answers
// to help students prepare with pattern-based learning.

import type { HermesTool, HermesStudentContext, HermesEnv, GeminiFunctionDeclaration } from '../types/hermes.types';
import { callApiGateway } from './SearchTool';

export const PYQTool: HermesTool = {
  name: 'analyse_pyq',
  description: 'Analyse Previous Year Questions (PYQs) for a subject and topic. Fetches pattern analysis, model answers, frequently tested concepts, and exam trends. Use this when a student asks about PYQs, exam patterns, or wants to study from past papers.',

  parameters: {
    type: 'object',
    properties: {
      subject: {
        type: 'string',
        description: 'The subject to analyse PYQs for',
      },
      topic: {
        type: 'string',
        description: 'Specific topic or chapter within the subject',
      },
      examType: {
        type: 'string',
        description: 'The competitive exam type',
        enum: ['UPSC', 'JEE', 'NEET', 'SSC', 'BANKING', 'STATE_PSC', 'GATE', 'CAT', 'ALL'],
      },
      yearRange: {
        type: 'string',
        description: 'Year range for PYQ analysis (e.g., "2019-2024")',
      },
      analysisType: {
        type: 'string',
        description: 'Type of PYQ analysis to perform',
        enum: ['trend', 'model_answer', 'pattern', 'prediction'],
      },
    },
    required: ['subject', 'topic'],
  } satisfies GeminiFunctionDeclaration,

  async execute(
    args: Record<string, unknown>,
    context: HermesStudentContext,
    env: HermesEnv,
  ): Promise<Record<string, unknown>> {
    const payload = {
      subject: String(args['subject'] ?? ''),
      topic: String(args['topic'] ?? ''),
      examType: String(args['examType'] ?? 'ALL'),
      yearRange: args['yearRange'] ? String(args['yearRange']) : undefined,
      analysisType: String(args['analysisType'] ?? 'trend'),
    };

    const url = `${env.API_GATEWAY_URL}/v1/ai/pyq/analyse`;
    try {
      const response = await callApiGateway(url, 'POST', payload, context, env);
      if (!response.ok) {
        return { error: `PYQ analysis failed: HTTP ${response.status}`, analysis: null };
      }
      const data = await response.json() as { data?: unknown };
      return { pyqAnalysis: data?.data ?? {}, analysedFor: payload };
    } catch (err) {
      return { error: `PYQ tool error: ${(err as Error).message}`, analysis: null };
    }
  },
};
