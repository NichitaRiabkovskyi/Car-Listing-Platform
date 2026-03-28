import { Controller, Get, HttpStatus, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { HealthService } from './health.service';
import { HealthCheckResponse } from '../common/interfaces/api-response.interface';

/**
 * HealthController
 * Handles health check endpoint
 * 
 * Validates Requirements:
 * - 2.1: Provide GET endpoint at /health
 * - 2.3: Return HTTP 200 with "healthy" status when dependencies are operational
 * - 2.4: Return HTTP 503 with "unhealthy" status when Storage_Service is unreachable
 * - 2.5: Include Request_ID in health check response
 */
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /**
   * Health check endpoint
   * 
   * @param req - Express request object (contains requestId from interceptor)
   * @param res - Express response object
   * @returns HealthCheckResponse with status and service checks
   */
  @Get()
  async check(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<Response<HealthCheckResponse>> {
    const requestId = (req as any).requestId || 'unknown';
    const timestamp = new Date().toISOString();

    const healthStatus = await this.healthService.checkHealth(requestId);

    const response: HealthCheckResponse = {
      success: healthStatus.status === 'healthy',
      status: healthStatus.status,
      checks: healthStatus.checks,
      requestId,
      timestamp,
    };

    const statusCode =
      healthStatus.status === 'healthy'
        ? HttpStatus.OK
        : HttpStatus.SERVICE_UNAVAILABLE;

    return res.status(statusCode).json(response);
  }
}
