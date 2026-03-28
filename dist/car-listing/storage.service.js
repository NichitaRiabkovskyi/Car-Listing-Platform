"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageServiceError = exports.StorageTimeoutError = exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const uuid_1 = require("uuid");
let StorageService = StorageService_1 = class StorageService {
    configService;
    logger = new common_1.Logger(StorageService_1.name);
    timeoutMs;
    storage = new Map();
    constructor(configService) {
        this.configService = configService;
        this.timeoutMs = this.configService.get('storageTimeoutMs', 5000);
        this.logger.log(`StorageService initialized with timeout: ${this.timeoutMs}ms`);
    }
    async save(carListing, requestId) {
        this.logger.log(`[${requestId}] Attempting to save car listing`);
        try {
            return await this.executeWithRetry(async () => {
                const now = new Date().toISOString();
                const listing = {
                    id: (0, uuid_1.v4)(),
                    ...carListing,
                    createdAt: now,
                    updatedAt: now,
                };
                await this.simulateStorageOperation();
                this.storage.set(listing.id, listing);
                this.logger.log(`[${requestId}] Successfully saved car listing with id: ${listing.id}`);
                return listing;
            }, requestId, 'save');
        }
        catch (error) {
            this.logError(error, requestId, 'save');
            throw error;
        }
    }
    async findAll(page, limit, requestId) {
        this.logger.log(`[${requestId}] Attempting to retrieve car listings (page: ${page}, limit: ${limit})`);
        try {
            return await this.executeWithRetry(async () => {
                await this.simulateStorageOperation();
                const allListings = Array.from(this.storage.values());
                const startIndex = (page - 1) * limit;
                const endIndex = startIndex + limit;
                const paginatedListings = allListings.slice(startIndex, endIndex);
                this.logger.log(`[${requestId}] Successfully retrieved ${paginatedListings.length} car listings`);
                return paginatedListings;
            }, requestId, 'findAll');
        }
        catch (error) {
            this.logError(error, requestId, 'findAll');
            throw error;
        }
    }
    async ping() {
        try {
            await this.withTimeout(async () => {
                await new Promise((resolve) => setTimeout(resolve, 10));
                return true;
            }, this.timeoutMs);
            return true;
        }
        catch (error) {
            this.logger.error(`Storage ping failed: ${error.message}`);
            return false;
        }
    }
    async executeWithRetry(operation, requestId, operationName) {
        let lastError;
        try {
            return await this.withTimeout(operation, this.timeoutMs);
        }
        catch (error) {
            lastError = error;
            this.logger.warn(`[${requestId}] ${operationName} failed on first attempt: ${error.message}. Retrying...`);
        }
        try {
            return await this.withTimeout(operation, this.timeoutMs);
        }
        catch (error) {
            lastError = error;
            this.logger.error(`[${requestId}] ${operationName} failed on retry attempt: ${error.message}`);
        }
        throw lastError;
    }
    async withTimeout(operation, timeoutMs) {
        return Promise.race([
            operation(),
            new Promise((_, reject) => setTimeout(() => reject(new StorageTimeoutError('Storage operation timed out')), timeoutMs)),
        ]);
    }
    async simulateStorageOperation() {
        const delay = Math.random() * 40 + 10;
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (Math.random() < 0.05) {
            throw new StorageServiceError('Simulated storage service error');
        }
    }
    logError(error, requestId, operation) {
        const timestamp = new Date().toISOString();
        this.logger.error(`[${requestId}] Storage ${operation} error at ${timestamp}: ${error.message}`, error.stack);
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StorageService);
class StorageTimeoutError extends Error {
    constructor(message) {
        super(message);
        this.name = 'StorageTimeoutError';
    }
}
exports.StorageTimeoutError = StorageTimeoutError;
class StorageServiceError extends Error {
    constructor(message) {
        super(message);
        this.name = 'StorageServiceError';
    }
}
exports.StorageServiceError = StorageServiceError;
//# sourceMappingURL=storage.service.js.map