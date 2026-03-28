import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LoggerService } from './common/logger/logger.service';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { REQUEST_ID_KEY } from './common/interceptors/request-tracker.interceptor';

describe('AppController', () => {
  let appController: AppController;
  let loggerService: LoggerService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        LoggerService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('info'),
          },
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    loggerService = app.get<LoggerService>(LoggerService);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      const mockRequest = {
        [REQUEST_ID_KEY]: 'test-request-id',
      } as any as Request;

      expect(appController.getHello(mockRequest)).toBe('Hello World!');
    });

    it('should log with request ID', () => {
      const mockRequest = {
        [REQUEST_ID_KEY]: 'test-request-id-123',
      } as any as Request;

      const logSpy = jest.spyOn(loggerService, 'log');

      appController.getHello(mockRequest);

      expect(logSpy).toHaveBeenCalledWith(
        'Processing hello request',
        'AppController',
        'test-request-id-123',
      );
      expect(logSpy).toHaveBeenCalledWith(
        'Hello request completed',
        'AppController',
        'test-request-id-123',
      );
    });
  });
});
