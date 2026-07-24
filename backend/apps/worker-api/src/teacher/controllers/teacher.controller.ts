import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { TeacherRepository } from '../repositories/teacher.repository';
import { TeacherService } from '../services/teacher.service';
import type {
  CreateClassMappingInput,
  CreateCommunicationInput,
  CreateNoteInput,
  CreateTeacherCalendarEventInput,
  CreateTeacherFileInput,
  QuestionPaperBlueprint,
  UpdateNoteInput,
} from '../types/teacher.types';

export class TeacherController {
  private getService(c: Context): TeacherService {
    const repo = new TeacherRepository(c.env.DB);
    return new TeacherService(repo);
  }

  private getTeacherId(c: Context): string {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');
    return principal.userId;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Teacher Profile & Settings
  // ─────────────────────────────────────────────────────────────────────────────

  public getProfile = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const profile = await service.getProfile(teacherId);
    return sendSuccess(c, { profile }, 200);
  };

  public updateProfile = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body');
    const service = this.getService(c);
    const profile = await service.updateProfile(teacherId, body);
    return sendSuccess(c, { profile }, 200);
  };

  public getSettings = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const settings = await service.getSettings(teacherId);
    return sendSuccess(c, { settings }, 200);
  };

  public updateSettings = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body');
    const service = this.getService(c);
    const settings = await service.updateSettings(teacherId, body);
    return sendSuccess(c, { settings }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Academic & Class Management
  // ─────────────────────────────────────────────────────────────────────────────

  public listClasses = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const classes = await service.listClasses(teacherId);
    return sendSuccess(c, { classes }, 200);
  };

  public addClassMapping = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as CreateClassMappingInput;
    const service = this.getService(c);
    const mapping = await service.addClassMapping(teacherId, body);
    return sendSuccess(c, { classMapping: mapping }, 201);
  };

  public removeClassMapping = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const success = await service.removeClassMapping(teacherId, id);
    return sendSuccess(c, { success }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. Student Management
  // ─────────────────────────────────────────────────────────────────────────────

  public listStudents = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const subjectId = c.req.query('subjectId');
    const batchYear = c.req.query('batchYear') ? Number(c.req.query('batchYear')) : undefined;
    const service = this.getService(c);
    const students = await service.listStudents(teacherId, { subjectId, batchYear });
    return sendSuccess(c, { students, total: students.length }, 200);
  };

  public getStudentDetail = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const detail = await service.getStudentDetail(teacherId, id);
    return sendSuccess(c, { student: detail }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Notes Management
  // ─────────────────────────────────────────────────────────────────────────────

  public listNotes = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const notes = await service.listNotes(teacherId);
    return sendSuccess(c, { notes, total: notes.length }, 200);
  };

  public getNote = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const note = await service.getNote(teacherId, id);
    return sendSuccess(c, { note }, 200);
  };

  public createNote = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as CreateNoteInput;
    const service = this.getService(c);
    const note = await service.createNote(teacherId, body);
    return sendSuccess(c, { note }, 201);
  };

  public updateNote = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const body = c.get('body') as UpdateNoteInput;
    const service = this.getService(c);
    const note = await service.updateNote(teacherId, id, body);
    return sendSuccess(c, { note }, 200);
  };

  public publishNote = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const note = await service.publishNote(teacherId, id);
    return sendSuccess(c, { note }, 200);
  };

  public deleteNote = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const success = await service.deleteNote(teacherId, id);
    return sendSuccess(c, { success }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. Assignment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public listAssignments = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const assignments = await service.listAssignments(teacherId);
    return sendSuccess(c, { assignments, total: assignments.length }, 200);
  };

  public getAssignment = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const assignment = await service.getAssignment(teacherId, id);
    return sendSuccess(c, { assignment }, 200);
  };

  public createAssignment = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body');
    const service = this.getService(c);
    const assignment = await service.createAssignment(teacherId, body);
    return sendSuccess(c, { assignment }, 201);
  };

  public updateAssignment = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const assignment = await service.updateAssignment(teacherId, id, body);
    return sendSuccess(c, { assignment }, 200);
  };

  public publishAssignment = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const assignment = await service.publishAssignment(teacherId, id);
    return sendSuccess(c, { assignment }, 200);
  };

  public deleteAssignment = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const success = await service.deleteAssignment(teacherId, id);
    return sendSuccess(c, { success }, 200);
  };

  public listSubmissions = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const assignmentId = c.req.param('id') || '';
    const service = this.getService(c);
    const submissions = await service.listSubmissions(teacherId, assignmentId);
    return sendSuccess(c, { submissions, total: submissions.length }, 200);
  };

  public getSubmission = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const submissionId = c.req.param('id') || '';
    const service = this.getService(c);
    const submission = await service.getSubmission(teacherId, submissionId);
    return sendSuccess(c, { submission }, 200);
  };

  public evaluateSubmission = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const submissionId = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const submission = await service.evaluateSubmission(teacherId, submissionId, body);
    return sendSuccess(c, { submission }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. Assessment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public listQuizzes = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const quizzes = await service.listQuizzes(teacherId);
    return sendSuccess(c, { quizzes, total: quizzes.length }, 200);
  };

  public getQuiz = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const quiz = await service.getQuiz(teacherId, id);
    return sendSuccess(c, { quiz }, 200);
  };

  public createQuiz = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body');
    const service = this.getService(c);
    const quiz = await service.createQuiz(teacherId, body);
    return sendSuccess(c, { quiz }, 201);
  };

  public updateQuiz = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const quiz = await service.updateQuiz(teacherId, id, body);
    return sendSuccess(c, { quiz }, 200);
  };

  public deleteQuiz = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const success = await service.deleteQuiz(teacherId, id);
    return sendSuccess(c, { success }, 200);
  };

  public listAttempts = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const quizId = c.req.param('id') || '';
    const service = this.getService(c);
    const attempts = await service.listAttempts(teacherId, quizId);
    return sendSuccess(c, { attempts, total: attempts.length }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. Question Bank
  // ─────────────────────────────────────────────────────────────────────────────

  public listQuestions = async (c: Context): Promise<Response> => {
    const subjectId = c.req.query('subjectId');
    const topicId = c.req.query('topicId');
    const difficulty = c.req.query('difficulty');
    const service = this.getService(c);
    const questions = await service.listQuestions({ subjectId, topicId, difficulty });
    return sendSuccess(c, { questions, total: questions.length }, 200);
  };

  public getQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const question = await service.getQuestion(id);
    return sendSuccess(c, { question }, 200);
  };

  public createQuestion = async (c: Context): Promise<Response> => {
    const body = c.get('body');
    const service = this.getService(c);
    const question = await service.createQuestion(body);
    return sendSuccess(c, { question }, 201);
  };

  public updateQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const question = await service.updateQuestion(id, body);
    return sendSuccess(c, { question }, 200);
  };

  public deleteQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const success = await service.deleteQuestion(id);
    return sendSuccess(c, { success }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 8. AI Review Queue
  // ─────────────────────────────────────────────────────────────────────────────

  public listReviewQueue = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const items = await service.listReviewQueue(teacherId);
    return sendSuccess(c, { reviewItems: items, total: items.length }, 200);
  };

  public approveReviewItem = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const { feedback } = (await c.req.json().catch(() => ({}))) as { feedback?: string };
    const service = this.getService(c);
    const result = await service.processReviewItem(teacherId, id, 'approve', feedback);
    return sendSuccess(c, { reviewItem: result }, 200);
  };

  public rejectReviewItem = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const { feedback } = (await c.req.json().catch(() => ({}))) as { feedback?: string };
    const service = this.getService(c);
    const result = await service.processReviewItem(teacherId, id, 'reject', feedback);
    return sendSuccess(c, { reviewItem: result }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 9. Analytics & Reports
  // ─────────────────────────────────────────────────────────────────────────────

  public getAnalytics = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const analytics = await service.getAnalytics(teacherId);
    return sendSuccess(c, { analytics }, 200);
  };

  public generateReport = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const format = (c.req.query('format') || 'json') as 'json' | 'csv';
    const service = this.getService(c);
    const report = await service.generateReport(teacherId, format);
    return sendSuccess(c, report, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Dashboard & Communication
  // ─────────────────────────────────────────────────────────────────────────────

  public getDashboardSummary = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const summary = await service.getDashboardSummary(teacherId);
    return sendSuccess(c, { summary }, 200);
  };

  public listCommunications = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const communications = await service.listCommunications(teacherId);
    return sendSuccess(c, { communications, total: communications.length }, 200);
  };

  public createCommunication = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as CreateCommunicationInput;
    const service = this.getService(c);
    const communication = await service.createCommunication(teacherId, body);
    return sendSuccess(c, { communication }, 201);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 11. Question Paper Generator (Architecture Ready)
  // ─────────────────────────────────────────────────────────────────────────────

  public generateQuestionPaper = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as QuestionPaperBlueprint;
    const service = this.getService(c);
    const paper = await service.generateQuestionPaper(teacherId, body);
    return sendSuccess(c, { questionPaper: paper }, 200);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 12. Additional Completeness Features (Subjects, Files, Calendar, Notifications)
  // ─────────────────────────────────────────────────────────────────────────────

  public listSubjects = async (c: Context): Promise<Response> => {
    const service = this.getService(c);
    const subjects = await service.listSubjects();
    return sendSuccess(c, { subjects }, 200);
  };

  public listCalendarEvents = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const events = await service.listCalendarEvents(teacherId);
    return sendSuccess(c, { calendarEvents: events }, 200);
  };

  public createCalendarEvent = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as CreateTeacherCalendarEventInput;
    const service = this.getService(c);
    const event = await service.createCalendarEvent(teacherId, body);
    return sendSuccess(c, { calendarEvent: event }, 201);
  };

  public deleteCalendarEvent = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    await service.deleteCalendarEvent(teacherId, id);
    return sendSuccess(c, { message: 'Calendar event deleted successfully.' }, 200);
  };

  public listFiles = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const files = await service.listFiles(teacherId);
    return sendSuccess(c, { files }, 200);
  };

  public createFile = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as CreateTeacherFileInput;
    const service = this.getService(c);
    const file = await service.createFile(teacherId, body);
    return sendSuccess(c, { file }, 201);
  };

  public deleteFile = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    await service.deleteFile(teacherId, id);
    return sendSuccess(c, { message: 'File reference deleted successfully.' }, 200);
  };

  public listNotifications = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const service = this.getService(c);
    const notifications = await service.listNotifications(teacherId);
    return sendSuccess(c, { notifications }, 200);
  };

  public markNotificationRead = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    await service.markNotificationRead(teacherId, id);
    return sendSuccess(c, { message: 'Notification marked as read.' }, 200);
  };

  public generateAIQuestions = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as {
      subjectId: string;
      topicId?: string;
      prompt?: string;
      count?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
    };
    const service = this.getService(c);
    const apiKey = c.env.GEMINI_API_KEY as string | undefined;
    const questions = await service.generateAIQuestions(teacherId, body, apiKey);
    return sendSuccess(c, { questions }, 200);
  };

  public generateAINotes = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as {
      subjectId: string;
      topicId?: string;
      prompt?: string;
    };
    const service = this.getService(c);
    const apiKey = c.env.GEMINI_API_KEY as string | undefined;
    const note = await service.generateAINotes(teacherId, body, apiKey);
    return sendSuccess(c, { noteOutline: note }, 200);
  };

  public generateAIStudioContent = async (c: Context): Promise<Response> => {
    const teacherId = this.getTeacherId(c);
    const body = c.get('body') as {
      format: string;
      subject: string;
      promptText?: string;
    };
    const service = this.getService(c);
    const result = await service.generateStudioContent(teacherId, body, c.env);
    return sendSuccess(c, result, 200);
  };
}
