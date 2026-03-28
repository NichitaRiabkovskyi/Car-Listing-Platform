import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class CorsGuard implements CanActivate {
    private readonly configService;
    private readonly allowedOrigins;
    private readonly allowedMethods;
    constructor(configService: ConfigService);
    canActivate(context: ExecutionContext): boolean;
    private isOriginAllowed;
    private addCorsHeaders;
}
