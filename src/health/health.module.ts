import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { CarListingModule } from '../car-listing/car-listing.module';

/**
 * HealthModule
 * Provides health check functionality for the application
 * 
 * Validates Requirements:
 * - 11.1: Organize into separate modules
 */
@Module({
  imports: [CarListingModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
