import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { CorsGuard } from './cors.guard';

describe('CorsGuard', () => {
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
  });

  const createGuard = (allowedOrigins: string[]) => {
    mockConfigService.get.mockReturnValue(allowedOrigins);
    return new CorsGuard(mockConfigService as any);
  };

  describe('canActivate', () => {
    it('should allow requests without origin header', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {},
        method: 'GET',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      const result = guard.canActivate(mockContext);

      expect(result).toBe(true);
      expect(mockResponse.setHeader).not.toHaveBeenCalled();
    });

    it('should allow requests from allowed origin with GET method', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:3000',
        },
        method: 'GET',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      const result = guard.canActivate(mockContext);

      expect(result).toBe(true);
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Access-Control-Allow-Origin',
        'http://localhost:3000',
      );
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Access-Control-Allow-Methods',
        'GET, POST',
      );
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Request-ID',
      );
    });

    it('should allow requests from allowed origin with POST method', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:4200',
        },
        method: 'POST',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      const result = guard.canActivate(mockContext);

      expect(result).toBe(true);
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Access-Control-Allow-Origin',
        'http://localhost:4200',
      );
    });

    it('should throw ForbiddenException for disallowed origin', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://evil.com',
        },
        method: 'GET',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      expect(() => guard.canActivate(mockContext)).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(mockContext)).toThrow('Origin not allowed');
    });

    it('should throw ForbiddenException for disallowed method (PUT)', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:3000',
        },
        method: 'PUT',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      expect(() => guard.canActivate(mockContext)).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(mockContext)).toThrow(
        'Method PUT not allowed for cross-origin requests',
      );
    });

    it('should throw ForbiddenException for disallowed method (DELETE)', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:3000',
        },
        method: 'DELETE',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      expect(() => guard.canActivate(mockContext)).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(mockContext)).toThrow(
        'Method DELETE not allowed for cross-origin requests',
      );
    });

    it('should handle OPTIONS preflight request for allowed origin', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:3000',
        },
        method: 'OPTIONS',
      };

      const mockResponse = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      const result = guard.canActivate(mockContext);

      expect(result).toBe(false);
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Access-Control-Allow-Origin',
        'http://localhost:3000',
      );
      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.send).toHaveBeenCalled();
    });

    it('should throw ForbiddenException for OPTIONS request from disallowed origin', () => {
      const guard = createGuard([
        'http://localhost:3000',
        'http://localhost:4200',
      ]);

      const mockRequest = {
        headers: {
          origin: 'http://evil.com',
        },
        method: 'OPTIONS',
      };

      const mockResponse = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      expect(() => guard.canActivate(mockContext)).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(mockContext)).toThrow('Origin not allowed');
    });

    it('should block all origins when allowed origins list is empty', () => {
      const guard = createGuard([]);

      const mockRequest = {
        headers: {
          origin: 'http://localhost:3000',
        },
        method: 'GET',
      };

      const mockResponse = {
        setHeader: jest.fn(),
      };

      const mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as ExecutionContext;

      try {
        guard.canActivate(mockContext);
        throw new Error('Expected ForbiddenException to be thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ForbiddenException);
        expect(error.message).toContain('Origin not allowed');
      }
    });
  });
});
