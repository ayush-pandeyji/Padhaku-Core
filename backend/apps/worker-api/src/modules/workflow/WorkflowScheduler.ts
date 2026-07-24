// src/modules/workflow/WorkflowScheduler.ts
import { Logger } from '../../lib/logger/logger.service';

/**
 * WorkflowScheduler evaluates scheduling rules, cron strings, and timezone adjustments.
 * Supports a holiday skip policy to pause executions on public holidays.
 */
export class WorkflowScheduler {
  private readonly logger = Logger;

  // Simple static listing of holidays for skip policies
  private readonly publicHolidays = [
    '2026-01-01', // New Year
    '2026-12-25', // Christmas
    '2026-08-15', // Independence Day (IN)
    '2026-01-26', // Republic Day (IN)
  ];

  /**
   * Evaluates if a cron-triggered workflow should run at the specified date/time,
   * taking into account timezones and holiday override policies.
   */
  public shouldExecute(
    cronExpression: string,
    timezone: string = 'UTC',
    skipHolidays: boolean = true,
    currentDate: Date = new Date()
  ): boolean {
    // 1. Timezone offset formatting
    const localeString = currentDate.toLocaleString('en-US', { timeZone: timezone });
    const targetDate = new Date(localeString);
    const dateStr = targetDate.toISOString().split('T')[0];

    // 2. Holiday Skip check
    if (skipHolidays && this.publicHolidays.includes(dateStr)) {
      this.logger.info('WorkflowScheduler: Holiday skip policy matched. Execution paused.', { date: dateStr });
      return false;
    }

    // 3. Basic Cron evaluator (matches hour/minute patterns)
    // Supports standard strings like '0 1 * * *' (daily 1 AM), '* * * * *' (every minute)
    try {
      const parts = cronExpression.split(' ');
      if (parts.length !== 5) return false;

      const [min, hour, dayOfMonth, month, dayOfWeek] = parts;
      const tMin = targetDate.getMinutes();
      const tHour = targetDate.getHours();

      const minMatch = min === '*' || Number(min) === tMin;
      const hourMatch = hour === '*' || Number(hour) === tHour;
      
      // If hour and minute match, trigger the execution
      return minMatch && hourMatch;
    } catch (err) {
      this.logger.error('WorkflowScheduler: Failed to parse cron pattern', { cronExpression, error: err });
      return false;
    }
  }
}
