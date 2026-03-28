import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsNumber,
  IsPositive,
  ValidateNested,
  IsObject,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Characteristics DTO for car listing
 * 
 * Validates Requirements:
 * - 3.3: Characteristics must contain at least brand and model
 */
class CharacteristicsDto {
  /**
   * Car brand (required)
   */
  @IsString()
  @IsNotEmpty()
  brand: string;

  /**
   * Car model (required)
   */
  @IsString()
  @IsNotEmpty()
  model: string;

  /**
   * Manufacturing year (optional)
   */
  @IsOptional()
  @IsNumber()
  year?: number;

  /**
   * Mileage in kilometers (optional)
   */
  @IsOptional()
  @IsNumber()
  mileage?: number;

  /**
   * Car color (optional)
   */
  @IsOptional()
  @IsString()
  color?: string;

  /**
   * Fuel type (optional)
   */
  @IsOptional()
  @IsString()
  fuelType?: string;

  /**
   * Transmission type (optional)
   */
  @IsOptional()
  @IsString()
  transmission?: string;

  /**
   * Additional characteristics
   */
  [key: string]: any;
}

/**
 * CreateCarDto
 * Data Transfer Object for creating a new car listing
 * 
 * Validates Requirements:
 * - 1.2: Validation of all required fields
 * - 3.2: Description validation (non-empty, max 5000 chars)
 * - 3.3: Characteristics validation (required brand and model)
 * - 3.4: Price validation (positive number)
 */
export class CreateCarDto {
  /**
   * Car description (non-empty, max 5000 characters)
   */
  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(5000, {
    message: 'Description must not exceed 5000 characters',
  })
  description: string;

  /**
   * Car characteristics (must contain brand and model)
   */
  @IsObject()
  @ValidateNested()
  @Type(() => CharacteristicsDto)
  characteristics: CharacteristicsDto;

  /**
   * Car price (must be a positive number)
   */
  @IsNumber()
  @IsPositive({ message: 'Price must be a positive number' })
  price: number;
}
