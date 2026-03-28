"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
let RateLimitGuard = class RateLimitGuard extends throttler_1.ThrottlerGuard {
    async handleRequest(requestProps) {
        const { context, limit, ttl, throttler, getTracker, generateKey, blockDuration } = requestProps;
        const response = context.switchToHttp().getResponse();
        const request = context.switchToHttp().getRequest();
        const tracker = await getTracker(request, context);
        const key = generateKey(context, tracker, throttler.name || 'default');
        const { totalHits, timeToExpire } = await this.storageService.increment(key, ttl, limit, blockDuration, throttler.name || 'default');
        const remaining = Math.max(0, limit - totalHits);
        const resetTime = Math.ceil(Date.now() / 1000) + Math.ceil(timeToExpire / 1000);
        response.setHeader('X-RateLimit-Limit', limit);
        response.setHeader('X-RateLimit-Remaining', remaining);
        response.setHeader('X-RateLimit-Reset', resetTime);
        if (totalHits > limit) {
            throw new common_1.HttpException('Too many requests', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        return true;
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)()
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map