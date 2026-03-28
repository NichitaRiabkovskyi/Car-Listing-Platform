import { StorageService } from '../car-listing/storage.service';
export declare class HealthService {
    private readonly storageService;
    private readonly logger;
    constructor(storageService: StorageService);
    checkHealth(requestId: string): Promise<{
        status: 'healthy' | 'unhealthy';
        checks: {
            storage: {
                status: 'up' | 'down';
                responseTime?: number;
            };
        };
    }>;
    checkStorageService(): Promise<boolean>;
}
