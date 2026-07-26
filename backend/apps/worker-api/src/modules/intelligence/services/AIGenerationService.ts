// src/modules/intelligence/services/AIGenerationService.ts
import { Logger } from '../../../lib/logger/logger.service';
import type { QuizEngine } from '../../ai/quiz/QuizEngine';
import type { FlashcardItem } from '../types/intelligence.types';

export interface GenerationResult {
  quizId: string | null;
  revisionNotes: string | null;
  flashcards: FlashcardItem[] | null;
  formulaSheet: string | null;
  mindMap: string | null;
}

export class AIGenerationService {
  constructor(private readonly quizEngine: QuizEngine) {}

  public async generateAssets(
    text: string,
    subject: string,
    options: {
      generateQuiz?: boolean;
      generateNotes?: boolean;
      generateFlashcards?: boolean;
      extractFormulas?: boolean;
    },
    apiKey?: string,
  ): Promise<GenerationResult> {
    let quizId: string | null = null;
    let revisionNotes: string | null = null;
    let flashcards: FlashcardItem[] | null = null;
    let formulaSheet: string | null = null;
    let mindMap: string | null = null;

    // 1. Generate Quiz (delegates to QuizEngine)
    if (options.generateQuiz) {
      try {
        const quizRes = await this.quizEngine.generateQuiz({
          subject,
          numQuestions: 5,
          difficulty: 'medium',
          title: `Quiz: ${subject}`,
          topics: [subject],
        });
        quizId = quizRes.quiz.id;
      } catch (err) {
        Logger.error('AIGenerationService: Failed to generate quiz', {
          error: (err as Error).message,
        });
      }
    }

    // Call Gemini for flashcards, notes, formulas, and mind map
    if (
      apiKey &&
      (options.generateNotes || options.generateFlashcards || options.extractFormulas)
    ) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const prompt = `You are a professional educational content generator. Analyze the following reference text and produce:
        1. Comprehensive revision notes in Markdown format.
        2. A set of 5-8 flashcards with "front" (question/concept) and "back" (answer/definition) keys.
        3. A formula sheet compiling all mathematical formulas/equations in LaTeX format.
        4. An educational mind map structured as a Mermaid.js diagram (using flowchart TD syntax).
        
        Reference text:
        """
        ${text.substring(0, 10000)}
        """
        
        Subject: "${subject}"
        
        Return ONLY a valid JSON object matching this schema exactly:
        {
          "revisionNotes": "string (Markdown format)",
          "flashcards": [
            { "front": "string", "back": "string" }
          ],
          "formulaSheet": "string (Markdown/LaTeX format)",
          "mindMap": "string (Mermaid.js flowchart TD diagram code)"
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
          const json = (await response.json()) as any;
          const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          const parsed = JSON.parse(responseText);

          revisionNotes = parsed.revisionNotes || null;
          flashcards = Array.isArray(parsed.flashcards) ? parsed.flashcards : null;
          formulaSheet = parsed.formulaSheet || null;
          mindMap = parsed.mindMap || null;
        } else {
          Logger.error(`AIGenerationService: Gemini API returned error: ${response.status}`);
        }
      } catch (err) {
        Logger.error('AIGenerationService: Failed during Gemini asset generation', {
          error: (err as Error).message,
        });
      }
    }

    // Default Fallbacks if API key is missing or failed
    if (options.generateNotes && !revisionNotes) {
      revisionNotes = `# Revision Notes for ${subject}\n\nSummary of core concepts, theories, and key definitions.`;
    }
    if (options.generateFlashcards && !flashcards) {
      flashcards = [
        { front: `What is the core topic of this module?`, back: `The core topic is ${subject}.` },
      ];
    }
    if (options.extractFormulas && !formulaSheet) {
      formulaSheet = `## Formula Sheet\n\nNo formulas detected or extracted.`;
    }
    if (!mindMap) {
      mindMap = `flowchart TD\n  Start(${subject}) --> Concept1(Topic overview)`;
    }

    return {
      quizId,
      revisionNotes,
      flashcards,
      formulaSheet,
      mindMap,
    };
  }
}
