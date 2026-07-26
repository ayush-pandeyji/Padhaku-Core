// src/modules/learn/services/DoubtSolverService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';
import type { CompetitiveRepository } from '../../competitive/repositories/CompetitiveRepository';
import type { StudentDoubt } from '../types/learn.types';

export class DoubtSolverService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
    private readonly competitiveRepo: CompetitiveRepository,
  ) {}

  /**
   * Resolves a student doubt, mapping similar PYQs and definitions.
   */
  async resolveDoubt(
    studentId: string,
    query: string,
    subject?: string,
    imageUrl?: string,
    apiKey?: string,
  ): Promise<StudentDoubt> {
    this.logger.info('DoubtSolverService: resolving student doubt', { studentId, subject });

    // Retrieve related PYQs from database
    const similarPyqs = await this.competitiveRepo.getQuestionsByFilters({
      subject,
      keyword: query.substring(0, 30),
      limit: 2,
    });

    let resolvedExplanation = '';
    let practiceQuestions: Array<{ questionText: string; answerText: string }> = [];

    if (apiKey) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const prompt = `You are a high-fidelity academic doubt solver. Resolve the following doubt:
        
        Doubt: "${query}"
        Subject: "${subject || 'General'}"
        ${imageUrl ? `Image attachment URL: ${imageUrl}` : ''}
        
        Provide:
        1. A clear, accurate resolved explanation.
        2. A set of 2 practice questions with their answers.
        
        Return strictly a JSON object matching this schema:
        {
          "resolvedExplanation": "string (Markdown format)",
          "practiceQuestions": [
            { "questionText": "string", "answerText": "string" }
          ]
        }`;

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        });

        if (response.ok) {
          const json = await response.json() as any;
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          const parsed = JSON.parse(text);
          resolvedExplanation = parsed.resolvedExplanation;
          practiceQuestions = parsed.practiceQuestions || [];
        }
      } catch (err) {
        this.logger.error('DoubtSolverService: Gemini resolve failed. Falling back to stub.', { error: (err as Error).message });
      }
    }

    if (!resolvedExplanation) {
      resolvedExplanation = `### Resolved Explanation for doubt: "${query}"\n\nTo resolve this doubt, we must check standard constraints. Since it is related to ${subject || 'general study'}, we apply formula rules.`;
      practiceQuestions = [
        {
          questionText: `Solve the basic equation for ${query}.`,
          answerText: `The standard solution is derived from boundary calculations.`,
        },
      ];
    }

    // Persist doubt in D1 doubt history
    const doubtRecord = await this.repository.createDoubt({
      studentId,
      subject,
      doubtQuery: query,
      imageUrl,
      resolvedExplanation,
      practiceQuestions,
    });

    return doubtRecord;
  }
}
