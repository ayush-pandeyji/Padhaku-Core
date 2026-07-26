// src/modules/intelligence/services/AIAnalysisService.ts
import { Logger } from '../../../lib/logger/logger.service';

export interface AIAnalysisResult {
  university: string | null;
  college: string | null;
  branch: string | null;
  semester: number | null;
  subject: string | null;
  module: string | null;
  unit: string | null;
  chapter: string | null;
  topic: string | null;
  subtopic: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  keywords: string[] | null;
  learningOutcomes: string[] | null;
}

export class AIAnalysisService {
  public async analyzeContent(
    text: string,
    subjectHint?: string,
    apiKey?: string,
  ): Promise<AIAnalysisResult> {
    if (!apiKey) {
      Logger.warn('AIAnalysisService: Gemini API key missing, returning basic classification.');
      return {
        university: null,
        college: null,
        branch: null,
        semester: null,
        subject: subjectHint || 'General Education',
        module: null,
        unit: null,
        chapter: null,
        topic: subjectHint || 'General Study Topic',
        subtopic: null,
        difficulty: 'medium',
        keywords: [],
        learningOutcomes: [],
      };
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const prompt = `You are a professional academic analysis system. Given the text extracted from an educational resource, analyze and classify the following academic fields: university, college, branch, semester, subject, module, unit, chapter, topic, subtopic, difficulty (easy, medium, or hard), keywords, and learning outcomes.
      
      Here is the text:
      """
      ${text.substring(0, 10000)}
      """
      
      Subject Hint: "${subjectHint || 'unknown'}"
      
      Return ONLY a valid JSON object matching this schema exactly:
      {
        "university": "string or null",
        "college": "string or null",
        "branch": "string or null",
        "semester": "number or null",
        "subject": "string or null",
        "module": "string or null",
        "unit": "string or null",
        "chapter": "string or null",
        "topic": "string or null",
        "subtopic": "string or null",
        "difficulty": "easy, medium, or hard",
        "keywords": ["string"],
        "learningOutcomes": ["string"]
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
        throw new Error(`Gemini AI analysis error: ${response.status}`);
      }

      const json = (await response.json()) as any;
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(responseText);

      return {
        university: parsed.university || null,
        college: parsed.college || null,
        branch: parsed.branch || null,
        semester: typeof parsed.semester === 'number' ? parsed.semester : null,
        subject: parsed.subject || subjectHint || null,
        module: parsed.module || null,
        unit: parsed.unit || null,
        chapter: parsed.chapter || null,
        topic: parsed.topic || null,
        subtopic: parsed.subtopic || null,
        difficulty:
          parsed.difficulty === 'easy' ||
          parsed.difficulty === 'medium' ||
          parsed.difficulty === 'hard'
            ? parsed.difficulty
            : 'medium',
        keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
        learningOutcomes: Array.isArray(parsed.learningOutcomes) ? parsed.learningOutcomes : [],
      };
    } catch (err) {
      Logger.error('AIAnalysisService: Failed during Gemini content analysis', {
        error: (err as Error).message,
      });
      return {
        university: null,
        college: null,
        branch: null,
        semester: null,
        subject: subjectHint || 'General Education',
        module: null,
        unit: null,
        chapter: null,
        topic: null,
        subtopic: null,
        difficulty: 'medium',
        keywords: [],
        learningOutcomes: [],
      };
    }
  }
}
