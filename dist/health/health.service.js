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
var HealthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthService = void 0;
const common_1 = require("@nestjs/common");
const storage_service_1 = require("../car-listing/storage.service");
let HealthService = HealthService_1 = class HealthService {
    storageService;
    logger = new common_1.Logger(HealthService_1.name);
    constructor(storageService) {
        this.storageService = storageService;
    }
    async checkHealth(requestId) {
        this.logger.log(`[${requestId}] Performing health check`);
        const startTime = Date.now();
        const storageHealthy = await this.checkStorageService();
        const responseTime = Date.now() - startTime;
        const status = storageHealthy ? 'healthy' : 'unhealthy';
        const storageStatus = storageHealthy ? 'up' : 'down';
        this.logger.log(`[${requestId}] Health check completed: ${status} (storage: ${storageStatus}, responseTime: ${responseTime}ms)`);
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
    async checkStorageService() {
        try {
            return await this.storageService.ping();
        }
        catch (error) {
            this.logger.error(`Storage service check failed: ${error.message}`);
            return false;
        }
    }
};
exports.HealthService = HealthService;
exports.HealthService = HealthService = HealthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService])
], HealthService);
//# sourceMappingURL=health.service.js.map