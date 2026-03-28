import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggerService implements NestLoggerService {
  private logLevel: string;

  constructor(private configService: ConfigService) {
    this.logLevel = this.configService.get<string>('logLevel', 'info');
  }

  private formatMessage(
    level: string,
    message: string,
    context?: string,
    requestId?: string,
  ): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? `[${context}]` : '';
    const requestIdStr = requestId ? `[RequestID: ${requestId}]` : '';
    return `${timestamp} [${level}] ${contextStr}${requestIdStr} ${message}`;
  }

  log(message: string, context?: string, requestId?: string) {
    console.log(this.formatMessage('INFO', message, context, requestId));
  }

  error(message: string, trace?: string, context?: string, requestId?: string) {
    console.error(this.formatMessage('ERROR', message, context, requestId));
    if (trace) {
      console.error(trace);
    }
  }

  warn(message: string, context?: string, requestId?: string) {
    console.warn(this.formatMessage('WARN', message, context, requestId));
  }

  debug(message: string, context?: string, requestId?: string) {
    if (this.logLevel === 'debug') {
      console.debug(this.formatMessage('DEBUG', message, context, requestId));
    }
  }

  verbose(message: string, context?: string, requestId?: string) {
    if (this.logLevel === 'verbose' || this.logLevel === 'debug') {
      console.log(this.formatMessage('VERBOSE', message, context, requestId));
    }
  }

  /**
   * Create a logger instance bound to a specific request ID
   * This allows services to log with request context without passing requestId to every call
   */
  withRequestId(requestId: string): RequestContextLogger {
    return new RequestContextLogger(this, requestId);
  }
}

/**
 * Logger wrapper that automatically includes request ID in all log entries
 */
export class RequestContextLogger {
  constructor(
    private logger: LoggerService,
    private requestId: string,
  ) {}

  log(message: string, context?: string) {
    this.logger.log(message, context, this.requestId);
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, trace, context, this.requestId);
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, context, this.requestId);
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, context, this.requestId);
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, context, this.requestId);
  }
}
