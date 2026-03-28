import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Controller, Get } from '@nestjs/common';
import request from 'supertest';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { RateLimitGuard } from '../src/common/guards/rate-limit.guard';

@Controller()
class TestController {
  @Get('test')
  test() {
    return { message: 'success' };
  }
}

describe('Rate Limiting (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000, // 60 seconds
            limit: 5, // 5 requests per window
          },
        ]),
      ],
      controllers: [TestController],
      providers: [
        {
          provide: APP_GUARD,
          useClass: RateLimitGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should allow requests within rate limit', async () => {
    const response = await request(app.getHttpServer()).get('/test');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'success' });
  });

  it('should include rate limit headers in response', async () => {
    const response = await request(app.getHttpServer()).get('/test');

    expect(response.headers['x-ratelimit-limit']).toBeDefined();
    expect(response.headers['x-ratelimit-remaining']).toBeDefined();
    expect(response.headers['x-ratelimit-reset']).toBeDefined();
  });

  it('should return 429 when rate limit is exceeded', async () => {
    // Make requests up to the limit (5 requests)
    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer()).get('/test');
    }

    // The 6th request should be rate limited
    const response = await request(app.getHttpServer()).get('/test');

    expect(response.status).toBe(429);
    expect(response.body.message).toBe('Too many requests');
  });

  it('should decrement remaining count with each request', async () => {
    // Create a new app instance to reset rate limit
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000,
            limit: 3,
          },
        ]),
      ],
      controllers: [TestController],
      providers: [
        {
          provide: APP_GUARD,
          useClass: RateLimitGuard,
        },
      ],
    }).compile();

    const testApp = moduleFixture.createNestApplication();
    await testApp.init();

    const response1 = await request(testApp.getHttpServer()).get('/test');
    const remaining1 = parseInt(
      response1.headers['x-ratelimit-remaining'],
      10,
    );

    const response2 = await request(testApp.getHttpServer()).get('/test');
    const remaining2 = parseInt(
      response2.headers['x-ratelimit-remaining'],
      10,
    );

    expect(remaining2).toBeLessThan(remaining1);

    await testApp.close();
  });

  it('should set X-RateLimit-Limit header to configured limit', async () => {
    const response = await request(app.getHttpServer()).get('/test');

    expect(response.headers['x-ratelimit-limit']).toBe('5');
  });

  it('should set X-RateLimit-Reset header to future timestamp', async () => {
    const response = await request(app.getHttpServer()).get('/test');
    const resetTime = parseInt(response.headers['x-ratelimit-reset'], 10);
    const currentTime = Math.ceil(Date.now() / 1000);

    expect(resetTime).toBeGreaterThan(currentTime);
  });
});
