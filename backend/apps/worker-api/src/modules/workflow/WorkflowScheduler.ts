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
    currentDate: Date = new Date(),
  ): boolean {
    // 1. Timezone offset formatting
    const localeString = currentDate.toLocaleString('en-US', { timeZone: timezone });
    const targetDate = new Date(localeString);
    const dateStr = targetDate.toISOString().split('T')[0];

    // 2. Holiday Skip check
    if (skipHolidays && this.publicHolidays.includes(dateStr)) {
      this.logger.info('WorkflowScheduler: Holiday skip policy matched. Execution paused.', {
        date: dateStr,
      });
      return false;
    }

    // 3. Robust Cron evaluator (matches minute, hour, dayOfMonth, month, dayOfWeek patterns)
    // Supports: '*', '*/N', list (e.g., '1,2,3'), range (e.g., '1-5'), and exact numbers.
    try {
      const parts = cronExpression.split(' ');
      if (parts.length !== 5) return false;

      const [min, hour, dayOfMonth, month, dayOfWeek] = parts;
      const tMin = targetDate.getMinutes();
      const tHour = targetDate.getHours();
      const tDayOfMonth = targetDate.getDate();
      const tMonth = targetDate.getMonth() + 1; // JS getMonth() is 0-indexed
      const tDayOfWeek = targetDate.getDay(); // JS getDay() is 0-6 (Sunday is 0)

      const matchPart = (pattern: string, value: number): boolean => {
        if (pattern === '*') return true;

        // Step patterns like */15 or */30
        if (pattern.startsWith('*/')) {
          const step = Number(pattern.substring(2));
          return !isNaN(step) && value % step === 0;
        }

        // Comma-separated lists like 1,2,3
        if (pattern.includes(',')) {
          return pattern.split(',').some((p) => matchPart(p, value));
        }

        // Ranges like 1-5
        if (pattern.includes('-')) {
          const [start, end] = pattern.split('-').map(Number);
          return !isNaN(start) && !isNaN(end) && value >= start && value <= end;
        }

        return Number(pattern) === value;
      };

      return (
        matchPart(min, tMin) &&
        matchPart(hour, tHour) &&
        matchPart(dayOfMonth, tDayOfMonth) &&
        matchPart(month, tMonth) &&
        matchPart(dayOfWeek, tDayOfWeek)
      );
    } catch (err) {
      this.logger.error('WorkflowScheduler: Failed to parse cron pattern', {
        cronExpression,
        error: err,
      });
      return false;
    }
  }
}
