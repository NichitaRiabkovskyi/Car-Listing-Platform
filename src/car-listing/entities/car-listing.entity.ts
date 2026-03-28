/**
 * CarListing Entity
 * Represents a car listing in the system
 * 
 * Validates Requirements:
 * - 1.1: Car listing data structure
 * - 12.1: Car listing retrieval data structure
 */
export interface CarListing {
  /**
   * Unique identifier for the car listing (UUID)
   */
  id: string;

  /**
   * Description of the car (max 5000 characters)
   */
  description: string;

  /**
   * Technical characteristics of the car
   */
  characteristics: {
    /**
     * Car brand (required)
     */
    brand: string;

    /**
     * Car model (required)
     */
    model: string;

    /**
     * Manufacturing year (optional)
     */
    year?: number;

    /**
     * Mileage in kilometers (optional)
     */
    mileage?: number;

    /**
     * Car color (optional)
     */
    color?: string;

    /**
     * Fuel type: petrol, diesel, electric, hybrid (optional)
     */
    fuelType?: string;

    /**
     * Transmission type: manual, automatic (optional)
     */
    transmission?: string;

    /**
     * Additional characteristics
     */
    [key: string]: any;
  };

  /**
   * Price in currency units
   */
  price: number;

  /**
   * Creation timestamp (ISO 8601 format)
   */
  createdAt: string;

  /**
   * Last update timestamp (ISO 8601 format)
   */
  updatedAt: string;
}
