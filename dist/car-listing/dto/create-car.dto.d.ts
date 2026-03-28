declare class CharacteristicsDto {
    brand: string;
    model: string;
    year?: number;
    mileage?: number;
    color?: string;
    fuelType?: string;
    transmission?: string;
    [key: string]: any;
}
export declare class CreateCarDto {
    description: string;
    characteristics: CharacteristicsDto;
    price: number;
}
export {};
