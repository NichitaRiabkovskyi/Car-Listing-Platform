export interface CarListing {
    id: string;
    description: string;
    characteristics: {
        brand: string;
        model: string;
        year?: number;
        mileage?: number;
        color?: string;
        fuelType?: string;
        transmission?: string;
        [key: string]: any;
    };
    price: number;
    createdAt: string;
    updatedAt: string;
}
