// src/student/services/ai-assistant.service.ts
import { AIContainer } from '../../modules/ai/di/AIContainer';
import { ContentType } from '../../modules/ai/content/types/ContentType';
import type {
  AskDoubtInput,
  AskDoubtOutput,
  QuestionExplanationOutput,
} from '../types/student.types';

/**
 * AIAssistantService handles RAG-based educational doubt resolution
 * for engineering students by connecting to the AI Gateway & Search Engine.
 */
export class AIAssistantService {
  constructor(private readonly env?: any) {}

  /**
   * AI Doubt resolution utilizing search context (RAG) and Gemini API.
   * Leverages specific engines based on intent (Notes, Quiz, Current Affairs).
   */
  public async askDoubt(input: AskDoubtInput): Promise<AskDoubtOutput> {
    const aiDeps = AIContainer.getDependencies(this.env);
    const searchService = (aiDeps as any).contextBuilder?.searchService;
    const geminiService = aiDeps.geminiService;

    const question = input.questionText.trim().toLowerCase();
    const suggestedResources: string[] = [];

    // 1. Direct Intent: Notes Generation
    if (
      question.includes('generate notes on') ||
      question.includes('generate revision notes on') ||
      question.includes('create notes for')
    ) {
      try {
        const topic = input.questionText
          .replace(/(generate notes on|generate revision notes on|create notes for)/i, '')
          .trim();
        const noteType = question.includes('revision') ? 'revision' : 'chapter';
        const noteResult = await aiDeps.notesEngine.generate({
          type: ContentType.NOTES,
          subject: topic || 'Engineering Topic',
          noteType: noteType as any,
          options: { formatter: 'markdown' },
        });
        return {
          answerText: `### Generated AI Notes for: **${topic}** (${noteType})\n\n${noteResult.content}`,
          confidenceScore: 0.98,
          suggestedResources: ['note-gen-' + Date.now()],
        };
      } catch (err) {
        aiDeps.logger.warn('AIAssistantService: Notes generation fallback failed', { error: err });
      }
    }

    // 2. Direct Intent: Quiz Generation
    if (
      question.includes('create quiz on') ||
      question.includes('generate quiz for') ||
      question.includes('create practice quiz')
    ) {
      try {
        const topic = input.questionText
          .replace(/(create quiz on|generate quiz for|create practice quiz)/i, '')
          .trim();
        const quizResult = await aiDeps.quizEngine.generateQuiz({
          subject: topic || 'General Engineering',
          numQuestions: 5,
        });
        return {
          answerText: `### Generated Practice Quiz: **${quizResult.quiz.title}**\n\nI have generated a practice quiz for you with ${quizResult.questions.length} questions. You can find it under the **Quizzes & Tests** panel. ID: \`${quizResult.quiz.id}\``,
          confidenceScore: 0.99,
          suggestedResources: [quizResult.quiz.id],
        };
      } catch (err) {
        aiDeps.logger.warn('AIAssistantService: Quiz generation fallback failed', { error: err });
      }
    }

    // 3. Direct Intent: Current Affairs
    if (
      question.includes('current affairs') ||
      question.includes('news digest') ||
      question.includes('engineering news')
    ) {
      try {
        const category = question.includes('space')
          ? 'space'
          : question.includes('ai')
            ? 'ai'
            : 'engineering';
        const digestResult = await aiDeps.currentAffairsEngine.generateDigest({
          category,
          numStories: 3,
        });
        return {
          answerText: `### Current Affairs News Digest (${category.toUpperCase()})\n\n${digestResult.digest.content}`,
          confidenceScore: 0.95,
          suggestedResources: ['digest-' + Date.now()],
        };
      } catch (err) {
        aiDeps.logger.warn('AIAssistantService: News digest fallback failed', { error: err });
      }
    }

    // 4. Default doubt resolution using RAG context builder
    let searchContext = '';
    if (searchService && input.questionText) {
      try {
        const dummyPrincipal = {
          userId: 'student-ai',
          email: 'student-ai@padhaku.co',
          roles: ['student'],
          permissions: [],
        };

        const searchResults = await searchService.search(dummyPrincipal, {
          query: input.contextSubjectId
            ? `${input.contextSubjectId} ${input.questionText}`
            : input.questionText,
          options: { limit: 3, offset: 0 },
        } as any);

        if (searchResults && searchResults.results && searchResults.results.length > 0) {
          searchContext = searchResults.results
            .map((r: any) => `Resource: ${r.title}\nContent Snippet: ${r.snippet || ''}`)
            .join('\n\n');

          for (const r of searchResults.results) {
            suggestedResources.push(r.id || r.title);
          }
        }
      } catch (err) {
        aiDeps.logger.warn('AIAssistantService: RAG context search failed', { error: err });
      }
    }

    // 5. Build prompt for Gemini
    const prompt = `
You are Padhaku AI, an advanced engineering and academic assistant tutor.
Use the following reference search context from our course library if relevant:
---
${searchContext || 'No additional reference material found.'}
---

Student Question: "${input.questionText}"

Provide a clear, detailed, and mathematically/logically rigorous answer to the student's question. Use markdown formatting. If formulas or derivations are needed, outline them step by step.
`;

    // 6. Invoke Gemini
    try {
      const answerText = await geminiService.generate(prompt);
      return {
        answerText,
        confidenceScore: 0.92,
        suggestedResources: suggestedResources.slice(0, 3),
      };
    } catch (err) {
      aiDeps.logger.error('AIAssistantService: Gemini generation failed', { error: err });
      return {
        answerText: `I encountered an error answering your doubt: ${err instanceof Error ? err.message : String(err)}. Please try again shortly.`,
        confidenceScore: 0.0,
        suggestedResources: [],
      };
    }
  }

  /**
   * Explain a quiz question step-by-step
   */
  public async explainQuestion(questionId: string): Promise<QuestionExplanationOutput> {
    const aiDeps = AIContainer.getDependencies(this.env);
    const geminiService = aiDeps.geminiService;

    const prompt = `
Explain step-by-step the solution and core concept for Quiz Question ID: "${questionId}".
Give 3 clear steps and a concise concept summary.
Output in strict JSON format:
{
  "steps": ["Step 1...", "Step 2...", "Step 3..."],
  "summary": "Core concept summary..."
}
`;

    try {
      const response = await geminiService.generate(prompt);
      const cleaned = response.substring(response.indexOf('{'), response.lastIndexOf('}') + 1);
      const parsed = JSON.parse(cleaned);
      return {
        questionId,
        stepByStepExplanation: parsed.steps || [
          'Analyze problem parameters.',
          'Evaluate equations.',
          'Verify result.',
        ],
        keyConceptSummary: parsed.summary || 'Fundamental theory overview.',
      };
    } catch {
      return {
        questionId,
        stepByStepExplanation: [
          'Step 1: Parse the question parameters and retrieve related notes.',
          'Step 2: Map variables to standard engineering equations.',
          'Step 3: Solve algebraic terms and check units boundary.',
        ],
        keyConceptSummary: 'Explanation generated from fallback template.',
      };
    }
  }
}
