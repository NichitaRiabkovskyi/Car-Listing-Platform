import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response } from 'express';

export const REQUEST_ID_KEY = 'requestId';

@Injectable()
export class RequestTrackerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    // Extract X-Request-ID from header or generate new UUID v4
    const requestId = this.getRequestId(request);

    // Attach request ID to the request object for access in controllers/services
    (request as any)[REQUEST_ID_KEY] = requestId;

    // Add X-Request-ID to response headers
    response.setHeader('X-Request-ID', requestId);

    return next.handle().pipe(
      tap(() => {
        // Request ID is already set in the header
        // This tap ensures the interceptor completes properly
      }),
    );
  }

  /**
   * Get request ID from X-Request-ID header or generate a new UUID v4
   */
  private getRequestId(request: Request): string {
    const headerRequestId = request.headers['x-request-id'];

    if (headerRequestId) {
      // Use client-provided request ID
      return Array.isArray(headerRequestId)
        ? headerRequestId[0]
        : headerRequestId;
    }

    // Generate new UUID v4
    return uuidv4();
  }
}
