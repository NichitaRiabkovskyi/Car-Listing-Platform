import type { Request } from 'express';
import { CarListingService } from './car-listing.service';
import { CreateCarDto } from './dto/create-car.dto';
import { CarListing } from './entities/car-listing.entity';
import { ApiSuccessResponse } from '../common/interfaces/api-response.interface';
export declare class CarListingController {
    private readonly carListingService;
    private readonly logger;
    constructor(carListingService: CarListingService);
    create(createCarDto: CreateCarDto, request: Request): Promise<ApiSuccessResponse<CarListing>>;
    findAll(page?: string, limit?: string, request?: Request): Promise<ApiSuccessResponse<CarListing[]>>;
    private handleError;
}
