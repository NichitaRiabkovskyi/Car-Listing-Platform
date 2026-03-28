import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { LoggerService } from './common/logger/logger.service';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { RequestTrackerInterceptor } from './common/interceptors/request-tracker.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Get configuration service
  const configService = app.get(ConfigService);
  const loggerService = app.get(LoggerService);

  // Set custom logger
  app.useLogger(loggerService);

  // Configure CORS - allow all origins for development
  app.enableCors({
    origin: true,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  });

  // Enable global request tracking interceptor
  app.useGlobalInterceptors(new RequestTrackerInterceptor());

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Set global prefix for API routes (exclude /health)
  app.setGlobalPrefix('api', { exclude: ['health'] });

  // Get port from configuration
  const port = configService.get<number>('port', 3000);

  await app.listen(port);
  loggerService.log(
    `Application is running on: http://localhost:${port}`,
    'Bootstrap',
  );
}
bootstrap();
