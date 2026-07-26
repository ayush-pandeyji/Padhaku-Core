// src/modules/workflow/templates/automations.ts
import { WorkflowDefinition } from '../types/workflow.types';

export const automationTemplates: Record<string, WorkflowDefinition> = {
  daily_current_affairs: {
    id: 'tpl_daily_current_affairs',
    name: 'Daily Current Affairs digest compiler',
    trigger: 'cron',
    triggerContext: '0 1 * * *', // Daily 1:00 AM
    conditions: [{ field: 'category', operator: 'equals', value: 'tech' }],
    actions: [
      { type: 'generate_digest', params: { category: 'tech', numStories: 3 } },
      { type: 'generate_social', params: { platform: 'TELEGRAM_MESSAGE' } },
      { type: 'publish_cms', params: { destination: 'cms' } },
    ],
  },
  daily_quiz: {
    id: 'tpl_daily_quiz',
    name: 'Daily quiz builder',
    trigger: 'cron',
    triggerContext: '0 8 * * *', // Daily 8:00 AM
    conditions: [],
    actions: [
      { type: 'generate_quiz', params: { subject: 'General Engineering', numQuestions: 5 } },
      {
        type: 'notify_users',
        params: { channel: 'telegram', message: 'Your Daily Practice Quiz is active!' },
      },
    ],
  },
  weekly_quiz: {
    id: 'tpl_weekly_quiz',
    name: 'Weekly quiz consolidator',
    trigger: 'cron',
    triggerContext: '0 9 * * 0', // Sunday 9:00 AM
    conditions: [],
    actions: [{ type: 'generate_quiz', params: { subject: 'Weekly Review', numQuestions: 15 } }],
  },
  monthly_magazine: {
    id: 'tpl_monthly_magazine',
    name: 'Monthly engineering magazine compiler',
    trigger: 'cron',
    triggerContext: '0 0 1 * *', // 1st of month
    conditions: [],
    actions: [
      {
        type: 'generate_notes',
        params: { subject: 'Engineering Digest Monthly', noteType: 'cheat_sheet' },
      },
      { type: 'store_r2', params: { fileName: 'magazine-monthly.md' } },
    ],
  },
  exam_countdown: {
    id: 'tpl_exam_countdown',
    name: 'Exam countdown notifications',
    trigger: 'cron',
    triggerContext: '0 10 * * *',
    conditions: [{ field: 'exam', operator: 'equals', value: 'gate' }],
    actions: [{ type: 'notify_users', params: { channel: 'email', template: 'countdown_alert' } }],
  },
  gtu_revision: {
    id: 'tpl_gtu_revision',
    name: 'GTU Revision notes compiler',
    trigger: 'manual',
    conditions: [{ field: 'university', operator: 'equals', value: 'GTU' }],
    actions: [
      { type: 'generate_notes', params: { subject: 'Syllabus notes', noteType: 'revision' } },
    ],
  },
  gate_revision: {
    id: 'tpl_gate_revision',
    name: 'GATE Formulas sheets compiler',
    trigger: 'manual',
    conditions: [{ field: 'exam', operator: 'equals', value: 'gate' }],
    actions: [
      {
        type: 'generate_notes',
        params: { subject: 'GATE Engineering Mathematics', noteType: 'formula_sheet' },
      },
    ],
  },
  pdf_processing: {
    id: 'tpl_pdf_processing',
    name: 'Lecture slides processing pipeline',
    trigger: 'pdf_upload',
    conditions: [],
    actions: [
      { type: 'generate_notes', params: { noteType: 'chapter' } },
      { type: 'generate_quiz', params: { numQuestions: 5 } },
    ],
  },
  teacher_upload_pipeline: {
    id: 'tpl_teacher_upload_pipeline',
    name: 'Teacher uploaded resources pipeline',
    trigger: 'teacher_upload',
    conditions: [],
    actions: [
      { type: 'generate_notes', params: { noteType: 'short' } },
      { type: 'publish_cms', params: { destination: 'search' } },
    ],
  },
  social_campaign: {
    id: 'tpl_social_campaign',
    name: 'Automated social media campaign builder',
    trigger: 'student_action',
    conditions: [],
    actions: [{ type: 'generate_social', params: { platform: 'LINKEDIN_POST' } }],
  },
  weekly_analytics_report: {
    id: 'tpl_weekly_analytics_report',
    name: 'Weekly analytics report compiler',
    trigger: 'cron',
    triggerContext: '0 18 * * 5', // Friday 6:00 PM
    conditions: [],
    actions: [{ type: 'notify_users', params: { channel: 'email', template: 'weekly_stats' } }],
  },
  student_reminder: {
    id: 'tpl_student_reminder',
    name: 'Student daily activity reminder',
    trigger: 'cron',
    triggerContext: '0 20 * * *', // Daily 8:00 PM
    conditions: [],
    actions: [
      {
        type: 'notify_users',
        params: { channel: 'whatsapp', message: 'Continue your learning streak today!' },
      },
    ],
  },
  assignment_reminder: {
    id: 'tpl_assignment_reminder',
    name: 'Pending assignment countdown reminders',
    trigger: 'cron',
    triggerContext: '0 12 * * *',
    conditions: [],
    actions: [
      { type: 'notify_users', params: { channel: 'email', template: 'assignment_warning' } },
    ],
  },
};
