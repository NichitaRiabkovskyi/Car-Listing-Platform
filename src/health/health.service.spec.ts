import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';
import { StorageService } from '../car-listing/storage.service';

describe('HealthService', () => {
  let service: HealthService;
  let storageService: StorageService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: StorageService,
          useValue: {
            ping: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
    storageService = module.get<StorageService>(StorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkHealth', () => {
    it('should return healthy status when storage is accessible', async () => {
      jest.spyOn(storageService, 'ping').mockResolvedValue(true);

      const result = await service.checkHealth('test-request-id');

      expect(result.status).toBe('healthy');
      expect(result.checks.storage.status).toBe('up');
      expect(result.checks.storage.responseTime).toBeGreaterThanOrEqual(0);
    });

    it('should return unhealthy status when storage is not accessible', async () => {
      jest.spyOn(storageService, 'ping').mockResolvedValue(false);

      const result = await service.checkHealth('test-request-id');

      expect(result.status).toBe('unhealthy');
      expect(result.checks.storage.status).toBe('down');
      expect(result.checks.storage.responseTime).toBeGreaterThanOrEqual(0);
    });

    it('should include response time in the result', async () => {
      jest.spyOn(storageService, 'ping').mockResolvedValue(true);

      const result = await service.checkHealth('test-request-id');

      expect(result.checks.storage.responseTime).toBeDefined();
      expect(typeof result.checks.storage.responseTime).toBe('number');
    });
  });

  describe('checkStorageService', () => {
    it('should return true when storage ping succeeds', async () => {
      jest.spyOn(storageService, 'ping').mockResolvedValue(true);

      const result = await service.checkStorageService();

      expect(result).toBe(true);
      expect(storageService.ping).toHaveBeenCalled();
    });

    it('should return false when storage ping fails', async () => {
      jest.spyOn(storageService, 'ping').mockResolvedValue(false);

      const result = await service.checkStorageService();

      expect(result).toBe(false);
      expect(storageService.ping).toHaveBeenCalled();
    });

    it('should return false when storage ping throws an error', async () => {
      jest
        .spyOn(storageService, 'ping')
        .mockRejectedValue(new Error('Connection failed'));

      const result = await service.checkStorageService();

      expect(result).toBe(false);
      expect(storageService.ping).toHaveBeenCalled();
    });
  });
});
