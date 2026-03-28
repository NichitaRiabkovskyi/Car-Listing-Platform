"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestTrackerInterceptor = exports.REQUEST_ID_KEY = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const uuid_1 = require("uuid");
exports.REQUEST_ID_KEY = 'requestId';
let RequestTrackerInterceptor = class RequestTrackerInterceptor {
    intercept(context, next) {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest();
        const response = ctx.getResponse();
        const requestId = this.getRequestId(request);
        request[exports.REQUEST_ID_KEY] = requestId;
        response.setHeader('X-Request-ID', requestId);
        return next.handle().pipe((0, operators_1.tap)(() => {
        }));
    }
    getRequestId(request) {
        const headerRequestId = request.headers['x-request-id'];
        if (headerRequestId) {
            return Array.isArray(headerRequestId)
                ? headerRequestId[0]
                : headerRequestId;
        }
        return (0, uuid_1.v4)();
    }
};
exports.RequestTrackerInterceptor = RequestTrackerInterceptor;
exports.RequestTrackerInterceptor = RequestTrackerInterceptor = __decorate([
    (0, common_1.Injectable)()
], RequestTrackerInterceptor);
//# sourceMappingURL=request-tracker.interceptor.js.map