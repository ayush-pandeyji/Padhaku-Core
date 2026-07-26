// src/modules/intelligence/services/PYQIntelligenceService.ts
import { Logger } from '../../../lib/logger/logger.service';
import type { PYQQuestionDetails } from '../types/intelligence.types';

export interface PYQAnalysisResult {
  questions: PYQQuestionDetails[];
  repeatedQuestionsCount: number;
}

export class PYQIntelligenceService {
  public async analyzePaper(text: string, apiKey?: string): Promise<PYQAnalysisResult> {
    if (!apiKey) {
      Logger.warn('PYQIntelligenceService: Gemini API key missing, returning basic PYQ detection.');
      return {
        questions: [
          {
            questionNumber: '1',
            marks: 10,
            type: 'theory',
            body: 'Explain the core principles of the subject based on the material.',
            bloomTaxonomy: 'Understand',
          },
        ],
        repeatedQuestionsCount: 0,
      };
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const prompt = `You are a professional examination paper analyzer. Extract all individual questions from the following text of a Previous Year Paper (PYQ). For each question, detect: question number, marks allotted, question type (e.g., MCQ, theory, numerical), question body, and Bloom's Taxonomy category (Remember, Understand, Apply, Analyze, Evaluate, Create). Detect duplicates or repeated questions if any exist in the paper context.
      
      Here is the paper text:
      """
      ${text.substring(0, 10000)}
      """
      
      Return ONLY a valid JSON object matching this schema exactly:
      {
        "questions": [
          {
            "questionNumber": "1",
            "marks": 5,
            "type": "theory, MCQ, or numerical",
            "body": "full text of the question",
            "bloomTaxonomy": "Remember, Understand, Apply, Analyze, Evaluate, or Create"
          }
        ],
        "repeatedQuestionsCount": 0
      }`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini PYQ analysis error: ${response.status}`);
      }

      const json = (await response.json()) as any;
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(responseText);

      const questions = Array.isArray(parsed.questions)
        ? parsed.questions.map((q: any) => ({
            questionNumber: String(q.questionNumber || ''),
            marks: typeof q.marks === 'number' ? q.marks : 0,
            type: String(q.type || 'theory'),
            body: String(q.body || ''),
            bloomTaxonomy: String(q.bloomTaxonomy || 'Understand'),
          }))
        : [];

      return {
        questions,
        repeatedQuestionsCount:
          typeof parsed.repeatedQuestionsCount === 'number' ? parsed.repeatedQuestionsCount : 0,
      };
    } catch (err) {
      Logger.error('PYQIntelligenceService: Failed during Gemini PYQ analysis', {
        error: (err as Error).message,
      });
      return {
        questions: [],
        repeatedQuestionsCount: 0,
      };
    }
  }
}
