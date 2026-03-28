declare enum Environment {
    Development = "development",
    Production = "production",
    Test = "test"
}
declare class EnvironmentVariables {
    PORT?: number;
    STORAGE_TIMEOUT_MS?: number;
    RATE_LIMIT_MAX_REQUESTS?: number;
    RATE_LIMIT_WINDOW_MS?: number;
    ALLOWED_ORIGINS?: string;
    NODE_ENV?: Environment;
    LOG_LEVEL?: string;
}
export declare function validate(config: Record<string, unknown>): EnvironmentVariables;
export {};
