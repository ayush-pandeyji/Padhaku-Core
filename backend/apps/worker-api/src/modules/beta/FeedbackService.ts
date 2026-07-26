// src/modules/beta/FeedbackService.ts
import { Logger } from '../../lib/logger/logger.service';

export interface BetaFeedbackPayload {
  userId: string;
  type: 'bug' | 'ai_feedback' | 'content_feedback';
  description: string;
  ratingScore?: number; // e.g. 1 to 5 stars
  metadata?: Record<string, any>;
}

export class FeedbackService {
  private static readonly logger = Logger;

  // Simple storage representation for telemetry logs in-memory
  private static readonly feedbackLogs: BetaFeedbackPayload[] = [];

  /**
   * Submit and persist user feedback records.
   */
  public static async submitFeedback(
    payload: BetaFeedbackPayload,
  ): Promise<{ success: boolean; id: string }> {
    const feedbackId = `fb-${crypto.randomUUID()}`;
    this.feedbackLogs.push(payload);

    this.logger.info('FeedbackService: Beta feedback logged successfully', {
      feedbackId,
      userId: payload.userId,
      type: payload.type,
    });

    return { success: true, id: feedbackId };
  }

  public static getAllFeedback(): BetaFeedbackPayload[] {
    return this.feedbackLogs;
  }

  public static clear() {
    this.feedbackLogs.length = 0;
  }
}
