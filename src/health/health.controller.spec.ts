import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { HttpStatus } from '@nestjs/common';

describe('HealthController', () => {
  let controller: HealthController;
  let healthService: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            checkHealth: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    healthService = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('should return 200 with healthy status when storage is accessible', async () => {
      const mockHealthStatus = {
        status: 'healthy' as const,
        checks: {
          storage: {
            status: 'up' as const,
            responseTime: 15,
          },
        },
      };

      jest.spyOn(healthService, 'checkHealth').mockResolvedValue(mockHealthStatus);

      const mockRequest = { requestId: 'test-request-id' } as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as any;

      await controller.check(mockRequest, mockResponse);

      expect(healthService.checkHealth).toHaveBeenCalledWith('test-request-id');
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          status: 'healthy',
          checks: mockHealthStatus.checks,
          requestId: 'test-request-id',
          timestamp: expect.any(String),
        }),
      );
    });

    it('should return 503 with unhealthy status when storage is unreachable', async () => {
      const mockHealthStatus = {
        status: 'unhealthy' as const,
        checks: {
          storage: {
            status: 'down' as const,
            responseTime: 5000,
          },
        },
      };

      jest.spyOn(healthService, 'checkHealth').mockResolvedValue(mockHealthStatus);

      const mockRequest = { requestId: 'test-request-id' } as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as any;

      await controller.check(mockRequest, mockResponse);

      expect(healthService.checkHealth).toHaveBeenCalledWith('test-request-id');
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          status: 'unhealthy',
          checks: mockHealthStatus.checks,
          requestId: 'test-request-id',
          timestamp: expect.any(String),
        }),
      );
    });

    it('should include request ID in response', async () => {
      const mockHealthStatus = {
        status: 'healthy' as const,
        checks: {
          storage: {
            status: 'up' as const,
            responseTime: 10,
          },
        },
      };

      jest.spyOn(healthService, 'checkHealth').mockResolvedValue(mockHealthStatus);

      const mockRequest = { requestId: 'custom-request-id-123' } as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as any;

      await controller.check(mockRequest, mockResponse);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          requestId: 'custom-request-id-123',
        }),
      );
    });

    it('should include timestamp in ISO 8601 format', async () => {
      const mockHealthStatus = {
        status: 'healthy' as const,
        checks: {
          storage: {
            status: 'up' as const,
            responseTime: 10,
          },
        },
      };

      jest.spyOn(healthService, 'checkHealth').mockResolvedValue(mockHealthStatus);

      const mockRequest = { requestId: 'test-request-id' } as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as any;

      await controller.check(mockRequest, mockResponse);

      const responseData = mockResponse.json.mock.calls[0][0];
      expect(responseData.timestamp).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      );
    });

    it('should use "unknown" as requestId when not provided', async () => {
      const mockHealthStatus = {
        status: 'healthy' as const,
        checks: {
          storage: {
            status: 'up' as const,
            responseTime: 10,
          },
        },
      };

      jest.spyOn(healthService, 'checkHealth').mockResolvedValue(mockHealthStatus);

      const mockRequest = {} as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as any;

      await controller.check(mockRequest, mockResponse);

      expect(healthService.checkHealth).toHaveBeenCalledWith('unknown');
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          requestId: 'unknown',
        }),
      );
    });
  });
});
