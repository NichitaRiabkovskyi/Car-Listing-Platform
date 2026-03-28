import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateCarDto } from './create-car.dto';

describe('CreateCarDto', () => {
  describe('Valid data', () => {
    it('should pass validation with all required fields', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car in excellent condition',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with optional characteristics fields', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'Well maintained vehicle',
        characteristics: {
          brand: 'Honda',
          model: 'Civic',
          year: 2020,
          mileage: 50000,
          color: 'Blue',
          fuelType: 'petrol',
          transmission: 'automatic',
        },
        price: 18000,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with description at max length', async () => {
      const longDescription = 'A'.repeat(5000);
      const dto = plainToInstance(CreateCarDto, {
        description: longDescription,
        characteristics: {
          brand: 'Ford',
          model: 'Focus',
        },
        price: 15000,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Invalid description', () => {
    it('should fail validation when description is empty', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: '',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('description');
    });

    it('should fail validation when description exceeds 5000 characters', async () => {
      const tooLongDescription = 'A'.repeat(5001);
      const dto = plainToInstance(CreateCarDto, {
        description: tooLongDescription,
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('description');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });

    it('should fail validation when description is missing', async () => {
      const dto = plainToInstance(CreateCarDto, {
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const descriptionError = errors.find((e) => e.property === 'description');
      expect(descriptionError).toBeDefined();
    });
  });

  describe('Invalid characteristics', () => {
    it('should fail validation when brand is missing', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        characteristics: {
          model: 'Camry',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation when model is missing', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
        },
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation when characteristics is missing', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        price: 25000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const characteristicsError = errors.find(
        (e) => e.property === 'characteristics',
      );
      expect(characteristicsError).toBeDefined();
    });
  });

  describe('Invalid price', () => {
    it('should fail validation when price is zero', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('price');
      expect(errors[0].constraints).toHaveProperty('isPositive');
    });

    it('should fail validation when price is negative', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: -1000,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('price');
      expect(errors[0].constraints).toHaveProperty('isPositive');
    });

    it('should fail validation when price is missing', async () => {
      const dto = plainToInstance(CreateCarDto, {
        description: 'A great car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const priceError = errors.find((e) => e.property === 'price');
      expect(priceError).toBeDefined();
    });
  });
});
