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
var CarListingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationException = exports.CarListingService = void 0;
const common_1 = require("@nestjs/common");
const validation_service_1 = require("./validation.service");
const storage_service_1 = require("./storage.service");
let CarListingService = CarListingService_1 = class CarListingService {
    validationService;
    storageService;
    logger = new common_1.Logger(CarListingService_1.name);
    constructor(validationService, storageService) {
        this.validationService = validationService;
        this.storageService = storageService;
    }
    async create(createCarDto, requestId) {
        this.logger.log(`[${requestId}] Creating car listing`);
        const sanitizedDto = this.validationService.sanitizeInput(createCarDto);
        const validationResult = this.validationService.validateCarListing(sanitizedDto);
        if (!validationResult.isValid) {
            this.logger.warn(`[${requestId}] Validation failed: ${JSON.stringify(validationResult.errors)}`);
            throw new ValidationException(validationResult.errors);
        }
        const carListing = await this.storageService.save({
            description: sanitizedDto.description,
            characteristics: sanitizedDto.characteristics,
            price: sanitizedDto.price,
        }, requestId);
        this.logger.log(`[${requestId}] Car listing created successfully with id: ${carListing.id}`);
        return carListing;
    }
    async findAll(page = 1, limit = 10, requestId) {
        this.logger.log(`[${requestId}] Retrieving car listings (page: ${page}, limit: ${limit})`);
        const validPage = Math.max(1, Math.floor(page));
        const validLimit = Math.max(1, Math.min(100, Math.floor(limit)));
        const listings = await this.storageService.findAll(validPage, validLimit, requestId);
        this.logger.log(`[${requestId}] Retrieved ${listings.length} car listings`);
        return listings;
    }
};
exports.CarListingService = CarListingService;
exports.CarListingService = CarListingService = CarListingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [validation_service_1.ValidationService,
        storage_service_1.StorageService])
], CarListingService);
class ValidationException extends Error {
    errors;
    constructor(errors) {
        super('Validation failed');
        this.errors = errors;
        this.name = 'ValidationException';
    }
}
exports.ValidationException = ValidationException;
//# sourceMappingURL=car-listing.service.js.map