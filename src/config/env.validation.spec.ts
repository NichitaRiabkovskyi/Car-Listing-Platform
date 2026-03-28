import 'reflect-metadata';
import { validate } from './env.validation';

describe('Environment Validation', () => {
  it('should validate correct environment variables', () => {
    const config = {
      PORT: 3000,
      STORAGE_TIMEOUT_MS: 5000,
      RATE_LIMIT_MAX_REQUESTS: 100,
      RATE_LIMIT_WINDOW_MS: 60000,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      NODE_ENV: 'development',
      LOG_LEVEL: 'info',
    };

    expect(() => validate(config)).not.toThrow();
  });

  it('should use default values for missing optional fields', () => {
    const config = {};

    const result = validate(config);

    expect(result.PORT).toBe(3000);
    expect(result.STORAGE_TIMEOUT_MS).toBe(5000);
    expect(result.RATE_LIMIT_MAX_REQUESTS).toBe(100);
    expect(result.RATE_LIMIT_WINDOW_MS).toBe(60000);
    expect(result.ALLOWED_ORIGINS).toBe('');
    expect(result.NODE_ENV).toBe('development');
    expect(result.LOG_LEVEL).toBe('info');
  });

  it('should convert string numbers to numbers', () => {
    const config = {
      PORT: '4000',
      STORAGE_TIMEOUT_MS: '10000',
      RATE_LIMIT_MAX_REQUESTS: '200',
      RATE_LIMIT_WINDOW_MS: '120000',
    };

    const result = validate(config);

    expect(result.PORT).toBe(4000);
    expect(result.STORAGE_TIMEOUT_MS).toBe(10000);
    expect(result.RATE_LIMIT_MAX_REQUESTS).toBe(200);
    expect(result.RATE_LIMIT_WINDOW_MS).toBe(120000);
  });

  it('should throw error for invalid NODE_ENV', () => {
    const config = {
      NODE_ENV: 'invalid',
    };

    expect(() => validate(config)).toThrow();
  });

  it('should accept valid NODE_ENV values', () => {
    const validEnvs = ['development', 'production', 'test'];

    validEnvs.forEach((env) => {
      const config = { NODE_ENV: env };
      expect(() => validate(config)).not.toThrow();
    });
  });
});
