// src/modules/notification/types/notification.types.ts

export type NotificationChannel = 'email' | 'whatsapp' | 'telegram' | 'in_app';

export type DeliveryStatus = 
  | 'queued' 
  | 'sent' 
  | 'delivered' 
  | 'opened' 
  | 'clicked' 
  | 'failed' 
  | 'retried' 
  | 'cancelled';

export interface NotificationTemplate {
  slug: string;
  subjectTemplate?: string;
  bodyTemplate: string; // Markdown/HTML compatible
  version: string;
  language: string;
  variables: string[];
}

export interface UserNotificationPreferences {
  userId: string;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  telegramEnabled: boolean;
  inAppEnabled: boolean;
  categories: {
    studyReminders: boolean;
    assignments: boolean;
    currentAffairs: boolean;
    examAlerts: boolean;
  };
}

export interface NotificationDeliveryLog {
  id: string;
  userId: string;
  channel: NotificationChannel;
  templateSlug: string;
  status: DeliveryStatus;
  sentAt: string;
  openedAt?: string;
  clickedAt?: string;
  variablesUsed: Record<string, string>;
  error?: string;
}

export interface NotificationSegment {
  branch?: string;
  semester?: number;
  department?: string;
  exam?: 'GATE' | 'JEE' | 'NEET' | 'GTU' | 'NONE';
  performanceRange?: { min: number; max: number };
}
