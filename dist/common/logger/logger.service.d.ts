import { LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class LoggerService implements NestLoggerService {
    private configService;
    private logLevel;
    constructor(configService: ConfigService);
    private formatMessage;
    log(message: string, context?: string, requestId?: string): void;
    error(message: string, trace?: string, context?: string, requestId?: string): void;
    warn(message: string, context?: string, requestId?: string): void;
    debug(message: string, context?: string, requestId?: string): void;
    verbose(message: string, context?: string, requestId?: string): void;
    withRequestId(requestId: string): RequestContextLogger;
}
export declare class RequestContextLogger {
    private logger;
    private requestId;
    constructor(logger: LoggerService, requestId: string);
    log(message: string, context?: string): void;
    error(message: string, trace?: string, context?: string): void;
    warn(message: string, context?: string): void;
    debug(message: string, context?: string): void;
    verbose(message: string, context?: string): void;
}
