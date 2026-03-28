"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarListingModule = void 0;
const common_1 = require("@nestjs/common");
const car_listing_controller_1 = require("./car-listing.controller");
const car_listing_service_1 = require("./car-listing.service");
const validation_service_1 = require("./validation.service");
const storage_service_1 = require("./storage.service");
let CarListingModule = class CarListingModule {
};
exports.CarListingModule = CarListingModule;
exports.CarListingModule = CarListingModule = __decorate([
    (0, common_1.Module)({
        controllers: [car_listing_controller_1.CarListingController],
        providers: [car_listing_service_1.CarListingService, validation_service_1.ValidationService, storage_service_1.StorageService],
        exports: [car_listing_service_1.CarListingService, validation_service_1.ValidationService, storage_service_1.StorageService],
    })
], CarListingModule);
//# sourceMappingURL=car-listing.module.js.map