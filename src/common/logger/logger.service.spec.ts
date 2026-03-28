import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { LoggerService, RequestContextLogger } from './logger.service';

describe('LoggerService', () => {
  let service: LoggerService;
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoggerService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('info'),
          },
        },
      ],
    }).compile();

    service = module.get<LoggerService>(LoggerService);

    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleDebugSpy.mockRestore();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('log', () => {
    it('should log info messages', () => {
      service.log('Test message');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[INFO]'),
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Test message'),
      );
    });

    it('should include context in log message', () => {
      service.log('Test message', 'TestContext');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[TestContext]'),
      );
    });

    it('should include request ID in log message', () => {
      service.log('Test message', 'TestContext', 'req-123');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: req-123]'),
      );
    });
  });

  describe('error', () => {
    it('should log error messages', () => {
      service.error('Error message');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[ERROR]'),
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Error message'),
      );
    });

    it('should log stack trace if provided', () => {
      service.error('Error message', 'Stack trace');

      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
      expect(consoleErrorSpy).toHaveBeenNthCalledWith(
        2,
        'Stack trace',
      );
    });

    it('should include context and request ID', () => {
      service.error('Error message', undefined, 'ErrorContext', 'req-456');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[ErrorContext]'),
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: req-456]'),
      );
    });
  });

  describe('warn', () => {
    it('should log warning messages', () => {
      service.warn('Warning message');

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[WARN]'),
      );
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Warning message'),
      );
    });

    it('should include context and request ID', () => {
      service.warn('Warning message', 'WarnContext', 'req-789');

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[WarnContext]'),
      );
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: req-789]'),
      );
    });
  });

  describe('debug', () => {
    it('should not log debug messages when log level is info', () => {
      service.debug('Debug message');

      expect(consoleDebugSpy).not.toHaveBeenCalled();
    });

    it('should log debug messages when log level is debug', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('debug'),
            },
          },
        ],
      }).compile();

      const debugService = module.get<LoggerService>(LoggerService);
      debugService.debug('Debug message');

      expect(consoleDebugSpy).toHaveBeenCalledWith(
        expect.stringContaining('[DEBUG]'),
      );
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        expect.stringContaining('Debug message'),
      );
    });
  });

  describe('verbose', () => {
    it('should not log verbose messages when log level is info', () => {
      service.verbose('Verbose message');

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('should log verbose messages when log level is verbose', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('verbose'),
            },
          },
        ],
      }).compile();

      const verboseService = module.get<LoggerService>(LoggerService);
      verboseService.verbose('Verbose message');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[VERBOSE]'),
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Verbose message'),
      );
    });
  });

  describe('withRequestId', () => {
    it('should create a RequestContextLogger with the given request ID', () => {
      const requestId = 'test-request-id-123';
      const contextLogger = service.withRequestId(requestId);

      expect(contextLogger).toBeInstanceOf(RequestContextLogger);
    });

    it('should automatically include request ID in all log calls', () => {
      const requestId = 'auto-req-id-456';
      const contextLogger = service.withRequestId(requestId);

      contextLogger.log('Test message', 'TestContext');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: auto-req-id-456]'),
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Test message'),
      );
    });

    it('should automatically include request ID in error calls', () => {
      const requestId = 'error-req-id-789';
      const contextLogger = service.withRequestId(requestId);

      contextLogger.error('Error message', undefined, 'ErrorContext');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: error-req-id-789]'),
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Error message'),
      );
    });

    it('should automatically include request ID in warn calls', () => {
      const requestId = 'warn-req-id-abc';
      const contextLogger = service.withRequestId(requestId);

      contextLogger.warn('Warning message', 'WarnContext');

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: warn-req-id-abc]'),
      );
    });

    it('should automatically include request ID in debug calls', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('debug'),
            },
          },
        ],
      }).compile();

      const debugService = module.get<LoggerService>(LoggerService);
      const contextLogger = debugService.withRequestId('debug-req-id-def');

      contextLogger.debug('Debug message', 'DebugContext');

      expect(consoleDebugSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: debug-req-id-def]'),
      );
    });

    it('should automatically include request ID in verbose calls', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('verbose'),
            },
          },
        ],
      }).compile();

      const verboseService = module.get<LoggerService>(LoggerService);
      const contextLogger = verboseService.withRequestId('verbose-req-id-ghi');

      contextLogger.verbose('Verbose message', 'VerboseContext');

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[RequestID: verbose-req-id-ghi]'),
      );
    });
  });
});
