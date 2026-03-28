export interface ApiSuccessResponse<T> {
    success: true;
    data: T;
    requestId: string;
    timestamp: string;
}
export interface ApiErrorResponse {
    success: false;
    error: string;
    message: string;
    details?: any;
    requestId: string;
    timestamp: string;
}
export interface HealthCheckResponse {
    success: boolean;
    status: 'healthy' | 'unhealthy';
    checks: {
        storage: {
            status: 'up' | 'down';
            responseTime?: number;
        };
    };
    requestId: string;
    timestamp: string;
}
