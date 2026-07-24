import { NotFoundError, ValidationError } from '../../types/errors.types';
import { AIContainer } from '../../modules/ai/di/AIContainer';
import type { TeacherRepository } from '../repositories/teacher.repository';
import type {
  CreateClassMappingInput,
  CreateCommunicationInput,
  CreateNoteInput,
  CreateTeacherCalendarEventInput,
  CreateTeacherFileInput,
  GeneratedQuestionPaper,
  NoteEntity,
  QuestionPaperBlueprint,
  TeacherCalendarEventEntity,
  TeacherClassEntity,
  TeacherCommunicationEntity,
  TeacherFileEntity,
  TeacherNotificationEntity,
  TeacherProfileEntity,
  TeacherSettingsEntity,
  UpdateNoteInput,
} from '../types/teacher.types';

export class TeacherService {
  constructor(private readonly teacherRepository: TeacherRepository) {}

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Teacher Profile & Settings
  // ─────────────────────────────────────────────────────────────────────────────

  public async getProfile(userId: string): Promise<TeacherProfileEntity> {
    let profile = await this.teacherRepository.getProfile(userId);
    if (!profile) {
      profile = await this.teacherRepository.saveProfile(userId, {
        verificationStatus: 'unverified',
        contentCount: 0,
        isPublic: true,
      });
    }
    return profile;
  }

  public async updateProfile(
    userId: string,
    data: Partial<TeacherProfileEntity>,
  ): Promise<TeacherProfileEntity> {
    const { verificationStatus, contentCount, ...updatable } = data;

    await this.getProfile(userId);

    return await this.teacherRepository.saveProfile(userId, updatable);
  }

  public async getSettings(teacherId: string): Promise<TeacherSettingsEntity> {
    let settings = await this.teacherRepository.getSettings(teacherId);
    if (!settings) {
      settings = await this.teacherRepository.saveSettings(teacherId, {
        theme: 'system',
        language: 'en',
        notificationEmail: true,
        notificationPush: true,
      });
    }
    return settings;
  }

