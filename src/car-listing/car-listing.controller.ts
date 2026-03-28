import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
  GatewayTimeoutException,
  BadGatewayException,
  Req,
  Logger,
} from '@nestjs/common';
import type { Request } from 'express';
import { CarListingService, ValidationException } from './car-listing.service';
import { CreateCarDto } from './dto/create-car.dto';
import { CarListing } from './entities/car-listing.entity';
import {
  ApiSuccessResponse,
  ApiErrorResponse,
} from '../common/interfaces/api-response.interface';
import {
  StorageTimeoutError,
  StorageServiceError,
} from './storage.service';

/**
 * CarListingController
 * Handles HTTP requests for car listing operations
 * 
 * Validates Requirements:
 * - 1.1: POST /api/cars endpoint
 * - 1.3: Return 400 for validation errors
 * - 1.4: Return 400 for missing required fields
 * - 1.6: Return 201 with created listing
 * - 1.7: Include request ID in response
 * - 3.5: Return 400 with specific validation errors
 * - 6.1: Return all responses in JSON format
 * - 6.4: Include HTTP status code
 * - 6.5: Include timestamp in ISO 8601 format
 * - 10.1: Return 400 for validation errors with field details
 * - 12.1: GET /api/cars endpoint
 * - 12.3: Return 200 with array of car listings
 * - 12.4: Support pagination through query parameters
 * - 12.5: Include request ID in response
 * - 12.6: Return 200 with empty array if no listings exist
 */
@Controller('cars')
export class CarListingController {
  private readonly logger = new Logger(CarListingController.name);

  constructor(private readonly carListingService: CarListingService) {}

  /**
   * Create a new car listing
   * POST /api/cars
   * 
   * @param createCarDto - Car listing data from request body
   * @param request - Express request object (contains requestId)
   * @returns ApiSuccessResponse<CarListing> - Created car listing
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createCarDto: CreateCarDto,
    @Req() request: Request,
  ): Promise<ApiSuccessResponse<CarListing>> {
    const requestId = (request as any).requestId || 'unknown';
    this.logger.log(`[${requestId}] POST /api/cars - Creating car listing`);

    try {
      const carListing = await this.carListingService.create(
        createCarDto,
        requestId,
      );

      return {
        success: true,
        data: carListing,
        requestId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.handleError(error, requestId);
    }
  }

  /**
   * Retrieve all car listings with pagination
   * GET /api/cars
   * 
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @param request - Express request object (contains requestId)
   * @returns ApiSuccessResponse<CarListing[]> - Array of car listings
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Req() request?: Request,
  ): Promise<ApiSuccessResponse<CarListing[]>> {
    const requestId = (request as any).requestId || 'unknown';
    this.logger.log(`[${requestId}] GET /api/cars - Retrieving car listings`);

    try {
      // Parse and validate pagination parameters
      const pageNum = page ? parseInt(page, 10) : 1;
      const limitNum = limit ? parseInt(limit, 10) : 10;

      // Validate pagination parameters
      if (isNaN(pageNum) || pageNum < 1) {
        throw new BadRequestException('Page must be a positive integer');
      }

      if (isNaN(limitNum) || limitNum < 1) {
        throw new BadRequestException('Limit must be a positive integer');
      }

      const listings = await this.carListingService.findAll(
        pageNum,
        limitNum,
        requestId,
      );

      return {
        success: true,
        data: listings,
        requestId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.handleError(error, requestId);
    }
  }

  /**
   * Handle errors and throw appropriate HTTP exceptions
   * 
   * @param error - The error to handle
   * @param requestId - Request ID for logging
   * @throws BadRequestException for validation errors
   * @throws GatewayTimeoutException for timeout errors
   * @throws BadGatewayException for storage service errors
   */
  private handleError(error: any, requestId: string): never {
    this.logger.error(`[${requestId}] Error: ${error.message}`, error.stack);

    // Handle validation errors
    if (error instanceof ValidationException) {
      throw new BadRequestException({
        success: false,
        error: 'ValidationError',
        message: 'Validation failed',
        details: error.errors,
        requestId,
        timestamp: new Date().toISOString(),
      });
    }

    // Handle storage timeout errors
    if (error instanceof StorageTimeoutError) {
      throw new GatewayTimeoutException({
        success: false,
        error: 'TimeoutError',
        message: 'Storage service timeout',
        requestId,
        timestamp: new Date().toISOString(),
      });
    }

    // Handle storage service errors
    if (error instanceof StorageServiceError) {
      throw new BadGatewayException({
        success: false,
        error: 'StorageServiceError',
        message: 'Storage service error',
        requestId,
        timestamp: new Date().toISOString(),
      });
    }

    // Handle NestJS BadRequestException (from query param validation)
    if (error instanceof BadRequestException) {
      throw error;
    }

    // Re-throw other errors
    throw error;
  }
}
