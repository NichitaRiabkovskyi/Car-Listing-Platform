import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AppService } from './app.service';
import { LoggerService } from './common/logger/logger.service';
import { getRequestId } from './common/utils';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly logger: LoggerService,
  ) {}

  @Get()
  getHello(@Req() request: Request): string {
    // Example: Using logger with request tracking
    const requestId = getRequestId(request) || 'unknown';
    const contextLogger = this.logger.withRequestId(requestId);
    
    contextLogger.log('Processing hello request', 'AppController');
    
    const result = this.appService.getHello();
    
    contextLogger.log('Hello request completed', 'AppController');
    
    return result;
  }
}
