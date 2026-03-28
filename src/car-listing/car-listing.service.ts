import { Injectable, Logger } from '@nestjs/common';
import { CreateCarDto } from './dto/create-car.dto';
import { CarListing } from './entities/car-listing.entity';
import { ValidationService } from './validation.service';
import { StorageService } from './storage.service';

/**
 * CarListingService
 * Business logic for car listing operations
 * 
 * Validates Requirements:
 * - 1.1: Create car listing
 * - 1.2: Validate all required fields
 * - 1.5: Persist car listing data
 * - 12.2: Fetch car listings with timeout protection
 */
@Injectable()
export class CarListingService {
  private readonly logger = new Logger(CarListingService.name);

  constructor(
    private readonly validationService: ValidationService,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Create a new car listing
   * 
   * @param createCarDto - The car listing data
   * @param requestId - Request ID for tracking
   * @returns Promise<CarListing> - The created car listing
   * @throws Error if validation fails or storage operation fails
   */
  async create(
    createCarDto: CreateCarDto,
    requestId: string,
  ): Promise<CarListing> {
    this.logger.log(`[${requestId}] Creating car listing`);

    // Sanitize input data
    const sanitizedDto = this.validationService.sanitizeInput(createCarDto);

    // Validate car listing data
    const validationResult = this.validationService.validateCarListing(sanitizedDto);
    
    if (!validationResult.isValid) {
      this.logger.warn(`[${requestId}] Validation failed: ${JSON.stringify(validationResult.errors)}`);
      throw new ValidationException(validationResult.errors);
    }

    // Save to storage
    const carListing = await this.storageService.save(
      {
        description: sanitizedDto.description,
        characteristics: sanitizedDto.characteristics,
        price: sanitizedDto.price,
      },
      requestId,
    );

    this.logger.log(`[${requestId}] Car listing created successfully with id: ${carListing.id}`);
    return carListing;
  }

  /**
   * Retrieve all car listings with pagination
   * 
   * @param page - Page number (1-indexed, default: 1)
   * @param limit - Number of items per page (default: 10)
   * @param requestId - Request ID for tracking
   * @returns Promise<CarListing[]> - Array of car listings
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    requestId: string,
  ): Promise<CarListing[]> {
    this.logger.log(`[${requestId}] Retrieving car listings (page: ${page}, limit: ${limit})`);

    // Ensure page and limit are positive integers
    const validPage = Math.max(1, Math.floor(page));
    const validLimit = Math.max(1, Math.min(100, Math.floor(limit))); // Cap at 100

    const listings = await this.storageService.findAll(validPage, validLimit, requestId);

    this.logger.log(`[${requestId}] Retrieved ${listings.length} car listings`);
    return listings;
  }
}

/**
 * Custom exception for validation errors
 */
export class ValidationException extends Error {
  constructor(public readonly errors: any[]) {
    super('Validation failed');
    this.name = 'ValidationException';
  }
}
