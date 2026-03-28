import { ConfigService } from '@nestjs/config';
import { CarListing } from './entities/car-listing.entity';
export declare class StorageService {
    private readonly configService;
    private readonly logger;
    private readonly timeoutMs;
    private readonly storage;
    constructor(configService: ConfigService);
    save(carListing: Omit<CarListing, 'id' | 'createdAt' | 'updatedAt'>, requestId: string): Promise<CarListing>;
    findAll(page: number, limit: number, requestId: string): Promise<CarListing[]>;
    ping(): Promise<boolean>;
    private executeWithRetry;
    private withTimeout;
    private simulateStorageOperation;
    private logError;
}
export declare class StorageTimeoutError extends Error {
    constructor(message: string);
}
export declare class StorageServiceError extends Error {
    constructor(message: string);
}
