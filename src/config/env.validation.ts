import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsOptional()
  @IsNumber()
  PORT?: number = 3000;

  @IsOptional()
  @IsNumber()
  STORAGE_TIMEOUT_MS?: number = 5000;

  @IsOptional()
  @IsNumber()
  RATE_LIMIT_MAX_REQUESTS?: number = 100;

  @IsOptional()
  @IsNumber()
  RATE_LIMIT_WINDOW_MS?: number = 60000;

  @IsOptional()
  @IsString()
  ALLOWED_ORIGINS?: string = '';

  @IsOptional()
  @IsEnum(Environment)
  NODE_ENV?: Environment = Environment.Development;

  @IsOptional()
  @IsString()
  LOG_LEVEL?: string = 'info';
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
}
