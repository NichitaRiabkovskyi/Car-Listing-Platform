import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CarListing } from './entities/car-listing.entity';
import { v4 as uuidv4 } from 'uuid';

/**
 * StorageService
 * Simulates communication with an external storage API/database
 * with timeout protection and retry logic
 * 
 * Validates Requirements:
 * - 4.1: Apply timeout based on STORAGE_TIMEOUT_MS
 * - 4.2: Timeout configurable through environment variable
 * - 4.3: Return 504 on timeout
 * - 4.4: Return 502 on storage service error
 * - 4.5: Retry failed operations once
 * - 10.5: Log errors with request ID
 * - 10.7: Log all errors with request ID, timestamp, and error details
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly timeoutMs: number;
  private readonly storage: Map<string, CarListing> = new Map();

  constructor(private readonly configService: ConfigService) {
    this.timeoutMs = this.configService.get<number>('storageTimeoutMs', 5000);
    this.logger.log(`StorageService initialized with timeout: ${this.timeoutMs}ms`);
  }

  /**
   * Save car listing to storage with timeout and retry logic
   * 
   * @param carListing - The car listing data to save (without id and timestamps)
   * @param requestId - Request ID for logging
   * @returns Promise<CarListing> - The saved car listing with id and timestamps
   * @throws StorageTimeoutError - If operation times out after retry
   * @throws StorageServiceError - If storage operation fails after retry
   */
  async save(
    carListing: Omit<CarListing, 'id' | 'createdAt' | 'updatedAt'>,
    requestId: string,
  ): Promise<CarListing> {
    this.logger.log(`[${requestId}] Attempting to save car listing`);

    try {
      return await this.executeWithRetry(
        async () => {
          const now = new Date().toISOString();
          const listing: CarListing = {
            id: uuidv4(),
            ...carListing,
            createdAt: now,
            updatedAt: now,
          };

          // Simulate storage operation
          await this.simulateStorageOperation();

          this.storage.set(listing.id, listing);
          this.logger.log(`[${requestId}] Successfully saved car listing with id: ${listing.id}`);
          return listing;
        },
        requestId,
        'save',
      );
    } catch (error) {
      this.logError(error, requestId, 'save');
      throw error;
    }
  }

  /**
   * Retrieve all car listings with pagination and timeout protection
   * 
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @param requestId - Request ID for logging
   * @returns Promise<CarListing[]> - Array of car listings
   * @throws StorageTimeoutError - If operation times out after retry
   * @throws StorageServiceError - If storage operation fails after retry
   */
  async findAll(
    page: number,
    limit: number,
    requestId: string,
  ): Promise<CarListing[]> {
    this.logger.log(`[${requestId}] Attempting to retrieve car listings (page: ${page}, limit: ${limit})`);

    try {
      return await this.executeWithRetry(
        async () => {
          // Simulate storage operation
          await this.simulateStorageOperation();

          const allListings = Array.from(this.storage.values());
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedListings = allListings.slice(startIndex, endIndex);

          this.logger.log(`[${requestId}] Successfully retrieved ${paginatedListings.length} car listings`);
          return paginatedListings;
        },
        requestId,
        'findAll',
      );
    } catch (error) {
      this.logError(error, requestId, 'findAll');
      throw error;
    }
  }

  /**
   * Check if storage is accessible (health check)
   * 
   * @returns Promise<boolean> - True if storage is accessible, false otherwise
   */
  async ping(): Promise<boolean> {
    try {
      await this.withTimeout(
        async () => {
          // Simulate ping operation
          await new Promise((resolve) => setTimeout(resolve, 10));
          return true;
        },
        this.timeoutMs,
      );
      return true;
    } catch (error) {
      this.logger.error(`Storage ping failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Execute operation with single retry on failure
   * 
   * @param operation - The async operation to execute
   * @param requestId - Request ID for logging
   * @param operationName - Name of the operation for logging
   * @returns Promise<T> - Result of the operation
   * @throws StorageTimeoutError or StorageServiceError
   */
  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    requestId: string,
    operationName: string,
  ): Promise<T> {
    let lastError: Error;

    // First attempt
    try {
      return await this.withTimeout(operation, this.timeoutMs);
    } catch (error) {
      lastError = error;
      this.logger.warn(`[${requestId}] ${operationName} failed on first attempt: ${error.message}. Retrying...`);
    }

    // Retry attempt
    try {
      return await this.withTimeout(operation, this.timeoutMs);
    } catch (error) {
      lastError = error;
      this.logger.error(`[${requestId}] ${operationName} failed on retry attempt: ${error.message}`);
    }

    // Both attempts failed, throw appropriate error
    throw lastError;
  }

  /**
   * Execute operation with timeout protection
   * 
   * @param operation - The async operation to execute
   * @param timeoutMs - Timeout in milliseconds
   * @returns Promise<T> - Result of the operation
   * @throws StorageTimeoutError - If operation times out
   */
  private async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new StorageTimeoutError('Storage operation timed out')),
          timeoutMs,
        ),
      ),
    ]);
  }

  /**
   * Simulate storage operation (for demonstration purposes)
   * In a real implementation, this would be replaced with actual database/API calls
   */
  private async simulateStorageOperation(): Promise<void> {
    // Simulate network delay (10-50ms)
    const delay = Math.random() * 40 + 10;
    await new Promise((resolve) => setTimeout(resolve, delay));

    // Simulate occasional failures (5% chance)
    if (Math.random() < 0.05) {
      throw new StorageServiceError('Simulated storage service error');
    }
  }

  /**
   * Log error with request ID and timestamp
   * 
   * @param error - The error to log
   * @param requestId - Request ID
   * @param operation - Operation name
   */
  private logError(error: Error, requestId: string, operation: string): void {
    const timestamp = new Date().toISOString();
    this.logger.error(
      `[${requestId}] Storage ${operation} error at ${timestamp}: ${error.message}`,
      error.stack,
    );
  }
}

/**
 * Custom error for storage timeout
 */
export class StorageTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageTimeoutError';
  }
}

/**
 * Custom error for storage service failures
 */
export class StorageServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageServiceError';
  }
}
