import configuration from './configuration';

describe('Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should load default configuration values', () => {
    const config = configuration();

    expect(config.port).toBe(3000);
    expect(config.storageTimeoutMs).toBe(5000);
    expect(config.rateLimit.maxRequests).toBe(100);
    expect(config.rateLimit.windowMs).toBe(60000);
    expect(config.allowedOrigins).toEqual([]);
    expect(config.nodeEnv).toBeDefined();
    expect(config.logLevel).toBe('info');
  });

  it('should load configuration from environment variables', () => {
    process.env.PORT = '4000';
    process.env.STORAGE_TIMEOUT_MS = '10000';
    process.env.RATE_LIMIT_MAX_REQUESTS = '200';
    process.env.RATE_LIMIT_WINDOW_MS = '120000';
    process.env.ALLOWED_ORIGINS = 'http://example.com, http://test.com';
    process.env.NODE_ENV = 'production';
    process.env.LOG_LEVEL = 'debug';

    const config = configuration();

    expect(config.port).toBe(4000);
    expect(config.storageTimeoutMs).toBe(10000);
    expect(config.rateLimit.maxRequests).toBe(200);
    expect(config.rateLimit.windowMs).toBe(120000);
    expect(config.allowedOrigins).toEqual([
      'http://example.com',
      'http://test.com',
    ]);
    expect(config.nodeEnv).toBe('production');
    expect(config.logLevel).toBe('debug');
  });

  it('should parse ALLOWED_ORIGINS correctly', () => {
    process.env.ALLOWED_ORIGINS = 'http://localhost:3000,http://localhost:4200';

    const config = configuration();

    expect(config.allowedOrigins).toEqual([
      'http://localhost:3000',
      'http://localhost:4200',
    ]);
  });

  it('should handle empty ALLOWED_ORIGINS', () => {
    process.env.ALLOWED_ORIGINS = '';

    const config = configuration();

    expect(config.allowedOrigins).toEqual([]);
  });
});
