import { Request } from 'express';
import { getRequestId } from './request.utils';
import { REQUEST_ID_KEY } from '../interceptors/request-tracker.interceptor';

describe('Request Utils', () => {
  describe('getRequestId', () => {
    it('should return request ID when present', () => {
      const mockRequest = {
        [REQUEST_ID_KEY]: 'test-request-id-123',
      } as any as Request;

      const requestId = getRequestId(mockRequest);

      expect(requestId).toBe('test-request-id-123');
    });

    it('should return undefined when request ID is not present', () => {
      const mockRequest = {} as Request;

      const requestId = getRequestId(mockRequest);

      expect(requestId).toBeUndefined();
    });

    it('should handle different request ID formats', () => {
      const uuidRequestId = '550e8400-e29b-41d4-a716-446655440000';
      const mockRequest = {
        [REQUEST_ID_KEY]: uuidRequestId,
      } as any as Request;

      const requestId = getRequestId(mockRequest);

      expect(requestId).toBe(uuidRequestId);
    });
  });
});
