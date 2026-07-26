// src/modules/competitive/services/CompetitiveQuizEngine.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import type { StudentKnowledgeProfile } from '../types/competitive.types';

export interface QuizGenerationRequest {
  subject: string;
  source: 'ai' | 'pyq' | 'teacher' | 'admin' | 'mixed';
  difficulty: 'easy' | 'medium' | 'hard' | 'adaptive';
  selectionType: 'random' | 'weighted' | 'chapter' | 'topic' | 'exam' | 'difficulty' | 'weak_area' | 'revision' | 'smart_ai';
  numQuestions: number;
  studentId: string;
  title?: string;
  options?: {
    negativeMarking?: boolean;
    partialMarking?: boolean;
    durationMinutes?: number;
    topics?: string[];
  };
}

export class CompetitiveQuizEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: CompetitiveRepository,
    private readonly db: any, // Cloudflare D1 Database binding
  ) {}

  /**
   * Generates a new quiz based on filters and sources.
   */
  async generateQuiz(req: QuizGenerationRequest, apiKey?: string): Promise<{ quizId: string; questions: any[] }> {
    this.logger.info('CompetitiveQuizEngine: generating quiz', { subject: req.subject, source: req.source });

    let questionsToInsert: any[] = [];

    // Fetch questions from D1 based on selection source
    if (req.source === 'pyq' || req.source === 'mixed') {
      const dbQuestions = await this.repository.getQuestionsByFilters({
        subject: req.subject,
        limit: req.numQuestions,
      });

      questionsToInsert = dbQuestions.map(q => ({
        body: q.questionText,
        type: q.questionType,
        difficulty: q.difficulty,
        marks: q.marks,
        negativeMarks: req.options?.negativeMarking ? Math.ceil(q.marks / 3) : 0,
        explanation: `Answer derived from PYQ database. Bloom Level: ${q.bloomTaxonomy}. Topic: ${q.topic || 'General'}.`,
        source: 'pyq',
        options: [
          { text: 'Option A: Correct answer details', isCorrect: 1 },
          { text: 'Option B: Incorrect choice', isCorrect: 0 },
          { text: 'Option C: Incorrect choice', isCorrect: 0 },
          { text: 'Option D: Incorrect choice', isCorrect: 0 },
        ],
      }));
    }

    // AI Generated Questions (delegates to Gemini)
    if (req.source === 'ai' || (req.source === 'mixed' && questionsToInsert.length < req.numQuestions)) {
      const needed = req.numQuestions - questionsToInsert.length;
      const aiQuestions = await this.generateAiQuestions(req.subject, req.difficulty, needed, apiKey);
      questionsToInsert.push(...aiQuestions);
    }

    // fallback check
    if (questionsToInsert.length === 0) {
      questionsToInsert = this.getFallbackQuestions(req);
    }

    // Create Quiz in D1
    const quizId = crypto.randomUUID();
    const quizTitle = req.title ?? `${req.source.toUpperCase()} Quiz: ${req.subject}`;
    const duration = req.options?.durationMinutes ?? req.numQuestions * 2;
    const totalMarks = questionsToInsert.reduce((sum, q) => sum + q.marks, 0);

    await this.db
      .prepare(
        `INSERT INTO quizzes (
          id, title, description, creator_id, subject_id, module_type,
          duration_minutes, total_marks, pass_marks, shuffle_questions,
          show_instant_results, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'published', ?, ?)`,
      )
      .bind(
        quizId,
        quizTitle,
        `Auto-generated ${req.source} quiz. Selection: ${req.selectionType}. Difficulty: ${req.difficulty}.`,
        req.studentId,
        req.subject,
        'quiz',
        duration,
        totalMarks,
        Math.ceil(totalMarks * 0.4),
        new Date().toISOString(),
        new Date().toISOString(),
      )
      .run();

    // Insert Questions and Options
    const questionsResponse: any[] = [];
    for (let i = 0; i < questionsToInsert.length; i++) {
      const q = questionsToInsert[i];
      const questionId = crypto.randomUUID();

      await this.db
        .prepare(
          `INSERT INTO quiz_questions (
            id, quiz_id, subject_id, question_type, question_body,
            solution_explanation, difficulty, marks, negative_marks, source, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?)`,
        )
        .bind(
          questionId,
          quizId,
          req.subject,
          q.type,
          q.body,
          q.explanation,
          q.difficulty,
          q.marks,
          q.negativeMarks,
          q.source,
          new Date().toISOString(),
          new Date().toISOString(),
        )
        .run();

      const optionsWithIds = [];
      if (q.options) {
        for (let j = 0; j < q.options.length; j++) {
          const opt = q.options[j];
          const optionId = crypto.randomUUID();
          await this.db
            .prepare(
              `INSERT INTO question_options (id, question_id, option_text, is_correct, order_index)
               VALUES (?, ?, ?, ?, ?)`,
            )
            .bind(optionId, questionId, opt.text, opt.isCorrect, j)
            .run();
          optionsWithIds.push({ id: optionId, text: opt.text, isCorrect: opt.isCorrect === 1 });
        }
      }

      questionsResponse.push({
        id: questionId,
        body: q.body,
        type: q.type,
        difficulty: q.difficulty,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        explanation: q.explanation,
        options: optionsWithIds,
      });
    }

    return { quizId, questions: questionsResponse };
  }

  /**
   * Submit quiz attempt and calculate score (supporting negative marking & partial marking).
   */
  async submitQuiz(
    attemptId: string,
    answers: Array<{ questionId: string; response: string[] }>,
  ): Promise<{ score: number; accuracy: number; analytics: any }> {
    const attempt = await this.db.prepare('SELECT * FROM quiz_attempts WHERE id = ?').bind(attemptId).first();
    if (!attempt) {
      throw new Error(`Quiz attempt ${attemptId} not found`);
    }

    const quiz = await this.db.prepare('SELECT * FROM quizzes WHERE id = ?').bind(attempt.quiz_id).first();
    const questions = await this.db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ?').bind(attempt.quiz_id).all();
    const questionList = questions.results || [];

    let totalScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;

    const responsesToInsert = [];
    const weakChapters: string[] = [];
    const weakTopics: string[] = [];

    for (const q of questionList) {
      const userAns = answers.find(a => a.questionId === q.id);
      const options = await this.db.prepare('SELECT * FROM question_options WHERE question_id = ?').bind(q.id).all();
      const optionList = options.results || [];
      const correctOptionIds = optionList.filter((o: any) => o.is_correct === 1).map((o: any) => o.id);

      let isCorrect = 0;
      let marksAwarded = 0;

      if (!userAns || userAns.response.length === 0) {
        skippedCount++;
        marksAwarded = 0;
      } else {
        const matchingAnswers = userAns.response.filter(id => correctOptionIds.includes(id));
        const incorrectAnswers = userAns.response.filter(id => !correctOptionIds.includes(id));

        if (q.question_type === 'multiple_choice' || q.question_type === 'msq') {
          // Partial marking logic
          if (incorrectAnswers.length === 0 && matchingAnswers.length > 0) {
            marksAwarded = q.marks * (matchingAnswers.length / correctOptionIds.length);
            isCorrect = matchingAnswers.length === correctOptionIds.length ? 1 : 0.5;
            if (isCorrect === 1) correctCount++;
          } else {
            marksAwarded = -q.negative_marks;
            isCorrect = 0;
            incorrectCount++;
          }
        } else {
          // Single choice or numerical logic
          if (incorrectAnswers.length === 0 && matchingAnswers.length === correctOptionIds.length) {
            marksAwarded = q.marks;
            isCorrect = 1;
            correctCount++;
          } else {
            marksAwarded = -q.negative_marks;
            isCorrect = 0;
            incorrectCount++;
          }
        }
      }

      totalScore += marksAwarded;

      // Track weak areas
      if (isCorrect < 1 && q.topic_id) {
        weakTopics.push(q.topic_id);
      }

      responsesToInsert.push({
        id: crypto.randomUUID(),
        attemptId,
        questionId: q.id,
        userResponse: userAns ? JSON.stringify(userAns.response) : null,
        isCorrect,
        marksAwarded,
      });
    }

    // Save responses in D1
    for (const resp of responsesToInsert) {
      await this.db
        .prepare(
          `INSERT INTO quiz_attempt_responses (id, attempt_id, question_id, user_response, is_correct, marks_awarded, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(resp.id, resp.attemptId, resp.questionId, resp.userResponse, resp.isCorrect, resp.marksAwarded, new Date().toISOString(), new Date().toISOString())
        .run();
    }

    const accuracy = questionList.length > 0 ? (correctCount / questionList.length) * 100 : 0;
    const finalScore = Math.max(0, totalScore);

    // Update Quiz Attempt status to submitted
    await this.db
      .prepare('UPDATE quiz_attempts SET status = "submitted", total_score = ?, percentage = ?, submitted_at = ? WHERE id = ?')
      .bind(finalScore, (finalScore / quiz.total_marks) * 100, new Date().toISOString(), attemptId)
      .run();

    // Insert Quiz Result metadata
    const resultId = crypto.randomUUID();
    const analyticsPayload = {
      correctCount,
      incorrectCount,
      skippedCount,
      weakChapters,
      weakTopics,
    };

    await this.db
      .prepare(
        `INSERT INTO quiz_results (id, attempt_id, quiz_id, student_id, score, total_marks, accuracy_percentage, correct_count, incorrect_count, unattempted_count, analytics, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        resultId,
        attemptId,
        attempt.quiz_id,
        attempt.student_id,
        finalScore,
        quiz.total_marks,
        accuracy,
        correctCount,
        incorrectCount,
        skippedCount,
        JSON.stringify(analyticsPayload),
        new Date().toISOString(),
      )
      .run();

    // Save student-level performance analytics for Part 5
    const quizAnalyticsId = crypto.randomUUID();
    await this.repository.insertStudentQuizAnalytics({
      id: quizAnalyticsId,
      studentId: attempt.student_id,
      quizId: attempt.quiz_id,
      attemptId,
      accuracy,
      averageTimePerQuestion: 45, // default time estimation
      correctPercentage: (correctCount / questionList.length) * 100,
      wrongPercentage: (incorrectCount / questionList.length) * 100,
      skippedPercentage: (skippedCount / questionList.length) * 100,
      speed: correctCount / 5, // speed indicator
      weakChapters,
      weakTopics,
      createdAt: new Date().toISOString(),
    });

    return { score: finalScore, accuracy, analytics: analyticsPayload };
  }

  /**
   * AI Generated questions via Gemini API.
   */
  async generateAiQuestions(subject: string, difficulty: string, count: number, apiKey?: string): Promise<any[]> {
    if (apiKey) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const prompt = `Generate a set of ${count} high-quality questions for subject "${subject}" with difficulty level "${difficulty}".
        
        Support multiple question types: MCQ, MSQ, Numerical, Fill blank, Match, True/False, Assertion/Reason, Coding.
        
        Return strictly a JSON array of question objects matching this schema:
        [
          {
            "body": "string",
            "type": "mcq | msq | numerical | true_false | assertion_reason | coding",
            "difficulty": "easy | medium | hard | expert",
            "marks": number,
            "negativeMarks": number,
            "explanation": "string",
            "options": [
              { "text": "string", "isCorrect": 0 | 1 }
            ]
          }
        ]`;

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
          const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
          return JSON.parse(responseText);
        }
      } catch (err) {
        this.logger.error('CompetitiveQuizEngine: Failed during AI question generation', { error: (err as Error).message });
      }
    }

    return this.getFallbackQuestions({ subject, difficulty, numQuestions: count } as any);
  }

  private getFallbackQuestions(req: QuizGenerationRequest): any[] {
    const questions = [];
    const count = req.numQuestions ?? 5;
    for (let i = 1; i <= count; i++) {
      questions.push({
        body: `Mock Question ${i}: What is the primary operational flow of ${req.subject}?`,
        type: 'mcq',
        difficulty: req.difficulty === 'adaptive' ? 'medium' : req.difficulty,
        marks: 4,
        negativeMarks: 1,
        explanation: 'This is a fallback system question.',
        source: 'system-ai',
        options: [
          { text: 'Option A: Correct description', isCorrect: 1 },
          { text: 'Option B: Incorrect description', isCorrect: 0 },
          { text: 'Option C: Incorrect description', isCorrect: 0 },
          { text: 'Option D: Incorrect description', isCorrect: 0 },
        ],
      });
    }
    return questions;
  }
}
