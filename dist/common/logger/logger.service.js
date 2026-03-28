"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestContextLogger = exports.LoggerService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let LoggerService = class LoggerService {
    configService;
    logLevel;
    constructor(configService) {
        this.configService = configService;
        this.logLevel = this.configService.get('logLevel', 'info');
    }
    formatMessage(level, message, context, requestId) {
        const timestamp = new Date().toISOString();
        const contextStr = context ? `[${context}]` : '';
        const requestIdStr = requestId ? `[RequestID: ${requestId}]` : '';
        return `${timestamp} [${level}] ${contextStr}${requestIdStr} ${message}`;
    }
    log(message, context, requestId) {
        console.log(this.formatMessage('INFO', message, context, requestId));
    }
    error(message, trace, context, requestId) {
        console.error(this.formatMessage('ERROR', message, context, requestId));
        if (trace) {
            console.error(trace);
        }
    }
    warn(message, context, requestId) {
        console.warn(this.formatMessage('WARN', message, context, requestId));
    }
    debug(message, context, requestId) {
        if (this.logLevel === 'debug') {
            console.debug(this.formatMessage('DEBUG', message, context, requestId));
        }
    }
    verbose(message, context, requestId) {
        if (this.logLevel === 'verbose' || this.logLevel === 'debug') {
            console.log(this.formatMessage('VERBOSE', message, context, requestId));
        }
    }
    withRequestId(requestId) {
        return new RequestContextLogger(this, requestId);
    }
};
exports.LoggerService = LoggerService;
exports.LoggerService = LoggerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LoggerService);
class RequestContextLogger {
    logger;
    requestId;
    constructor(logger, requestId) {
        this.logger = logger;
        this.requestId = requestId;
    }
    log(message, context) {
        this.logger.log(message, context, this.requestId);
    }
    error(message, trace, context) {
        this.logger.error(message, trace, context, this.requestId);
    }
    warn(message, context) {
        this.logger.warn(message, context, this.requestId);
    }
    debug(message, context) {
        this.logger.debug(message, context, this.requestId);
    }
    verbose(message, context) {
        this.logger.verbose(message, context, this.requestId);
    }
}
exports.RequestContextLogger = RequestContextLogger;
//# sourceMappingURL=logger.service.js.map