import { Request } from 'express';
import { REQUEST_ID_KEY } from '../interceptors/request-tracker.interceptor';

/**
 * Extract request ID from Express request object
 * The request ID is attached by RequestTrackerInterceptor
 */
export function getRequestId(request: Request): string | undefined {
  return (request as any)[REQUEST_ID_KEY];
}
