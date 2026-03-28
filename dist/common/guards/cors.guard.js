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
exports.CorsGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let CorsGuard = class CorsGuard {
    configService;
    allowedOrigins;
    allowedMethods = ['GET', 'POST'];
    constructor(configService) {
        this.configService = configService;
        this.allowedOrigins = this.configService.get('allowedOrigins', []);
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const origin = request.headers.origin;
        if (request.method === 'OPTIONS') {
            if (origin && this.isOriginAllowed(origin)) {
                this.addCorsHeaders(response, origin);
                response.status(204).send();
                return false;
            }
            else {
                throw new common_1.ForbiddenException('Origin not allowed');
            }
        }
        if (origin) {
            if (!this.isOriginAllowed(origin)) {
                throw new common_1.ForbiddenException('Origin not allowed');
            }
            if (!this.allowedMethods.includes(request.method)) {
                throw new common_1.ForbiddenException(`Method ${request.method} not allowed for cross-origin requests`);
            }
            this.addCorsHeaders(response, origin);
        }
        return true;
    }
    isOriginAllowed(origin) {
        return this.allowedOrigins.includes(origin);
    }
    addCorsHeaders(response, origin) {
        response.setHeader('Access-Control-Allow-Origin', origin);
        response.setHeader('Access-Control-Allow-Methods', this.allowedMethods.join(', '));
        response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-ID');
        response.setHeader('Access-Control-Allow-Credentials', 'true');
        response.setHeader('Access-Control-Max-Age', '86400');
    }
};
exports.CorsGuard = CorsGuard;
exports.CorsGuard = CorsGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], CorsGuard);
//# sourceMappingURL=cors.guard.js.map