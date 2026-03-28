import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';

@Injectable()
export class CorsGuard implements CanActivate {
  private readonly allowedOrigins: string[];
  private readonly allowedMethods = ['GET', 'POST'];

  constructor(private readonly configService: ConfigService) {
    this.allowedOrigins = this.configService.get<string[]>(
      'allowedOrigins',
      [],
    );
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const origin = request.headers.origin;

    // Handle preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      if (origin && this.isOriginAllowed(origin)) {
        this.addCorsHeaders(response, origin);
        response.status(204).send();
        return false; // Stop further processing for OPTIONS
      } else {
        throw new ForbiddenException('Origin not allowed');
      }
    }

    // For actual requests, check if origin is allowed
    if (origin) {
      if (!this.isOriginAllowed(origin)) {
        throw new ForbiddenException('Origin not allowed');
      }

      // Check if method is allowed
      if (!this.allowedMethods.includes(request.method)) {
        throw new ForbiddenException(
          `Method ${request.method} not allowed for cross-origin requests`,
        );
      }

      // Add CORS headers for allowed origin
      this.addCorsHeaders(response, origin);
    }

    return true;
  }

  private isOriginAllowed(origin: string): boolean {
    return this.allowedOrigins.includes(origin);
  }

  private addCorsHeaders(response: Response, origin: string): void {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader(
      'Access-Control-Allow-Methods',
      this.allowedMethods.join(', '),
    );
    response.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Request-ID',
    );
    response.setHeader('Access-Control-Allow-Credentials', 'true');
    response.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
  }
}
