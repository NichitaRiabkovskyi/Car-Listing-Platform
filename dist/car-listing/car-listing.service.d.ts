import { CreateCarDto } from './dto/create-car.dto';
import { CarListing } from './entities/car-listing.entity';
import { ValidationService } from './validation.service';
import { StorageService } from './storage.service';
export declare class CarListingService {
    private readonly validationService;
    private readonly storageService;
    private readonly logger;
    constructor(validationService: ValidationService, storageService: StorageService);
    create(createCarDto: CreateCarDto, requestId: string): Promise<CarListing>;
    findAll(page: number | undefined, limit: number | undefined, requestId: string): Promise<CarListing[]>;
}
export declare class ValidationException extends Error {
    readonly errors: any[];
    constructor(errors: any[]);
}
