import { describe, expect, it } from 'vitest';
import type { TeacherRepository } from '../../../src/teacher/repositories/teacher.repository';
import { TeacherService } from '../../../src/teacher/services/teacher.service';
import type {
  NoteEntity,
  TeacherCalendarEventEntity,
  TeacherFileEntity,
  TeacherNotificationEntity,
  TeacherProfileEntity,
} from '../../../src/teacher/types/teacher.types';

describe('TeacherService Unit Tests', () => {
  const mockProfile: TeacherProfileEntity = {
    userId: 'usr-teacher-1',
    institutionName: 'IET Lucknow',
    qualification: 'M.Tech',
    bio: 'CS Educator',
    verificationStatus: 'unverified',
    contentCount: 0,
    isPublic: true,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockNote: NoteEntity = {
    id: 'note-1',
    title: 'DBMS Notes',
    slug: 'dbms-notes',
    subjectId: 'subj-1',
    topicId: 'topic-1',
    authorId: 'usr-teacher-1',
    contentMarkdown: 'DBMS is fun',
    estimatedReadMinutes: 10,
    status: 'draft',
    productId: 'PORTAL',
    version: 1,
    publishedAt: null,
    createdAt: 'now',
    updatedAt: 'now',
    deletedAt: null,
  };

  const mockTeacherRepo = {
    getProfile: async (userId: string) => (userId === 'usr-teacher-1' ? mockProfile : null),
    saveProfile: async (_userId: string, data: Partial<TeacherProfileEntity>) => ({
      ...mockProfile,
      ...data,
    }),
    getSettings: async (teacherId: string) => ({
      teacherId,
      theme: 'system',
      language: 'en',
      notificationEmail: true,
      notificationPush: true,
      createdAt: 'now',
      updatedAt: 'now',
    }),
    saveSettings: async (teacherId: string, data: Record<string, unknown>) => ({
      teacherId,
      theme: 'system',
      language: 'en',
      notificationEmail: true,
      notificationPush: true,
      createdAt: 'now',
      updatedAt: 'now',
      ...data,
    }),
    getNote: async (id: string) => (id === 'note-1' ? mockNote : null),
    updateNote: async (_id: string, data: Record<string, unknown>) => ({
      ...mockNote,
      ...data,
    }),
    createNote: async (authorId: string, data: Record<string, unknown>) => ({
      id: 'note-1',
      authorId,
      version: 1,
      publishedAt: null,
      createdAt: 'now',
      updatedAt: 'now',
      deletedAt: null,
      ...data,
    }),
    listQuestions: async () => [
      {
        id: 'q-1',
        subjectId: 'subj-1',
        topicId: 'topic-1',
        questionBody: 'What is a database?',
        questionType: 'single_choice',
        difficulty: 'easy',
        marks: 5,
        negativeMarks: 1,
        options: [{ optionText: 'Option A', isCorrect: 1 }],
        solutionExplanation: 'Exp',
      },
    ],
    listSubjects: async () => [
      {
        id: 'subj-1',
        name: 'Database Management Systems',
        code: 'CS-301',
        description: 'DBMS Core',
      },
    ],
    listCalendarEvents: async (teacherId: string) => [
      {
        id: 'evt-1',
        teacherId,
        classId: 'cls-1',
        title: 'DBMS Lecture',
        description: 'Lecture 1',
        startAt: '2026-07-24T10:00:00Z',
        endAt: '2026-07-24T11:00:00Z',
        eventType: 'lecture',
        createdAt: 'now',
        updatedAt: 'now',
      } as TeacherCalendarEventEntity,
    ],
    getCalendarEvent: async (id: string) =>
      ({
        id,
        teacherId: 'usr-teacher-1',
        classId: 'cls-1',
        title: 'DBMS Lecture',
        description: 'Lecture 1',
        startAt: '2026-07-24T10:00:00Z',
        endAt: '2026-07-24T11:00:00Z',
        eventType: 'lecture',
        createdAt: 'now',
        updatedAt: 'now',
      }) as TeacherCalendarEventEntity,
    createCalendarEvent: async (teacherId: string, data: Record<string, unknown>) =>
      ({
        id: 'evt-2',
        teacherId,
        classId: data.classId || null,
        title: data.title,
        description: data.description || null,
        startAt: data.startAt,
        endAt: data.endAt,
        eventType: data.eventType,
        createdAt: 'now',
        updatedAt: 'now',
      }) as TeacherCalendarEventEntity,
    deleteCalendarEvent: async () => true,
    listFiles: async (teacherId: string) => [
      {
        id: 'file-1',
        teacherId,
        fileName: 'DBMS_Syllabus.pdf',
        filePath: 'syllabi/dbms.pdf',
        fileSize: 102400,
        mimeType: 'application/pdf',
        createdAt: 'now',
      } as TeacherFileEntity,
    ],
    getFile: async (id: string) =>
      ({
        id,
        teacherId: 'usr-teacher-1',
        fileName: 'DBMS_Syllabus.pdf',
        filePath: 'syllabi/dbms.pdf',
        fileSize: 102400,
        mimeType: 'application/pdf',
        createdAt: 'now',
      }) as TeacherFileEntity,
    createFile: async (teacherId: string, data: Record<string, unknown>) =>
      ({
        id: 'file-2',
        teacherId,
        fileName: data.fileName,
        filePath: data.filePath,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        createdAt: 'now',
      }) as TeacherFileEntity,
    deleteFile: async () => true,
    listNotifications: async (teacherId: string) => [
      {
        id: 'notif-1',
        teacherId,
        title: 'Submission Received',
        message: 'Student A submitted Assignment 1.',
        isRead: false,
        createdAt: 'now',
      } as TeacherNotificationEntity,
    ],
    markNotificationRead: async () => true,
  } as unknown as TeacherRepository;

  const service = new TeacherService(mockTeacherRepo);

  it('should get teacher profile', async () => {
    const profile = await service.getProfile('usr-teacher-1');
    expect(profile.userId).toBe('usr-teacher-1');
    expect(profile.institutionName).toBe('IET Lucknow');
  });

  it('should update teacher profile', async () => {
    const updated = await service.updateProfile('usr-teacher-1', { bio: 'Database Expert' });
    expect(updated.bio).toBe('Database Expert');
  });

  it('should publish draft notes', async () => {
    const note = await service.publishNote('usr-teacher-1', 'note-1');
    expect(note.status).toBe('published');
  });

  it('should generate question paper from bank', async () => {
    const paper = await service.generateQuestionPaper('usr-teacher-1', {
      subjectId: 'subj-1',
      topicIds: ['topic-1'],
      totalMarks: 5,
      difficultyDistribution: { easy: 100, medium: 0, hard: 0 },
      questionTypes: ['single_choice'],
    });

    expect(paper.questions.length).toBe(1);
    expect(paper.totalMarksGenerated).toBe(5);
    expect(paper.questions[0].body).toBe('What is a database?');
  });

  it('should list subjects catalog', async () => {
    const subjects = await service.listSubjects();
    expect(subjects.length).toBe(1);
    expect(subjects[0].code).toBe('CS-301');
  });

  it('should perform calendar event CRUD', async () => {
    const events = await service.listCalendarEvents('usr-teacher-1');
    expect(events.length).toBe(1);
    expect(events[0].title).toBe('DBMS Lecture');

    const created = await service.createCalendarEvent('usr-teacher-1', {
      title: 'Midterm Exam',
      startAt: '2026-07-28T10:00:00Z',
      endAt: '2026-07-28T12:00:00Z',
      eventType: 'exam',
    });
    expect(created.title).toBe('Midterm Exam');
    expect(created.eventType).toBe('exam');

    const deleted = await service.deleteCalendarEvent('usr-teacher-1', 'evt-1');
    expect(deleted).toBe(true);
  });

  it('should perform files metadata CRUD', async () => {
    const files = await service.listFiles('usr-teacher-1');
    expect(files.length).toBe(1);
    expect(files[0].fileName).toBe('DBMS_Syllabus.pdf');

    const created = await service.createFile('usr-teacher-1', {
      fileName: 'Lecture_Slides.pptx',
      filePath: 'lectures/slides.pptx',
      fileSize: 2048000,
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    expect(created.fileName).toBe('Lecture_Slides.pptx');

    const deleted = await service.deleteFile('usr-teacher-1', 'file-1');
    expect(deleted).toBe(true);
  });

  it('should manage notifications log', async () => {
    const notifications = await service.listNotifications('usr-teacher-1');
    expect(notifications.length).toBe(1);
    expect(notifications[0].title).toBe('Submission Received');

    const marked = await service.markNotificationRead('usr-teacher-1', 'notif-1');
    expect(marked).toBe(true);
  });

  it('should generate high-fidelity AI questions and notes outline', async () => {
    const aiQuestions = await service.generateAIQuestions('usr-teacher-1', {
      subjectId: 'subj-1',
      count: 3,
      difficulty: 'hard',
    });
    expect(aiQuestions.length).toBe(3);
    expect(aiQuestions[0].difficulty).toBe('hard');

    const aiNotes = await service.generateAINotes('usr-teacher-1', {
      subjectId: 'subj-1',
      prompt: 'Include relational algebra examples',
    });
    expect(aiNotes.title).toContain('AI Note');
    expect(aiNotes.contentMarkdown).toContain('relational algebra examples');
  });
});
