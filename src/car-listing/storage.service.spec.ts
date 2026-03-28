import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { StorageService, StorageTimeoutError, StorageServiceError } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              if (key === 'storageTimeoutMs') return 1000;
              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('save', () => {
    it('should save a car listing successfully', async () => {
      const carData = {
        description: 'Test car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const result = await service.save(carData, 'test-request-id');

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.description).toBe(carData.description);
      expect(result.characteristics).toEqual(carData.characteristics);
      expect(result.price).toBe(carData.price);
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
    });

    it('should generate unique IDs for different listings', async () => {
      const carData = {
        description: 'Test car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const result1 = await service.save(carData, 'test-request-id-1');
      const result2 = await service.save(carData, 'test-request-id-2');

      expect(result1.id).not.toBe(result2.id);
    });
  });

  describe('findAll', () => {
    it('should return empty array when no listings exist', async () => {
      const result = await service.findAll(1, 10, 'test-request-id');

      expect(result).toEqual([]);
    });

    it('should return paginated listings', async () => {
      // Create multiple listings
      const carData = {
        description: 'Test car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      await service.save(carData, 'test-request-id-1');
      await service.save(carData, 'test-request-id-2');
      await service.save(carData, 'test-request-id-3');

      const result = await service.findAll(1, 2, 'test-request-id');

      expect(result).toHaveLength(2);
    });

    it('should handle pagination correctly', async () => {
      // Create multiple listings
      const carData = {
        description: 'Test car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      await service.save(carData, 'test-request-id-1');
      await service.save(carData, 'test-request-id-2');
      await service.save(carData, 'test-request-id-3');

      const page1 = await service.findAll(1, 2, 'test-request-id');
      const page2 = await service.findAll(2, 2, 'test-request-id');

      expect(page1).toHaveLength(2);
      expect(page2).toHaveLength(1);
    });
  });

  describe('ping', () => {
    it('should return true when storage is accessible', async () => {
      const result = await service.ping();

      expect(result).toBe(true);
    });
  });

  describe('timeout handling', () => {
    it('should use configured timeout value', () => {
      expect(configService.get).toHaveBeenCalledWith('storageTimeoutMs', 5000);
    });
  });
});
