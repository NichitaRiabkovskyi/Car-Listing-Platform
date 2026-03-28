import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces/api-response.interface';

/**
 * Global HTTP Exception Filter
 * Handles all HTTP exceptions and formats them consistently
 * 
 * Validates Requirements:
 * - 1.3: Return 400 for validation errors with field details
 * - 1.4: Return 400 for missing required fields
 * - 3.5: Return 400 with specific validation errors
 * - 6.1: Return all responses in JSON format
 * - 6.3: Error response format with success, error, message, and requestId
 * - 6.4: Include HTTP status code
 * - 6.5: Include timestamp in ISO 8601 format
 * - 10.1: Return 400 for validation errors with field details
 * - 10.2: Return 401 for authentication errors
 * - 10.3: Return 403 for forbidden operations
 * - 10.4: Return 404 for resource not found
 * - 10.5: Return 500 for internal server errors
 * - 10.6: Never expose sensitive information or stack traces
 * - 10.7: Log all errors with request ID, timestamp, and error details
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = (request as any).requestId || 'unknown';

    // Determine status code and error details
    let status: number;
    let errorResponse: ApiErrorResponse;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Handle structured error responses (from our controller)
      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'success' in exceptionResponse
      ) {
        errorResponse = exceptionResponse as ApiErrorResponse;
      } else {
        // Handle standard NestJS validation errors
        errorResponse = this.formatHttpException(
          exception,
          status,
          requestId,
        );
      }
    } else {
      // Handle unexpected errors
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = this.formatUnexpectedError(exception, requestId);
    }

    // Log the error
    this.logError(exception, requestId, status);

    // Send response
    response.status(status).json(errorResponse);
  }

  /**
   * Format HTTP exception into standard error response
   */
  private formatHttpException(
    exception: HttpException,
    status: number,
    requestId: string,
  ): ApiErrorResponse {
    const exceptionResponse = exception.getResponse();
    let message: string;
    let details: any;
    let errorType: string;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const responseObj = exceptionResponse as any;
      message = responseObj.message || exception.message;
      details = responseObj.details;

      // Handle class-validator errors
      if (Array.isArray(message)) {
        details = this.formatValidationErrors(message);
        message = 'Validation failed';
      }
    } else {
      message = exception.message;
    }

    // Determine error type based on status code
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        errorType = 'ValidationError';
        break;
      case HttpStatus.UNAUTHORIZED:
        errorType = 'UnauthorizedError';
        message = message || 'Unauthorized';
        break;
      case HttpStatus.FORBIDDEN:
        errorType = 'ForbiddenError';
        message = message || 'Forbidden';
        break;
      case HttpStatus.NOT_FOUND:
        errorType = 'NotFoundError';
        message = message || 'Resource not found';
        break;
      case HttpStatus.TOO_MANY_REQUESTS:
        errorType = 'RateLimitError';
        message = message || 'Too many requests';
        break;
      case HttpStatus.GATEWAY_TIMEOUT:
        errorType = 'TimeoutError';
        break;
      case HttpStatus.BAD_GATEWAY:
        errorType = 'StorageServiceError';
        break;
      default:
        errorType = 'HttpError';
    }

    return {
      success: false,
      error: errorType,
      message,
      details,
      requestId,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Format unexpected errors into standard error response
   * Never expose sensitive information or stack traces
   */
  private formatUnexpectedError(
    exception: unknown,
    requestId: string,
  ): ApiErrorResponse {
    return {
      success: false,
      error: 'InternalServerError',
      message: 'Internal server error',
      requestId,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Format class-validator validation errors
   */
  private formatValidationErrors(errors: any[]): any[] {
    return errors.map((error) => {
      if (typeof error === 'string') {
        return { message: error };
      }

      if (error.constraints) {
        return {
          field: error.property,
          message: Object.values(error.constraints).join(', '),
          value: error.value,
        };
      }

      return error;
    });
  }

  /**
   * Log error with request ID and timestamp
   * Includes full error details for internal debugging
   */
  private logError(exception: unknown, requestId: string, status: number): void {
    const timestamp = new Date().toISOString();
    const message =
      exception instanceof Error ? exception.message : 'Unknown error';
    const stack = exception instanceof Error ? exception.stack : undefined;

    if (status >= 500) {
      // Log server errors with full details
      this.logger.error(
        `[${requestId}] ${status} - ${message} at ${timestamp}`,
        stack,
      );
    } else {
      // Log client errors without stack trace
      this.logger.warn(
        `[${requestId}] ${status} - ${message} at ${timestamp}`,
      );
    }
  }
}
