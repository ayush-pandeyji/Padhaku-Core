export interface LogContext {
  requestId?: string;
  [key: string]: unknown;
}

/**
 * Enterprise-grade structured JSON logger service.
 * Formats all logging statements as single-line JSON strings to satisfy
 * log aggregation, observability, and dashboard filtering engines.
 */
export class LoggerService {
  private context: LogContext;

  constructor(context: LogContext = {}) {
    this.context = context;
  }

  /**
   * Creates a child logger carrying additional request/operational context.
   */
  public child(additionalContext: LogContext): LoggerService {
    return new LoggerService({
      ...this.context,
      ...additionalContext,
    });
  }

  private emit(
    level: 'info' | 'warn' | 'error' | 'debug',
    message: string,
    meta?: Record<string, unknown>,
  ) {
    const payload = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...this.context,
      ...meta,
    };

    // Use standard console methods matching standard log routing
    if (level === 'error') {
      console.error(JSON.stringify(payload));
    } else if (level === 'warn') {
      console.warn(JSON.stringify(payload));
    } else {
      console.log(JSON.stringify(payload));
    }
  }

  public info(message: string, meta?: Record<string, unknown>) {
    this.emit('info', message, meta);
  }

  public warn(message: string, meta?: Record<string, unknown>) {
    this.emit('warn', message, meta);
  }

  public error(message: string, meta?: Record<string, unknown>) {
    this.emit('error', message, meta);
  }

  public debug(message: string, meta?: Record<string, unknown>) {
    this.emit('debug', message, meta);
  }
}

// Export a default global static logger instance
export const Logger = new LoggerService({ service: 'padhaku-core' });
