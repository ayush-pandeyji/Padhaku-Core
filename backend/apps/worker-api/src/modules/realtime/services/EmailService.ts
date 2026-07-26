// src/modules/realtime/services/EmailService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';

export class EmailService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
    private readonly emailQueue?: any, // Queue binding
  ) {}

  /**
   * Enqueues an email for asynchronous template generation and sending.
   */
  async sendEmail(
    studentId: string | null,
    recipient: string,
    emailType: 'welcome' | 'weekly_progress' | 'password_reset' | 'certificate',
    subject: string,
    templateData: Record<string, any>,
  ): Promise<string> {
    this.logger.info('EmailService: queueing transactional email', { recipient, emailType });

    // 1. Create email log in D1
    const logId = await this.repository.logEmail(studentId, emailType, recipient, 'queued');

    // 2. Dispatch to email queue
    if (this.emailQueue) {
      await this.emailQueue.send({
        action: 'EMAIL_QUEUE',
        logId,
        studentId,
        recipient,
        emailType,
        subject,
        templateData,
      });
    }

    return logId;
  }

  /**
   * Sends the email directly via active provider (SendGrid/SES stub).
   */
  async sendViaProvider(recipient: string, subject: string, bodyHtml: string): Promise<boolean> {
    this.logger.info('EmailService: dispatching to downstream mail provider', { recipient, subject });
    
    // Simulate API call to provider (SendGrid/Resend)
    const success = true;
    if (!success) {
      throw new Error('Email provider API returned error 500');
    }
    return true;
  }
}
