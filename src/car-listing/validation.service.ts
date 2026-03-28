import { Injectable } from '@nestjs/common';
import { CreateCarDto } from './dto/create-car.dto';

/**
 * ValidationResult interface
 * Represents the result of a validation operation
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * ValidationError interface
 * Represents a single validation error
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * ValidationService
 * 
 * Provides additional validation and sanitization beyond DTO validators.
 * 
 * Validates Requirements:
 * - 3.1: Request payload structure validation
 * - 3.6: Input sanitization to prevent injection attacks
 */
@Injectable()
export class ValidationService {
  /**
   * Validate car listing data
   * 
   * Validates Requirement 3.1: Request payload structure validation
   * 
   * @param data - The car listing data to validate
   * @returns ValidationResult with validation status and errors
   */
  validateCarListing(data: CreateCarDto): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate description
    if (!this.validateDescription(data.description)) {
      errors.push({
        field: 'description',
        message: 'Description must be a non-empty string with maximum 5000 characters',
        value: data.description,
      });
    }

    // Validate characteristics
    if (!this.validateCharacteristics(data.characteristics)) {
      errors.push({
        field: 'characteristics',
        message: 'Characteristics must contain at least brand and model fields',
        value: data.characteristics,
      });
    }

    // Validate price
    if (!this.validatePrice(data.price)) {
      errors.push({
        field: 'price',
        message: 'Price must be a positive number',
        value: data.price,
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitize input to prevent injection attacks
   * 
   * Validates Requirement 3.6: Input sanitization to prevent injection attacks
   * 
   * @param data - The data to sanitize
   * @returns Sanitized data
   */
  sanitizeInput(data: any): any {
    if (data === null || data === undefined) {
      return data;
    }

    // Handle strings - remove potentially dangerous characters
    if (typeof data === 'string') {
      return this.sanitizeString(data);
    }

    // Handle arrays - recursively sanitize each element
    if (Array.isArray(data)) {
      return data.map((item) => this.sanitizeInput(item));
    }

    // Handle objects - recursively sanitize each property
    if (typeof data === 'object') {
      const sanitized: any = {};
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          // Sanitize the key itself
          const sanitizedKey = this.sanitizeString(key);
          sanitized[sanitizedKey] = this.sanitizeInput(data[key]);
        }
      }
      return sanitized;
    }

    // Return primitive values as-is (numbers, booleans)
    return data;
  }

  /**
   * Validate description field
   * 
   * Validates Requirement 3.2: Description validation
   * 
   * @param description - The description to validate
   * @returns true if valid, false otherwise
   */
  validateDescription(description: string): boolean {
    if (typeof description !== 'string') {
      return false;
    }

    if (description.trim().length === 0) {
      return false;
    }

    if (description.length > 5000) {
      return false;
    }

    return true;
  }

  /**
   * Validate characteristics object
   * 
   * Validates Requirement 3.3: Characteristics validation
   * 
   * @param characteristics - The characteristics object to validate
   * @returns true if valid, false otherwise
   */
  validateCharacteristics(characteristics: any): boolean {
    if (typeof characteristics !== 'object' || characteristics === null) {
      return false;
    }

    // Must contain brand field
    if (!characteristics.brand || typeof characteristics.brand !== 'string' || characteristics.brand.trim().length === 0) {
      return false;
    }

    // Must contain model field
    if (!characteristics.model || typeof characteristics.model !== 'string' || characteristics.model.trim().length === 0) {
      return false;
    }

    return true;
  }

  /**
   * Validate price field
   * 
   * Validates Requirement 3.4: Price validation
   * 
   * @param price - The price to validate
   * @returns true if valid, false otherwise
   */
  validatePrice(price: number): boolean {
    if (typeof price !== 'number') {
      return false;
    }

    if (isNaN(price)) {
      return false;
    }

    if (!isFinite(price)) {
      return false;
    }

    if (price <= 0) {
      return false;
    }

    return true;
  }

  /**
   * Sanitize a string to prevent injection attacks
   * 
   * @param str - The string to sanitize
   * @returns Sanitized string
   */
  private sanitizeString(str: string): string {
    // Remove null bytes
    let sanitized = str.replace(/\0/g, '');

    // Remove potential SQL injection patterns BEFORE HTML escaping
    // Note: This is defense in depth - parameterized queries are the primary defense
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
      /(--)/g,
      /(\/\*|\*\/)/g,
    ];

    for (const pattern of sqlPatterns) {
      sanitized = sanitized.replace(pattern, '');
    }

    // Escape HTML special characters to prevent XSS (after SQL pattern removal)
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');

    return sanitized;
  }
}
