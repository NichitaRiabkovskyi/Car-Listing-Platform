import { RequestTrackerInterceptor, REQUEST_ID_KEY } from './request-tracker.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';
import { Request, Response } from 'express';

describe('RequestTrackerInterceptor', () => {
  let interceptor: RequestTrackerInterceptor;
  let mockExecutionContext: ExecutionContext;
  let mockCallHandler: CallHandler;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    interceptor = new RequestTrackerInterceptor();

    mockRequest = {
      headers: {},
    };

    mockResponse = {
      setHeader: jest.fn(),
    };

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: () => mockRequest,
        getResponse: () => mockResponse,
      }),
    } as any;

    mockCallHandler = {
      handle: jest.fn().mockReturnValue(of({})),
    };
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  describe('intercept', () => {
    it('should generate UUID v4 when no X-Request-ID header is provided', (done) => {
      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        // Check that a request ID was attached to the request
        expect((mockRequest as any)[REQUEST_ID_KEY]).toBeDefined();
        expect((mockRequest as any)[REQUEST_ID_KEY]).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );

        // Check that X-Request-ID header was set in response
        expect(mockResponse.setHeader).toHaveBeenCalledWith(
          'X-Request-ID',
          (mockRequest as any)[REQUEST_ID_KEY],
        );

        done();
      });
    });

    it('should use client-provided X-Request-ID header if present', (done) => {
      const clientRequestId = 'client-provided-id-12345';
      mockRequest.headers = {
        'x-request-id': clientRequestId,
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        // Check that the client-provided request ID was used
        expect((mockRequest as any)[REQUEST_ID_KEY]).toBe(clientRequestId);

        // Check that X-Request-ID header was set in response
        expect(mockResponse.setHeader).toHaveBeenCalledWith(
          'X-Request-ID',
          clientRequestId,
        );

        done();
      });
    });

    it('should handle X-Request-ID header as array', (done) => {
      const clientRequestId = 'array-request-id';
      mockRequest.headers = {
        'x-request-id': [clientRequestId, 'second-value'],
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        // Check that the first value from array was used
        expect((mockRequest as any)[REQUEST_ID_KEY]).toBe(clientRequestId);

        // Check that X-Request-ID header was set in response
        expect(mockResponse.setHeader).toHaveBeenCalledWith(
          'X-Request-ID',
          clientRequestId,
        );

        done();
      });
    });

    it('should attach request ID to execution context', (done) => {
      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        // Verify request ID is accessible on the request object
        expect((mockRequest as any)[REQUEST_ID_KEY]).toBeDefined();
        expect(typeof (mockRequest as any)[REQUEST_ID_KEY]).toBe('string');

        done();
      });
    });

    it('should add X-Request-ID to response headers', (done) => {
      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        // Verify setHeader was called
        expect(mockResponse.setHeader).toHaveBeenCalledTimes(1);
        expect(mockResponse.setHeader).toHaveBeenCalledWith(
          'X-Request-ID',
          expect.any(String),
        );

        done();
      });
    });

    it('should call next.handle()', (done) => {
      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe(() => {
        expect(mockCallHandler.handle).toHaveBeenCalled();
        done();
      });
    });
  });
});
