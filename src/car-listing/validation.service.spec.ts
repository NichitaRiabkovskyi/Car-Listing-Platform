import { Test, TestingModule } from '@nestjs/testing';
import { ValidationService } from './validation.service';
import { CreateCarDto } from './dto/create-car.dto';

describe('ValidationService', () => {
  let service: ValidationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ValidationService],
    }).compile();

    service = module.get<ValidationService>(ValidationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateCarListing', () => {
    it('should return valid result for correct car listing data', () => {
      const validData: CreateCarDto = {
        description: 'A great car in excellent condition',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const result = service.validateCarListing(validData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return invalid result for empty description', () => {
      const invalidData: CreateCarDto = {
        description: '',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('description');
    });

    it('should return invalid result for description exceeding 5000 characters', () => {
      const invalidData: CreateCarDto = {
        description: 'a'.repeat(5001),
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('description');
    });

    it('should return invalid result for missing brand in characteristics', () => {
      const invalidData: CreateCarDto = {
        description: 'A great car',
        characteristics: {
          brand: '',
          model: 'Camry',
        },
        price: 25000,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('characteristics');
    });

    it('should return invalid result for missing model in characteristics', () => {
      const invalidData: CreateCarDto = {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: '',
        },
        price: 25000,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('characteristics');
    });

    it('should return invalid result for negative price', () => {
      const invalidData: CreateCarDto = {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: -100,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('price');
    });

    it('should return invalid result for zero price', () => {
      const invalidData: CreateCarDto = {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 0,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('price');
    });

    it('should return multiple errors for multiple invalid fields', () => {
      const invalidData: CreateCarDto = {
        description: '',
        characteristics: {
          brand: '',
          model: '',
        },
        price: -100,
      };

      const result = service.validateCarListing(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(3);
    });
  });

  describe('sanitizeInput', () => {
    it('should sanitize HTML special characters in strings', () => {
      const input = '<script>alert("XSS")</script>';
      const result = service.sanitizeInput(input);

      expect(result).toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
    });

    it('should remove null bytes from strings', () => {
      const input = 'test\0string';
      const result = service.sanitizeInput(input);

      expect(result).toBe('teststring');
      expect(result).not.toContain('\0');
    });

    it('should remove SQL injection patterns', () => {
      const input = "'; DROP TABLE users; --";
      const result = service.sanitizeInput(input);

      expect(result).not.toContain('DROP');
      expect(result).not.toContain('--');
    });

    it('should sanitize nested objects', () => {
      const input = {
        description: '<script>alert("XSS")</script>',
        characteristics: {
          brand: 'Toyota<script>',
          model: 'Camry',
        },
      };

      const result = service.sanitizeInput(input);

      expect(result.description).not.toContain('<script>');
      expect(result.characteristics.brand).not.toContain('<script>');
    });

    it('should sanitize arrays', () => {
      const input = ['<script>', 'normal text', 'DROP TABLE'];
      const result = service.sanitizeInput(input);

      expect(result[0]).not.toContain('<script>');
      expect(result[1]).toBe('normal text');
      expect(result[2]).not.toContain('DROP');
    });

    it('should handle null and undefined', () => {
      expect(service.sanitizeInput(null)).toBeNull();
      expect(service.sanitizeInput(undefined)).toBeUndefined();
    });

    it('should preserve numbers', () => {
      expect(service.sanitizeInput(123)).toBe(123);
      expect(service.sanitizeInput(45.67)).toBe(45.67);
    });

    it('should preserve booleans', () => {
      expect(service.sanitizeInput(true)).toBe(true);
      expect(service.sanitizeInput(false)).toBe(false);
    });

    it('should sanitize object keys', () => {
      const input = {
        '<script>key</script>': 'value',
      };

      const result = service.sanitizeInput(input);
      const keys = Object.keys(result);

      expect(keys[0]).not.toContain('<script>');
    });
  });

  describe('validateDescription', () => {
    it('should return true for valid description', () => {
      expect(service.validateDescription('A great car')).toBe(true);
    });

    it('should return false for empty string', () => {
      expect(service.validateDescription('')).toBe(false);
    });

    it('should return false for whitespace-only string', () => {
      expect(service.validateDescription('   ')).toBe(false);
    });

    it('should return false for non-string input', () => {
      expect(service.validateDescription(123 as any)).toBe(false);
      expect(service.validateDescription(null as any)).toBe(false);
      expect(service.validateDescription(undefined as any)).toBe(false);
    });

    it('should return false for description exceeding 5000 characters', () => {
      const longDescription = 'a'.repeat(5001);
      expect(service.validateDescription(longDescription)).toBe(false);
    });

    it('should return true for description with exactly 5000 characters', () => {
      const maxDescription = 'a'.repeat(5000);
      expect(service.validateDescription(maxDescription)).toBe(true);
    });
  });

  describe('validateCharacteristics', () => {
    it('should return true for valid characteristics with brand and model', () => {
      const characteristics = {
        brand: 'Toyota',
        model: 'Camry',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(true);
    });

    it('should return true for characteristics with additional fields', () => {
      const characteristics = {
        brand: 'Toyota',
        model: 'Camry',
        year: 2020,
        color: 'blue',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(true);
    });

    it('should return false for missing brand', () => {
      const characteristics = {
        model: 'Camry',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(false);
    });

    it('should return false for empty brand', () => {
      const characteristics = {
        brand: '',
        model: 'Camry',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(false);
    });

    it('should return false for whitespace-only brand', () => {
      const characteristics = {
        brand: '   ',
        model: 'Camry',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(false);
    });

    it('should return false for missing model', () => {
      const characteristics = {
        brand: 'Toyota',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(false);
    });

    it('should return false for empty model', () => {
      const characteristics = {
        brand: 'Toyota',
        model: '',
      };

      expect(service.validateCharacteristics(characteristics)).toBe(false);
    });

    it('should return false for null characteristics', () => {
      expect(service.validateCharacteristics(null)).toBe(false);
    });

    it('should return false for non-object characteristics', () => {
      expect(service.validateCharacteristics('string' as any)).toBe(false);
      expect(service.validateCharacteristics(123 as any)).toBe(false);
    });
  });

  describe('validatePrice', () => {
    it('should return true for positive price', () => {
      expect(service.validatePrice(100)).toBe(true);
      expect(service.validatePrice(0.01)).toBe(true);
      expect(service.validatePrice(999999.99)).toBe(true);
    });

    it('should return false for zero price', () => {
      expect(service.validatePrice(0)).toBe(false);
    });

    it('should return false for negative price', () => {
      expect(service.validatePrice(-100)).toBe(false);
      expect(service.validatePrice(-0.01)).toBe(false);
    });

    it('should return false for NaN', () => {
      expect(service.validatePrice(NaN)).toBe(false);
    });

    it('should return false for Infinity', () => {
      expect(service.validatePrice(Infinity)).toBe(false);
      expect(service.validatePrice(-Infinity)).toBe(false);
    });

    it('should return false for non-number input', () => {
      expect(service.validatePrice('100' as any)).toBe(false);
      expect(service.validatePrice(null as any)).toBe(false);
      expect(service.validatePrice(undefined as any)).toBe(false);
    });
  });
});
