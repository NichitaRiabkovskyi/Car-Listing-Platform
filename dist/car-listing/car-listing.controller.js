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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CarListingController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarListingController = void 0;
const common_1 = require("@nestjs/common");
const car_listing_service_1 = require("./car-listing.service");
const create_car_dto_1 = require("./dto/create-car.dto");
const storage_service_1 = require("./storage.service");
let CarListingController = CarListingController_1 = class CarListingController {
    carListingService;
    logger = new common_1.Logger(CarListingController_1.name);
    constructor(carListingService) {
        this.carListingService = carListingService;
    }
    async create(createCarDto, request) {
        const requestId = request.requestId || 'unknown';
        this.logger.log(`[${requestId}] POST /api/cars - Creating car listing`);
        try {
            const carListing = await this.carListingService.create(createCarDto, requestId);
            return {
                success: true,
                data: carListing,
                requestId,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            this.handleError(error, requestId);
        }
    }
    async findAll(page, limit, request) {
        const requestId = request.requestId || 'unknown';
        this.logger.log(`[${requestId}] GET /api/cars - Retrieving car listings`);
        try {
            const pageNum = page ? parseInt(page, 10) : 1;
            const limitNum = limit ? parseInt(limit, 10) : 10;
            if (isNaN(pageNum) || pageNum < 1) {
                throw new common_1.BadRequestException('Page must be a positive integer');
            }
            if (isNaN(limitNum) || limitNum < 1) {
                throw new common_1.BadRequestException('Limit must be a positive integer');
            }
            const listings = await this.carListingService.findAll(pageNum, limitNum, requestId);
            return {
                success: true,
                data: listings,
                requestId,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            this.handleError(error, requestId);
        }
    }
    handleError(error, requestId) {
        this.logger.error(`[${requestId}] Error: ${error.message}`, error.stack);
        if (error instanceof car_listing_service_1.ValidationException) {
            throw new common_1.BadRequestException({
                success: false,
                error: 'ValidationError',
                message: 'Validation failed',
                details: error.errors,
                requestId,
                timestamp: new Date().toISOString(),
            });
        }
        if (error instanceof storage_service_1.StorageTimeoutError) {
            throw new common_1.GatewayTimeoutException({
                success: false,
                error: 'TimeoutError',
                message: 'Storage service timeout',
                requestId,
                timestamp: new Date().toISOString(),
            });
        }
        if (error instanceof storage_service_1.StorageServiceError) {
            throw new common_1.BadGatewayException({
                success: false,
                error: 'StorageServiceError',
                message: 'Storage service error',
                requestId,
                timestamp: new Date().toISOString(),
            });
        }
        if (error instanceof common_1.BadRequestException) {
            throw error;
        }
        throw error;
    }
};
exports.CarListingController = CarListingController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_car_dto_1.CreateCarDto, Object]),
    __metadata("design:returntype", Promise)
], CarListingController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], CarListingController.prototype, "findAll", null);
exports.CarListingController = CarListingController = CarListingController_1 = __decorate([
    (0, common_1.Controller)('cars'),
    __metadata("design:paramtypes", [car_listing_service_1.CarListingService])
], CarListingController);
//# sourceMappingURL=car-listing.controller.js.map