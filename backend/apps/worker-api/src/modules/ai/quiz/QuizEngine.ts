// src/modules/ai/quiz/QuizEngine.ts
import { IQuizEngine, QuizGenerationResult } from './IQuizEngine';
import { QuizRequestDto } from './QuizRequest.dto';
import { QuizRepository } from '../../../assessment/repositories/quiz.repository';
import { QuestionRepository } from '../../../assessment/repositories/question.repository';
import { ContentGenerator } from '../content/generator/ContentGenerator';
import { ContentType } from '../content/types/ContentType';
import { QuestionType, QuestionDifficulty } from '../../../assessment/types/assessment.types';
import type { LoggerService } from '../../../lib/logger/logger.service';

interface GeneratedQuestionJson {
  questionBody: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  negativeMarks: number;
  solutionExplanation?: string;
  options: Array<{
    optionText: string;
    isCorrect: boolean;
    explanation?: string;
  }>;
}

/**
 * Quiz & Assessment AI Engine – Sprint 5
 */
export class QuizEngine implements IQuizEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly quizRepository: QuizRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly contentGenerator: ContentGenerator,
  ) {}

  async generateQuiz(request: QuizRequestDto): Promise<QuizGenerationResult> {
    this.logger.info('QuizEngine: starting quiz generation', {
      subject: request.subject,
      numQuestions: request.numQuestions,
    });

    // Step 1: Generate the questions JSON from the AI content generator
    const userPrefs = {
      numQuestions: request.numQuestions,
      difficulty: request.difficulty ?? 'medium',
      topics: request.topics ?? [],
      formatInstruction:
        'Output strictly a JSON array of question objects matching the schema: [{"questionBody": "...", "questionType": "single_choice", "difficulty": "medium", "marks": 4, "negativeMarks": 1, "solutionExplanation": "...", "options": [{"optionText": "...", "isCorrect": true, "explanation": "..."}]}]',
    };

    const generatorResponse = await this.contentGenerator.generate({
      type: ContentType.QUIZ,
      subject: request.subject,
      userPreferences: userPrefs,
      options: { formatter: 'json', publish: 'none' },
    });

    let generatedQuestions: GeneratedQuestionJson[] = [];
    try {
      const rawText = generatorResponse.content;
      const jsonStart = rawText.indexOf('[');
      const jsonEnd = rawText.lastIndexOf(']') + 1;
      if (jsonStart !== -1 && jsonEnd !== -1) {
        generatedQuestions = JSON.parse(rawText.substring(jsonStart, jsonEnd));
      } else {
        generatedQuestions = JSON.parse(rawText);
      }
    } catch (error) {
      this.logger.error('QuizEngine: failed to parse AI generated questions JSON', {
        error,
        content: generatorResponse.content,
      });
      generatedQuestions = this.createFallbackQuestions(request);
    }

    // Step 2: Create the Quiz entity
    const title =
      request.title ?? `AI Quiz - ${request.subject} (${new Date().toLocaleDateString()})`;
    const quizEntity = await this.quizRepository.createQuiz({
      title,
      description: `Auto-generated practice quiz for ${request.subject}. Difficulty: ${request.difficulty ?? 'medium'}.`,
      moduleType: 'quiz',
      subjectId: request.subject,
      creatorId: request.creatorId ?? 'system-ai',
      durationMinutes: request.numQuestions * 2, // 2 minutes per question
      totalMarks: generatedQuestions.reduce((sum, q) => sum + (q.marks ?? 4), 0),
      passMarks: Math.ceil(generatedQuestions.reduce((sum, q) => sum + (q.marks ?? 4), 0) * 0.4),
      shuffleQuestions: true,
      showInstantResults: true,
      status: 'published',
    });

    // Step 3: Insert questions and their options
    const questions: any[] = [];
    for (const q of generatedQuestions) {
      try {
        // Map difficulty string safely to QuestionDifficulty type
        let diff: QuestionDifficulty = 'medium';
        if (
          q.difficulty === 'easy' ||
          q.difficulty === 'medium' ||
          q.difficulty === 'hard' ||
          q.difficulty === 'expert'
        ) {
          diff = q.difficulty;
        }

        const questionEntity = await this.questionRepository.createQuestion({
          quizId: quizEntity.id,
          subjectId: request.subject,
          questionBody: q.questionBody,
          questionType: q.questionType ?? 'single_choice',
          difficulty: diff,
          marks: q.marks ?? 4,
          negativeMarks: q.negativeMarks ?? 1,
          solutionExplanation: q.solutionExplanation ?? 'No explanation provided.',
          source: 'system-ai',
          status: 'approved',
          options: q.options,
        });
        questions.push(questionEntity);
      } catch (error) {
        this.logger.error('QuizEngine: failed to create question record', { error, question: q });
      }
    }

    return {
      quiz: quizEntity,
      questions,
    };
  }

  private createFallbackQuestions(request: QuizRequestDto): GeneratedQuestionJson[] {
    const fallbacks: GeneratedQuestionJson[] = [];
    const count = request.numQuestions ?? 5;

    let diff: QuestionDifficulty = 'medium';
    if (
      request.difficulty === 'easy' ||
      request.difficulty === 'medium' ||
      request.difficulty === 'hard'
    ) {
      diff = request.difficulty as QuestionDifficulty;
    }

    for (let i = 1; i <= count; i++) {
      fallbacks.push({
        questionBody: `Sample Question ${i}: What is the primary characteristic of ${request.subject}?`,
        questionType: 'single_choice',
        difficulty: diff,
        marks: 4,
        negativeMarks: 1,
        solutionExplanation: `Fallback explanation for question ${i}.`,
        options: [
          {
            optionText: 'Option A: Correct answer explanation',
            isCorrect: true,
            explanation: 'Correct choice.',
          },
          { optionText: 'Option B: Incorrect choice', isCorrect: false, explanation: 'Incorrect.' },
          { optionText: 'Option C: Incorrect choice', isCorrect: false, explanation: 'Incorrect.' },
          { optionText: 'Option D: Incorrect choice', isCorrect: false, explanation: 'Incorrect.' },
        ],
      });
    }
    return fallbacks;
  }
}
