declare const _default: () => {
    port: number;
    storageTimeoutMs: number;
    rateLimit: {
        maxRequests: number;
        windowMs: number;
    };
    allowedOrigins: string[];
    nodeEnv: string;
    logLevel: string;
};
export default _default;
