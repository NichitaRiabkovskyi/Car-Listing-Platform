import { Test, TestingModule } from '@nestjs/testing';
import { CarListingService, ValidationException } from './car-listing.service';
import { ValidationService } from './validation.service';
import { StorageService } from './storage.service';
import { CreateCarDto } from './dto/create-car.dto';

describe('CarListingService', () => {
  let service: CarListingService;
  let validationService: ValidationService;
  let storageService: StorageService;

  const mockValidationService = {
    sanitizeInput: jest.fn((data) => data),
    validateCarListing: jest.fn(),
  };

  const mockStorageService = {
    save: jest.fn(),
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CarListingService,
        {
          provide: ValidationService,
          useValue: mockValidationService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
      ],
    }).compile();

    service = module.get<CarListingService>(CarListingService);
    validationService = module.get<ValidationService>(ValidationService);
    storageService = module.get<StorageService>(StorageService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a car listing successfully', async () => {
      const createCarDto: CreateCarDto = {
        description: 'Beautiful sedan',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const mockCarListing = {
        id: 'test-id',
        ...createCarDto,
        createdAt: '2026-03-06T20:00:00.000Z',
        updatedAt: '2026-03-06T20:00:00.000Z',
      };

      mockValidationService.validateCarListing.mockReturnValue({
        isValid: true,
        errors: [],
      });

      mockStorageService.save.mockResolvedValue(mockCarListing);

      const result = await service.create(createCarDto, 'test-request-id');

      expect(result).toEqual(mockCarListing);
      expect(validationService.sanitizeInput).toHaveBeenCalledWith(createCarDto);
      expect(validationService.validateCarListing).toHaveBeenCalledWith(createCarDto);
      expect(storageService.save).toHaveBeenCalledWith(
        {
          description: createCarDto.description,
          characteristics: createCarDto.characteristics,
          price: createCarDto.price,
        },
        'test-request-id',
      );
    });

    it('should throw ValidationException when validation fails', async () => {
      const createCarDto: CreateCarDto = {
        description: '',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: -100,
      };

      const validationErrors = [
        {
          field: 'description',
          message: 'Description must be a non-empty string with maximum 5000 characters',
          value: '',
        },
        {
          field: 'price',
          message: 'Price must be a positive number',
          value: -100,
        },
      ];

      mockValidationService.validateCarListing.mockReturnValue({
        isValid: false,
        errors: validationErrors,
      });

      await expect(
        service.create(createCarDto, 'test-request-id'),
      ).rejects.toThrow(ValidationException);

      expect(storageService.save).not.toHaveBeenCalled();
    });

    it('should sanitize input before validation', async () => {
      const createCarDto: CreateCarDto = {
        description: '<script>alert("xss")</script>',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      const sanitizedDto = {
        description: '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: 25000,
      };

      mockValidationService.sanitizeInput.mockReturnValue(sanitizedDto);
      mockValidationService.validateCarListing.mockReturnValue({
        isValid: true,
        errors: [],
      });

      mockStorageService.save.mockResolvedValue({
        id: 'test-id',
        ...sanitizedDto,
        createdAt: '2026-03-06T20:00:00.000Z',
        updatedAt: '2026-03-06T20:00:00.000Z',
      });

      await service.create(createCarDto, 'test-request-id');

      expect(validationService.sanitizeInput).toHaveBeenCalledWith(createCarDto);
      expect(validationService.validateCarListing).toHaveBeenCalledWith(sanitizedDto);
    });
  });

  describe('findAll', () => {
    it('should retrieve car listings with pagination', async () => {
      const mockListings = [
        {
          id: 'test-id-1',
          description: 'Car 1',
          characteristics: {
            brand: 'Toyota',
            model: 'Camry',
          },
          price: 25000,
          createdAt: '2026-03-06T20:00:00.000Z',
          updatedAt: '2026-03-06T20:00:00.000Z',
        },
      ];

      mockStorageService.findAll.mockResolvedValue(mockListings);

      const result = await service.findAll(1, 10, 'test-request-id');

      expect(result).toEqual(mockListings);
      expect(storageService.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should use default pagination values', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      await service.findAll(undefined, undefined, 'test-request-id');

      expect(storageService.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should normalize negative page to 1', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      await service.findAll(-5, 10, 'test-request-id');

      expect(storageService.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should normalize zero page to 1', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      await service.findAll(0, 10, 'test-request-id');

      expect(storageService.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should cap limit at 100', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      await service.findAll(1, 200, 'test-request-id');

      expect(storageService.findAll).toHaveBeenCalledWith(1, 100, 'test-request-id');
    });

    it('should normalize negative limit to 1', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      await service.findAll(1, -10, 'test-request-id');

      expect(storageService.findAll).toHaveBeenCalledWith(1, 1, 'test-request-id');
    });

    it('should return empty array when no listings exist', async () => {
      mockStorageService.findAll.mockResolvedValue([]);

      const result = await service.findAll(1, 10, 'test-request-id');

      expect(result).toEqual([]);
    });
  });
});
