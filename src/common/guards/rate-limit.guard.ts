import {
  Injectable,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';
import { Response } from 'express';

@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  protected async handleRequest(
    requestProps: ThrottlerRequest
  ): Promise<boolean> {
    const { context, limit, ttl, throttler, getTracker, generateKey, blockDuration } = requestProps;
    const response = context.switchToHttp().getResponse<Response>();
    const request = context.switchToHttp().getRequest();

    // Get the tracker key (IP address)
    const tracker = await getTracker(request, context);
    const key = generateKey(context, tracker, throttler.name || 'default');

    // Get the current count and TTL info
    const { totalHits, timeToExpire } = await this.storageService.increment(
      key,
      ttl,
      limit,
      blockDuration,
      throttler.name || 'default',
    );

    // Calculate remaining requests
    const remaining = Math.max(0, limit - totalHits);

    // Calculate reset time (current time + time to expire in seconds)
    const resetTime = Math.ceil(Date.now() / 1000) + Math.ceil(timeToExpire / 1000);

    // Add rate limit headers to response
    response.setHeader('X-RateLimit-Limit', limit);
    response.setHeader('X-RateLimit-Remaining', remaining);
    response.setHeader('X-RateLimit-Reset', resetTime);

    // Check if limit exceeded
    if (totalHits > limit) {
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }
}
