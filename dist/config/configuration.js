"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    port: parseInt(process.env.PORT || '3000', 10),
    storageTimeoutMs: parseInt(process.env.STORAGE_TIMEOUT_MS || '5000', 10),
    rateLimit: {
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    },
    allowedOrigins: process.env.ALLOWED_ORIGINS && process.env.ALLOWED_ORIGINS.trim()
        ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
        : [],
    nodeEnv: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info',
});
//# sourceMappingURL=configuration.js.map