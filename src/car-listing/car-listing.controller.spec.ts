import { Test, TestingModule } from '@nestjs/testing';
import { CarListingController } from './car-listing.controller';
import { CarListingService } from './car-listing.service';
import { CreateCarDto } from './dto/create-car.dto';
import { CarListing } from './entities/car-listing.entity';
import { BadRequestException } from '@nestjs/common';

describe('CarListingController', () => {
  let controller: CarListingController;
  let service: CarListingService;

  const mockCarListingService = {
    create: jest.fn(),
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CarListingController],
      providers: [
        {
          provide: CarListingService,
          useValue: mockCarListingService,
        },
      ],
    }).compile();

    controller = module.get<CarListingController>(CarListingController);
    service = module.get<CarListingService>(CarListingService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a car listing and return 201', async () => {
      const createCarDto: CreateCarDto = {
        description: 'Beautiful sedan in excellent condition',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
          year: 2020,
          mileage: 50000,
        },
        price: 25000,
      };

      const mockCarListing: CarListing = {
        id: 'test-id',
        ...createCarDto,
        createdAt: '2026-03-06T20:00:00.000Z',
        updatedAt: '2026-03-06T20:00:00.000Z',
      };

      const mockRequest = { requestId: 'test-request-id' } as any;

      mockCarListingService.create.mockResolvedValue(mockCarListing);

      const result = await controller.create(createCarDto, mockRequest);

      expect(result).toEqual({
        success: true,
        data: mockCarListing,
        requestId: 'test-request-id',
        timestamp: expect.any(String),
      });
      expect(service.create).toHaveBeenCalledWith(createCarDto, 'test-request-id');
    });

    it('should handle validation errors', async () => {
      const createCarDto: CreateCarDto = {
        description: 'Test car',
        characteristics: {
          brand: 'Toyota',
          model: 'Camry',
        },
        price: -100, // Invalid price
      };

      const mockRequest = { requestId: 'test-request-id' } as any;

      const validationErrors = [
        {
          field: 'price',
          message: 'Price must be a positive number',
          value: -100,
        },
      ];

      // Import ValidationException from the service
      const { ValidationException } = require('./car-listing.service');
      const validationError = new ValidationException(validationErrors);

      mockCarListingService.create.mockRejectedValue(validationError);

      await expect(controller.create(createCarDto, mockRequest)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return array of car listings', async () => {
      const mockListings: CarListing[] = [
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
        {
          id: 'test-id-2',
          description: 'Car 2',
          characteristics: {
            brand: 'Honda',
            model: 'Accord',
          },
          price: 28000,
          createdAt: '2026-03-06T20:00:00.000Z',
          updatedAt: '2026-03-06T20:00:00.000Z',
        },
      ];

      const mockRequest = { requestId: 'test-request-id' } as any;

      mockCarListingService.findAll.mockResolvedValue(mockListings);

      const result = await controller.findAll('1', '10', mockRequest);

      expect(result).toEqual({
        success: true,
        data: mockListings,
        requestId: 'test-request-id',
        timestamp: expect.any(String),
      });
      expect(service.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should return empty array when no listings exist', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      mockCarListingService.findAll.mockResolvedValue([]);

      const result = await controller.findAll('1', '10', mockRequest);

      expect(result).toEqual({
        success: true,
        data: [],
        requestId: 'test-request-id',
        timestamp: expect.any(String),
      });
    });

    it('should handle pagination parameters', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      mockCarListingService.findAll.mockResolvedValue([]);

      await controller.findAll('2', '20', mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(2, 20, 'test-request-id');
    });

    it('should use default pagination when parameters not provided', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      mockCarListingService.findAll.mockResolvedValue([]);

      await controller.findAll(undefined, undefined, mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(1, 10, 'test-request-id');
    });

    it('should reject invalid page parameter', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      await expect(
        controller.findAll('invalid', '10', mockRequest),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject invalid limit parameter', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      await expect(
        controller.findAll('1', 'invalid', mockRequest),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject negative page parameter', async () => {
      const mockRequest = { requestId: 'test-request-id' } as any;

      await expect(
        controller.findAll('-1', '10', mockRequest),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
