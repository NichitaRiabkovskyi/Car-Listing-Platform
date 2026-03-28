import { CreateCarDto } from './dto/create-car.dto';
export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}
export interface ValidationError {
    field: string;
    message: string;
    value?: any;
}
export declare class ValidationService {
    validateCarListing(data: CreateCarDto): ValidationResult;
    sanitizeInput(data: any): any;
    validateDescription(description: string): boolean;
    validateCharacteristics(characteristics: any): boolean;
    validatePrice(price: number): boolean;
    private sanitizeString;
}
