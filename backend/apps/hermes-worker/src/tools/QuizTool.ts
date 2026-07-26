// src/tools/QuizTool.ts
// Hermes Tool: Calls the Padhaku Quiz Intelligence Engine.
// Allows Hermes to generate quizzes or retrieve existing quiz questions
// to use in tutoring, revision, and practice sessions.

import type { HermesTool, HermesStudentContext, HermesEnv, GeminiFunctionDeclaration } from '../types/hermes.types';
import { callApiGateway } from './SearchTool';

export const QuizTool: HermesTool = {
  name: 'generate_quiz',
  description: 'Generate quiz questions for a given subject and topic. Use this to create practice questions, test the student\'s knowledge, or provide exam-style questions.',

  parameters: {
    type: 'object',
    properties: {
      subject: {
        type: 'string',
        description: 'The subject for the quiz (e.g., "Physics", "Indian History")',
      },
      topic: {
        type: 'string',
        description: 'Specific topic within the subject',
      },
      numQuestions: {
        type: 'number',
        description: 'Number of questions to generate (1-10)',
      },
      difficulty: {
        type: 'string',
        description: 'Difficulty level of the quiz',
        enum: ['easy', 'medium', 'hard', 'mixed'],
      },
      questionType: {
        type: 'string',
        description: 'Type of questions to generate',
        enum: ['mcq', 'true_false', 'fill_blank', 'mixed'],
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
      numQuestions: Math.min(Number(args['numQuestions'] ?? 5), 10),
      difficulty: String(args['difficulty'] ?? 'medium'),
      questionType: String(args['questionType'] ?? 'mcq'),
    };

    const url = `${env.API_GATEWAY_URL}/v1/ai/quiz/generate`;
    try {
      const response = await callApiGateway(url, 'POST', payload, context, env);
      if (!response.ok) {
        return { error: `Quiz generation failed: HTTP ${response.status}`, questions: [] };
      }
      const data = await response.json() as { data?: unknown };
      return { quiz: data?.data ?? {}, generatedFor: payload };
    } catch (err) {
      return { error: `Quiz tool error: ${(err as Error).message}`, questions: [] };
    }
  },
};
