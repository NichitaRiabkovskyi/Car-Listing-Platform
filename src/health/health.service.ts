import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from '../car-listing/storage.service';

/**
 * HealthService
 * Provides health check functionality for the application
 * 
 * Validates Requirements:
 * - 2.2: Verify connectivity to Storage_Service
 */
@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly storageService: StorageService) {}

  /**
   * Check health of all dependencies
   * 
   * @param requestId - Request ID for logging
   * @returns Promise with health status and individual service checks
   */
  async checkHealth(requestId: string): Promise<{
    status: 'healthy' | 'unhealthy';
    checks: {
      storage: {
        status: 'up' | 'down';
        responseTime?: number;
      };
    };
  }> {
    this.logger.log(`[${requestId}] Performing health check`);

    const startTime = Date.now();
    const storageHealthy = await this.checkStorageService();
    const responseTime = Date.now() - startTime;

    const status = storageHealthy ? 'healthy' : 'unhealthy';
    const storageStatus = storageHealthy ? 'up' : 'down';

    this.logger.log(
      `[${requestId}] Health check completed: ${status} (storage: ${storageStatus}, responseTime: ${responseTime}ms)`,
    );

    return {
      status,
      checks: {
        storage: {
          status: storageStatus,
          responseTime,
        },
      },
    };
  }

  /**
   * Check storage service connectivity
   * 
   * @returns Promise<boolean> - True if storage is accessible, false otherwise
   */
  async checkStorageService(): Promise<boolean> {
    try {
      return await this.storageService.ping();
    } catch (error) {
      this.logger.error(`Storage service check failed: ${error.message}`);
      return false;
    }
  }
}
