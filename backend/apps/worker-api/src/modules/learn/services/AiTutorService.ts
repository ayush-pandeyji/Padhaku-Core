// src/modules/learn/services/AiTutorService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { StudentMemoryService } from './StudentMemoryService';

export class AiTutorService {
  constructor(
    private readonly logger: LoggerService,
    private readonly memoryService: StudentMemoryService,
  ) {}

  /**
   * Explains a topic or solves a derivation adapting to student mode/language.
   */
  async getTutoringExplanation(
    studentId: string,
    query: string,
    options: {
      subject?: string;
      chapter?: string;
      topic?: string;
      tutoringType?: 'derivation' | 'numerical' | 'concept' | 'code' | 'formula';
    } = {},
    apiKey?: string,
  ): Promise<{ explanation: string; followUpQuestions: string[] }> {
    this.logger.info('AiTutorService: generating explanation', { studentId, query });

    // Fetch student memory/preferences
    const context = await this.memoryService.getStudentContext(studentId);
    const style = context.profile.preferredExplanationStyle;
    const lang = context.profile.preferredLanguage;

    if (apiKey) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const prompt = `You are a personal AI academic mentor. Explain the following query for a student:
        
        Query: "${query}"
        Subject: "${options.subject || 'General Science'}"
        Chapter: "${options.chapter || 'General'}"
        Topic: "${options.topic || 'General'}"
        Tutoring Type: "${options.tutoringType || 'concept'}"
        
        Adapt to the student's profile:
        - Explanation Style: "${style}" (beginner/intermediate/advanced modes)
        - Explanation Language: "${lang}"
        
        Ensure that if tutoring type is:
        - "derivation": break down step-by-step mathematically with LaTeX.
        - "numerical": explain the solution flow, formula application, and solve it.
        - "code": format snippets in Markdown with clear logic comments.
        - "formula": explain the derivation and physical significance of all coefficients.
        
        Return strictly a JSON object matching this schema exactly:
        {
          "explanation": "string (Markdown formatted content)",
          "followUpQuestions": ["string"]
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
          return JSON.parse(text);
        }
      } catch (err) {
        this.logger.error('AiTutorService: Gemini API failed. Falling back to default stub.', { error: (err as Error).message });
      }
    }

    // Default fallback explanation
    return {
      explanation: `### Explanation for: ${query}\n\n*This is a concept-first teaching explanation customized for **${style}** level, taught in **${lang}**.*\n\n1. **Core Concept**: The topic relates directly to ${options.subject || 'general studies'}.\n2. **Breakdown**: A standard analysis of this principle requires understanding basic constraints.\n3. **Application**: We apply this calculation in physical designs and evaluations.`,
      followUpQuestions: [
        `Can you show the mathematical derivation for ${query}?`,
        `What are the practical industrial applications of ${query}?`,
      ],
    };
  }
}
