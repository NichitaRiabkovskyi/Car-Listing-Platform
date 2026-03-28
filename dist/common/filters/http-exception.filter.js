"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new common_1.Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const requestId = request.requestId || 'unknown';
        let status;
        let errorResponse;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'object' &&
                exceptionResponse !== null &&
                'success' in exceptionResponse) {
                errorResponse = exceptionResponse;
            }
            else {
                errorResponse = this.formatHttpException(exception, status, requestId);
            }
        }
        else {
            status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            errorResponse = this.formatUnexpectedError(exception, requestId);
        }
        this.logError(exception, requestId, status);
        response.status(status).json(errorResponse);
    }
    formatHttpException(exception, status, requestId) {
        const exceptionResponse = exception.getResponse();
        let message;
        let details;
        let errorType;
        if (typeof exceptionResponse === 'string') {
            message = exceptionResponse;
        }
        else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
            const responseObj = exceptionResponse;
            message = responseObj.message || exception.message;
            details = responseObj.details;
            if (Array.isArray(message)) {
                details = this.formatValidationErrors(message);
                message = 'Validation failed';
            }
        }
        else {
            message = exception.message;
        }
        switch (status) {
            case common_1.HttpStatus.BAD_REQUEST:
                errorType = 'ValidationError';
                break;
            case common_1.HttpStatus.UNAUTHORIZED:
                errorType = 'UnauthorizedError';
                message = message || 'Unauthorized';
                break;
            case common_1.HttpStatus.FORBIDDEN:
                errorType = 'ForbiddenError';
                message = message || 'Forbidden';
                break;
            case common_1.HttpStatus.NOT_FOUND:
                errorType = 'NotFoundError';
                message = message || 'Resource not found';
                break;
            case common_1.HttpStatus.TOO_MANY_REQUESTS:
                errorType = 'RateLimitError';
                message = message || 'Too many requests';
                break;
            case common_1.HttpStatus.GATEWAY_TIMEOUT:
                errorType = 'TimeoutError';
                break;
            case common_1.HttpStatus.BAD_GATEWAY:
                errorType = 'StorageServiceError';
                break;
            default:
                errorType = 'HttpError';
        }
        return {
            success: false,
            error: errorType,
            message,
            details,
            requestId,
            timestamp: new Date().toISOString(),
        };
    }
    formatUnexpectedError(exception, requestId) {
        return {
            success: false,
            error: 'InternalServerError',
            message: 'Internal server error',
            requestId,
            timestamp: new Date().toISOString(),
        };
    }
    formatValidationErrors(errors) {
        return errors.map((error) => {
            if (typeof error === 'string') {
                return { message: error };
            }
            if (error.constraints) {
                return {
                    field: error.property,
                    message: Object.values(error.constraints).join(', '),
                    value: error.value,
                };
            }
            return error;
        });
    }
    logError(exception, requestId, status) {
        const timestamp = new Date().toISOString();
        const message = exception instanceof Error ? exception.message : 'Unknown error';
        const stack = exception instanceof Error ? exception.stack : undefined;
        if (status >= 500) {
            this.logger.error(`[${requestId}] ${status} - ${message} at ${timestamp}`, stack);
        }
        else {
            this.logger.warn(`[${requestId}] ${status} - ${message} at ${timestamp}`);
        }
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map