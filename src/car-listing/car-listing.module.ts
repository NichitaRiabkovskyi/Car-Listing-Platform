import { Module } from '@nestjs/common';
import { CarListingController } from './car-listing.controller';
import { CarListingService } from './car-listing.service';
import { ValidationService } from './validation.service';
import { StorageService } from './storage.service';

/**
 * CarListingModule
 * Feature module for car listing functionality
 * 
 * Validates Requirements:
 * - 11.1: Modular organization
 * - 11.2: Controllers for HTTP requests
 * - 11.3: Services for business logic
 * - 11.4: Validation logic in dedicated service
 * - 11.5: Storage communication in dedicated service
 */
@Module({
  controllers: [CarListingController],
  providers: [CarListingService, ValidationService, StorageService],
  exports: [CarListingService, ValidationService, StorageService],
})
export class CarListingModule {}