  public async updateSettings(
    teacherId: string,
    data: Partial<TeacherSettingsEntity>,
  ): Promise<TeacherSettingsEntity> {
    return await this.teacherRepository.saveSettings(teacherId, data);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Academic & Class Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listClasses(teacherId: string): Promise<TeacherClassEntity[]> {
    return await this.teacherRepository.listClasses(teacherId);
  }

  public async addClassMapping(
    teacherId: string,
    data: CreateClassMappingInput,
  ): Promise<TeacherClassEntity> {
    return await this.teacherRepository.addClassMapping(teacherId, data);
  }

  public async removeClassMapping(teacherId: string, id: string): Promise<boolean> {
    const cls = await this.teacherRepository.getClassMapping(id);
    if (!cls || cls.teacherId !== teacherId) {
      throw new NotFoundError('Class mapping not found or access denied.');
    }
    return await this.teacherRepository.removeClassMapping(id);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. Student Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listStudents(
    teacherId: string,
    filters?: { subjectId?: string; batchYear?: number },
  ): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listStudents(teacherId, filters);
  }

  public async getStudentDetail(
    teacherId: string,
    studentId: string,
  ): Promise<Record<string, unknown>> {
    const students = await this.listStudents(teacherId);
    const hasStudent = students.some((s) => s.id === studentId);
    if (!hasStudent) {
      throw new ValidationError('Student does not belong to any of your classes.');
    }

    const detail = await this.teacherRepository.getStudentDetail(studentId);
    if (!detail) throw new NotFoundError('Student details not found.');
    return detail;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Notes Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listNotes(authorId: string): Promise<NoteEntity[]> {
    return await this.teacherRepository.listNotes(authorId);
  }

  public async getNote(authorId: string, id: string): Promise<NoteEntity> {
    const note = await this.teacherRepository.getNote(id);
    if (!note || note.authorId !== authorId) {
      throw new NotFoundError('Note not found or access denied.');
    }
    return note;
  }

  public async createNote(authorId: string, data: CreateNoteInput): Promise<NoteEntity> {
    const note = await this.teacherRepository.createNote(authorId, data);

    const profile = await this.getProfile(authorId);
    await this.teacherRepository.saveProfile(authorId, {
      contentCount: profile.contentCount + 1,
    });

    return note;
  }

  public async updateNote(
    authorId: string,
    id: string,
    data: UpdateNoteInput,
  ): Promise<NoteEntity> {
    await this.getNote(authorId, id);
    return await this.teacherRepository.updateNote(id, data);
  }

  public async publishNote(authorId: string, id: string): Promise<NoteEntity> {
    await this.getNote(authorId, id);
    return await this.teacherRepository.updateNote(id, { status: 'published' });
  }

  public async deleteNote(authorId: string, id: string): Promise<boolean> {
    await this.getNote(authorId, id);
    const success = await this.teacherRepository.deleteNote(id);

    if (success) {
      const profile = await this.getProfile(authorId);
      await this.teacherRepository.saveProfile(authorId, {
        contentCount: Math.max(0, profile.contentCount - 1),
      });
    }
    return success;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. Assignment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listAssignments(teacherId: string): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listAssignments(teacherId);
  }

  public async getAssignment(teacherId: string, id: string): Promise<Record<string, unknown>> {
    const asgn = await this.teacherRepository.getAssignment(id);
    if (!asgn || asgn.creatorId !== teacherId) {
      throw new NotFoundError('Assignment not found or access denied.');
    }
    return asgn;
  }

  public async createAssignment(
    teacherId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return await this.teacherRepository.createAssignment(teacherId, data);
  }

  public async updateAssignment(
    teacherId: string,
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    await this.getAssignment(teacherId, id);
    return await this.teacherRepository.updateAssignment(id, data);
  }

  public async publishAssignment(teacherId: string, id: string): Promise<Record<string, unknown>> {
    await this.getAssignment(teacherId, id);
    return await this.teacherRepository.publishAssignment(id);
  }

  public async deleteAssignment(teacherId: string, id: string): Promise<boolean> {
    await this.getAssignment(teacherId, id);
    return await this.teacherRepository.deleteAssignment(id);
  }

  public async listSubmissions(
    teacherId: string,
    assignmentId: string,
  ): Promise<Record<string, unknown>[]> {
    await this.getAssignment(teacherId, assignmentId);
    return await this.teacherRepository.listSubmissions(assignmentId);
  }

  public async getSubmission(
    teacherId: string,
    submissionId: string,
  ): Promise<Record<string, unknown>> {
    const sub = await this.teacherRepository.getSubmission(submissionId);
    if (!sub) throw new NotFoundError('Submission not found.');

    await this.getAssignment(teacherId, sub.assignmentId as string);
    return sub;
  }

  public async evaluateSubmission(
    teacherId: string,
    submissionId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    await this.getSubmission(teacherId, submissionId);
    return await this.teacherRepository.evaluateSubmission(submissionId, teacherId, data);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. Assessment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listQuizzes(teacherId: string): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listQuizzes(teacherId);
  }

  public async getQuiz(teacherId: string, id: string): Promise<Record<string, unknown>> {
    const quiz = await this.teacherRepository.getQuiz(id);
    if (!quiz || quiz.creatorId !== teacherId) {
      throw new NotFoundError('Quiz not found or access denied.');
    }
    return quiz;
  }

  public async createQuiz(
    teacherId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return await this.teacherRepository.createQuiz(teacherId, data);
  }

  public async updateQuiz(
    teacherId: string,
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    await this.getQuiz(teacherId, id);
    return await this.teacherRepository.updateQuiz(id, data);
  }

  public async deleteQuiz(teacherId: string, id: string): Promise<boolean> {
    await this.getQuiz(teacherId, id);
    return await this.teacherRepository.deleteQuiz(id);
  }

  public async listAttempts(teacherId: string, quizId: string): Promise<Record<string, unknown>[]> {
    await this.getQuiz(teacherId, quizId);
    return await this.teacherRepository.listAttempts(quizId);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. Question Bank
  // ─────────────────────────────────────────────────────────────────────────────

  public async listQuestions(filters?: {
    subjectId?: string;
    topicId?: string;
    difficulty?: string;
  }): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listQuestions(filters);
  }

  public async getQuestion(id: string): Promise<Record<string, unknown>> {
    const q = await this.teacherRepository.getQuestion(id);
    if (!q) throw new NotFoundError('Question not found.');
    return q;
  }

  public async createQuestion(data: Record<string, unknown>): Promise<Record<string, unknown>> {
    return await this.teacherRepository.createQuestion(data);
  }

  public async updateQuestion(
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return await this.teacherRepository.updateQuestion(id, data);
  }

  public async deleteQuestion(id: string): Promise<boolean> {
    return await this.teacherRepository.deleteQuestion(id);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 8. AI Review Queue
  // ─────────────────────────────────────────────────────────────────────────────

  public async listReviewQueue(reviewerId: string): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listReviewQueue(reviewerId);
  }

  public async processReviewItem(
    reviewerId: string,
    id: string,
    action: 'approve' | 'reject',
    feedback?: string,
  ): Promise<Record<string, unknown>> {
    const queue = await this.listReviewQueue(reviewerId);
    const item = queue.find((i) => i.id === id);
    if (!item) {
      throw new NotFoundError('Review item not found or not assigned to you.');
    }

    const status = action === 'approve' ? 'approved' : 'rejected';
    return await this.teacherRepository.updateReviewQueueStatus(id, status, feedback);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 9. Analytics & Reports
  // ─────────────────────────────────────────────────────────────────────────────

  public async getAnalytics(teacherId: string): Promise<Record<string, unknown>> {
    const perf = await this.teacherRepository.getPerformanceAnalytics(teacherId);
    const engagement = await this.teacherRepository.getEngagementAnalytics(teacherId);

    return {
      performance: perf,
      engagement: engagement,
    };
  }

  public async generateReport(
    teacherId: string,
    format: 'json' | 'csv',
  ): Promise<Record<string, unknown>> {
    const students = await this.listStudents(teacherId);
    const analytics = await this.getAnalytics(teacherId);

    if (format === 'csv') {
      const headers = ['Student ID', 'Full Name', 'Email', 'Batch Year', 'Enrollment Number'];
      const rows = students.map((s) => [
        s.id,
        s.fullName,
        s.email,
        s.batchYear,
        s.enrollmentNumber || 'N/A',
      ]);
      const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      return { csvContent };
    }

    return {
      generatedAt: new Date().toISOString(),
      summary: analytics,
      studentsList: students,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Dashboard & Communication
  // ─────────────────────────────────────────────────────────────────────────────

  public async getDashboardSummary(teacherId: string): Promise<Record<string, unknown>> {
    return await this.teacherRepository.getDashboardSummary(teacherId);
  }

  public async listCommunications(teacherId: string): Promise<TeacherCommunicationEntity[]> {
    return await this.teacherRepository.listCommunications(teacherId);
  }

  public async createCommunication(
    teacherId: string,
    data: CreateCommunicationInput,
  ): Promise<TeacherCommunicationEntity> {
    return await this.teacherRepository.createCommunication(teacherId, data);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 11. Question Paper Generator (Architecture Ready)
  // ─────────────────────────────────────────────────────────────────────────────

  public async generateQuestionPaper(
    teacherId: string,
    blueprint: QuestionPaperBlueprint,
  ): Promise<GeneratedQuestionPaper> {
    const bank = await this.listQuestions({ subjectId: blueprint.subjectId });
    if (bank.length === 0) {
      throw new ValidationError('Question Bank contains no questions for this subject.');
    }

    let pool = bank;
    if (blueprint.topicIds && blueprint.topicIds.length > 0) {
      pool = bank.filter((q) => q.topicId && blueprint.topicIds.includes(q.topicId as string));
    }

    const easyPool = pool.filter((q) => q.difficulty === 'easy');
    const mediumPool = pool.filter((q) => q.difficulty === 'medium' || q.difficulty === 'expert');
    const hardPool = pool.filter((q) => q.difficulty === 'hard');

    const easyMarksTarget = (blueprint.totalMarks * blueprint.difficultyDistribution.easy) / 100;
    const mediumMarksTarget =
      (blueprint.totalMarks * blueprint.difficultyDistribution.medium) / 100;
    const hardMarksTarget = (blueprint.totalMarks * blueprint.difficultyDistribution.hard) / 100;

    const selectQuestions = (questionPool: Record<string, unknown>[], marksTarget: number) => {
      const selected = [];
      let total = 0;
      for (const q of questionPool) {
        const marks = Number(q.marks || 0);
        if (total + marks <= marksTarget + 2) {
          selected.push(q);
          total += marks;
        }
      }
      return selected;
    };

    const selectedEasy = selectQuestions(easyPool, easyMarksTarget);
    const selectedMedium = selectQuestions(mediumPool, mediumMarksTarget);
    const selectedHard = selectQuestions(hardPool, hardMarksTarget);

    const questions = [...selectedEasy, ...selectedMedium, ...selectedHard];
    const generatedMarks = questions.reduce((sum, q) => sum + Number(q.marks || 0), 0);

    return {
      paperId: crypto.randomUUID(),
      subjectId: blueprint.subjectId,
      topicsSelected: blueprint.topicIds,
      totalMarksRequested: blueprint.totalMarks,
      totalMarksGenerated: generatedMarks,
      difficultyDistributionApplied: blueprint.difficultyDistribution,
      generatedAt: new Date().toISOString(),
      creatorId: teacherId,
      questions: questions.map((q) => ({
        id: q.id as string,
        body: q.questionBody as string,
        type: q.questionType as string,
        difficulty: q.difficulty as string,
        marks: Number(q.marks || 0),
        negativeMarks: Number(q.negativeMarks || 0),
        options: (q.options || []) as Record<string, unknown>[],
        solutionExplanation: (q.solutionExplanation as string) || null,
      })),
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 12. Additional Completeness Features (Subjects, Files, Calendar, Notifications)
  // ─────────────────────────────────────────────────────────────────────────────

  public async listSubjects(): Promise<Record<string, unknown>[]> {
    return await this.teacherRepository.listSubjects();
  }

  public async listCalendarEvents(teacherId: string): Promise<TeacherCalendarEventEntity[]> {
    return await this.teacherRepository.listCalendarEvents(teacherId);
  }

  public async getCalendarEvent(
    teacherId: string,
    id: string,
  ): Promise<TeacherCalendarEventEntity> {
    const event = await this.teacherRepository.getCalendarEvent(id);
    if (!event || event.teacherId !== teacherId) {
      throw new NotFoundError('Calendar event not found or access denied.');
    }
    return event;
  }

  public async createCalendarEvent(
    teacherId: string,
    data: CreateTeacherCalendarEventInput,
  ): Promise<TeacherCalendarEventEntity> {
    return await this.teacherRepository.createCalendarEvent(teacherId, data);
  }

  public async deleteCalendarEvent(teacherId: string, id: string): Promise<boolean> {
    await this.getCalendarEvent(teacherId, id);
    return await this.teacherRepository.deleteCalendarEvent(id);
  }

  public async listFiles(teacherId: string): Promise<TeacherFileEntity[]> {
    return await this.teacherRepository.listFiles(teacherId);
  }

  public async getFile(teacherId: string, id: string): Promise<TeacherFileEntity> {
    const file = await this.teacherRepository.getFile(id);
    if (!file || file.teacherId !== teacherId) {
      throw new NotFoundError('File not found or access denied.');
    }
    return file;
  }

  public async createFile(
    teacherId: string,
    data: CreateTeacherFileInput,
  ): Promise<TeacherFileEntity> {
    return await this.teacherRepository.createFile(teacherId, data);
  }

  public async deleteFile(teacherId: string, id: string): Promise<boolean> {
    await this.getFile(teacherId, id);
    return await this.teacherRepository.deleteFile(id);
  }

  public async listNotifications(teacherId: string): Promise<TeacherNotificationEntity[]> {
    return await this.teacherRepository.listNotifications(teacherId);
  }

  public async markNotificationRead(teacherId: string, id: string): Promise<boolean> {
    const list = await this.listNotifications(teacherId);
    const hasNotification = list.some((n) => n.id === id);
    if (!hasNotification) {
      throw new NotFoundError('Notification not found or access denied.');
    }
    return await this.teacherRepository.markNotificationRead(id);
  }

  public async generateAIQuestions(
    _teacherId: string,
    options: {
      subjectId: string;
      topicId?: string;
      prompt?: string;
      count?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
    },
    apiKey?: string,
  ): Promise<Record<string, unknown>[]> {
    const count = options.count || 5;
    const difficulty = options.difficulty || 'medium';

    if (!apiKey) {
      const generated = [];
      for (let i = 1; i <= count; i++) {
        generated.push({
          id: crypto.randomUUID(),
          subjectId: options.subjectId,
          topicId: options.topicId || null,
          questionType: 'single_choice',
          questionBody: `Generated AI Question ${i} for topic ${options.topicId || 'general'} with prompt: "${options.prompt || 'None'}"`,
          solutionExplanation: `Explanation for generated question ${i}`,
          difficulty,
          marks: difficulty === 'easy' ? 2 : difficulty === 'medium' ? 4 : 8,
          negativeMarks: 1,
          source: 'ai',
          status: 'approved',
          options: [
            { optionText: 'Option A (Correct)', isCorrect: true, explanation: 'This is correct.' },
            { optionText: 'Option B', isCorrect: false, explanation: 'This is incorrect.' },
            { optionText: 'Option C', isCorrect: false, explanation: 'This is incorrect.' },
            { optionText: 'Option D', isCorrect: false, explanation: 'This is incorrect.' },
          ],
        });
      }
      return generated;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Generate exactly ${count} multiple choice questions with options and explanations for subject: ${options.subjectId}, topic: ${options.topicId || 'general'}, difficulty: ${difficulty}. User instructions: ${options.prompt || 'None'}. Return strictly a JSON array matching the schema: [{"questionBody": "...", "solutionExplanation": "...", "options": [{"optionText": "...", "isCorrect": true/false, "explanation": "..."}]}]. Do not include markdown code block formatting (no \`\`\`json).`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      const resData = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = resData.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const cleanJson = text
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleanJson) as Record<string, unknown>[];

      return parsed.map((q) => ({
        id: crypto.randomUUID(),
        subjectId: options.subjectId,
        topicId: options.topicId || null,
        questionType: 'single_choice',
        questionBody: q.questionBody || 'AI Generated Question',
        solutionExplanation: q.solutionExplanation || 'AI Explanation',
        difficulty,
        marks: difficulty === 'easy' ? 2 : difficulty === 'medium' ? 4 : 8,
        negativeMarks: 1,
        source: 'ai',
        status: 'approved',
        options: Array.isArray(q.options)
          ? q.options.map((opt: Record<string, unknown>) => ({
              optionText: opt.optionText || 'Option',
              isCorrect: !!opt.isCorrect,
              explanation: opt.explanation || null,
            }))
          : [],
      }));
    } catch (err) {
      const error = err as Error;
      throw new Error(`AI generation request failed: ${error.message}`);
    }
  }

  public async generateAINotes(
    _teacherId: string,
    options: {
      subjectId: string;
      topicId?: string;
      prompt?: string;
    },
    apiKey?: string,
  ): Promise<Record<string, unknown>> {
    if (!apiKey) {
      return {
        title: `AI Note on ${options.topicId || 'General Topic'}`,
        slug: `ai-note-${Date.now()}`,
        subjectId: options.subjectId,
        topicId: options.topicId || null,
        contentMarkdown: `## Introduction\nThis is a high-fidelity generated note outline for topic ${options.topicId || 'general'}.\n\n### Core Concept\n${options.prompt || 'No additional details provided.'}`,
        estimatedReadMinutes: 10,
        status: 'draft',
      };
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Generate a structured note outline in markdown format for subject: ${options.subjectId}, topic: ${options.topicId || 'general'}. Prompt detail: ${options.prompt || 'None'}. Return strictly a JSON object matching this schema: {"title": "...", "contentMarkdown": "..."}. Do not include markdown code block formatting (no \`\`\`json).`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      const resData = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = resData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const cleanJson = text
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleanJson) as Record<string, unknown>;

      return {
        title: parsed.title || `AI Generated Note on ${options.topicId || 'General'}`,
        slug: `ai-note-${Date.now()}`,
        subjectId: options.subjectId,
        topicId: options.topicId || null,
        contentMarkdown: parsed.contentMarkdown || '# Outline\nAI Outline details here.',
        estimatedReadMinutes: 5,
        status: 'draft',
      };
    } catch (err) {
      const error = err as Error;
      throw new Error(`AI generation request failed: ${error.message}`);
    }
  }

  public async generateStudioContent(
    _teacherId: string,
    options: {
      format: string;
      subject: string;
      promptText?: string;
    },
    env?: any,
  ): Promise<{ content: string }> {
    const aiDeps = AIContainer.getDependencies(env);
    const geminiService = aiDeps.geminiService;

    const prompt = `
You are Padhaku AI Studio, an enterprise pedagogical content authoring assistant.
Generate educational content for the format: "${options.format}".
Subject / Topic: "${options.subject}"
Additional User context instructions: "${options.promptText || 'None'}"

Provide high-quality, professional, and syllabus-aligned educational content matching the format requirement. Use markdown.
`;

    try {
      const response = await geminiService.generate(prompt);
      return { content: response };
    } catch (err) {
      aiDeps.logger.error('TeacherService: generateStudioContent failed', { error: err });
      return {
        content: `### Generated AI Content Outline for: **${options.subject}** (${options.format})\n\nFailed to invoke live Gemini service: ${err instanceof Error ? err.message : String(err)}.\n\nHere is a fallback outline preview for ${options.format}.`,
      };
    }
  }
}
