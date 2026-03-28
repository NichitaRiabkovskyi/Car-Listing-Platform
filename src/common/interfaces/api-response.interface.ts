/**
 * API Response Interfaces
 * Standardized response formats for all API endpoints
 * 
 * Validates Requirements:
 * - 6.2: Success response format with success, data, and requestId fields
 * - 6.3: Error response format with success, error, message, and requestId fields
 */

/**
 * Generic success response interface
 * Used when an API request succeeds
 */
export interface ApiSuccessResponse<T> {
  /**
   * Indicates successful operation
   */
  success: true;

  /**
   * Response data (generic type)
   */
  data: T;

  /**
   * Unique request identifier (UUID v4)
   */
  requestId: string;

  /**
   * Response timestamp (ISO 8601 format)
   */
  timestamp: string;
}

/**
 * Error response interface
 * Used when an API request fails
 */
export interface ApiErrorResponse {
  /**
   * Indicates failed operation
   */
  success: false;

  /**
   * Error type (e.g., "ValidationError", "TimeoutError")
   */
  error: string;

  /**
   * Human-readable error message
   */
  message: string;

  /**
   * Optional field-level validation errors or additional details
   */
  details?: any;

  /**
   * Unique request identifier (UUID v4)
   */
  requestId: string;

  /**
   * Response timestamp (ISO 8601 format)
   */
  timestamp: string;
}

/**
 * Health check response interface
 * Used by the /health endpoint
 */
export interface HealthCheckResponse {
  /**
   * Indicates if health check succeeded
   */
  success: boolean;

  /**
   * Overall health status
   */
  status: 'healthy' | 'unhealthy';

  /**
   * Individual service health checks
   */
  checks: {
    storage: {
      /**
       * Storage service status
       */
      status: 'up' | 'down';

      /**
       * Response time in milliseconds (optional)
       */
      responseTime?: number;
    };
  };

  /**
   * Unique request identifier (UUID v4)
   */
  requestId: string;

  /**
   * Response timestamp (ISO 8601 format)
   */
  timestamp: string;
}
