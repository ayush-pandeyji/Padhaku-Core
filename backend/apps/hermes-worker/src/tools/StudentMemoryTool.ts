// src/tools/StudentMemoryTool.ts
// Hermes Tool: Read and write student long-term memory.
// Allows Hermes to remember student preferences, weak topics, mastered concepts,
// and update the student's learning profile based on conversation insights.

import type { HermesTool, HermesStudentContext, HermesEnv, GeminiFunctionDeclaration } from '../types/hermes.types';
import { callApiGateway } from './SearchTool';

export const StudentMemoryReadTool: HermesTool = {
  name: 'read_student_memory',
  description: 'Read the student\'s learning profile and memory. Includes preferences, weak topics, mastered topics, study history, and personalization data. Use this at the start of conversations to personalize responses.',

  parameters: {
    type: 'object',
    properties: {
      memoryKeys: {
        type: 'array',
        description: 'Specific memory keys to retrieve. Leave empty to get the full profile.',
        items: { type: 'string', description: 'Memory key name' },
      },
    },
    required: [],
  } satisfies GeminiFunctionDeclaration,

  async execute(
    _args: Record<string, unknown>,
    context: HermesStudentContext,
    env: HermesEnv,
  ): Promise<Record<string, unknown>> {
    const url = `${env.API_GATEWAY_URL}/v1/learn/memory`;
    try {
      const response = await callApiGateway(url, 'GET', null, context, env);
      if (!response.ok) {
        return { error: `Memory read failed: HTTP ${response.status}`, profile: null };
      }
      const data = await response.json() as { data?: unknown };
      return { studentMemory: data?.data ?? {}, studentId: context.studentId };
    } catch (err) {
      return { error: `Memory read tool error: ${(err as Error).message}`, profile: null };
    }
  },
};

export const StudentMemoryWriteTool: HermesTool = {
  name: 'update_student_memory',
  description: 'Update the student\'s memory with new learning insights. Use this when you identify student weaknesses, mastered concepts, or when the student provides preference updates during conversation.',

  parameters: {
    type: 'object',
    properties: {
      memoryKey: {
        type: 'string',
        description: 'The memory key to set (e.g., "weak_topic_optics", "mastered_thermodynamics", "prefers_visual_learning")',
      },
      memoryValue: {
        type: 'string',
        description: 'The value to store',
      },
      category: {
        type: 'string',
        description: 'Category for this memory entry',
        enum: ['weakness', 'strength', 'preference', 'progress', 'insight'],
      },
    },
    required: ['memoryKey', 'memoryValue'],
  } satisfies GeminiFunctionDeclaration,

  async execute(
    args: Record<string, unknown>,
    context: HermesStudentContext,
    env: HermesEnv,
  ): Promise<Record<string, unknown>> {
    const payload = {
      key: String(args['memoryKey'] ?? ''),
      value: String(args['memoryValue'] ?? ''),
      category: String(args['category'] ?? 'insight'),
    };

    const url = `${env.API_GATEWAY_URL}/v1/learn/memory`;
    try {
      const response = await callApiGateway(url, 'POST', payload, context, env);
      if (!response.ok) {
        return { error: `Memory write failed: HTTP ${response.status}`, updated: false };
      }
      return { updated: true, memoryKey: payload.key, studentId: context.studentId };
    } catch (err) {
      return { error: `Memory write tool error: ${(err as Error).message}`, updated: false };
    }
  },
};
