# Logging with Request Tracking

This document explains how to use the logging system with request tracking in the Car Listing Platform.

## Overview

The platform integrates request tracking with logging to ensure all log entries include the request ID. This makes it easy to trace requests through the system for debugging and monitoring.

## How It Works

1. **RequestTrackerInterceptor** generates or extracts a UUID v4 request ID for each incoming request
2. The request ID is stored in the request object and added to response headers
3. **LoggerService** provides methods to log with request IDs
4. **RequestContextLogger** automatically includes the request ID in all log entries

## Usage Patterns

### Pattern 1: Using LoggerService Directly (Manual Request ID)

When you have access to the request object, you can extract the request ID and pass it to the logger:

```typescript
import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';
import { LoggerService } from '../common/logger/logger.service';
import { getRequestId } from '../common/utils';

@Controller('cars')
export class CarController {
  constructor(private readonly logger: LoggerService) {}

  @Get()
  async findAll(@Req() request: Request) {
    const requestId = getRequestId(request);
    
    this.logger.log('Fetching all car listings', 'CarController', requestId);
    
    // Your logic here
    
    this.logger.log('Successfully fetched car listings', 'CarController', requestId);
  }
}
```

### Pattern 2: Using RequestContextLogger (Automatic Request ID)

For cleaner code, create a context logger that automatically includes the request ID:

```typescript
import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';
import { LoggerService } from '../common/logger/logger.service';
import { getRequestId } from '../common/utils';

@Controller('cars')
export class CarController {
  constructor(private readonly logger: LoggerService) {}

  @Get()
  async findAll(@Req() request: Request) {
    const requestId = getRequestId(request);
    const contextLogger = this.logger.withRequestId(requestId);
    
    contextLogger.log('Fetching all car listings', 'CarController');
    
    // Your logic here
    
    contextLogger.log('Successfully fetched car listings', 'CarController');
  }
}
```

### Pattern 3: Using in Services

Services can receive the request ID from controllers and create a context logger:

```typescript
import { Injectable } from '@nestjs/common';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class CarService {
  constructor(private readonly logger: LoggerService) {}

  async findAll(requestId: string) {
    const contextLogger = this.logger.withRequestId(requestId);
    
    contextLogger.log('Starting car listing retrieval', 'CarService');
    
    try {
      // Your logic here
      contextLogger.log('Car listings retrieved successfully', 'CarService');
    } catch (error) {
      contextLogger.error(
        'Failed to retrieve car listings',
        error.stack,
        'CarService'
      );
      throw error;
    }
  }
}
```

## Log Output Format

All log entries follow this format:

```
{timestamp} [{level}] [{context}][RequestID: {requestId}] {message}
```

Example:
```
2024-01-15T10:30:45.123Z [INFO] [CarController][RequestID: 550e8400-e29b-41d4-a716-446655440000] Fetching all car listings
```

## Available Log Levels

- **log()**: General information messages
- **error()**: Error messages (with optional stack trace)
- **warn()**: Warning messages
- **debug()**: Debug messages (only logged when LOG_LEVEL=debug)
- **verbose()**: Verbose messages (only logged when LOG_LEVEL=verbose or debug)

## Best Practices

1. **Always include request ID**: Use `getRequestId()` to extract it from the request
2. **Use context parameter**: Provide the class/component name for better traceability
3. **Use RequestContextLogger for multiple logs**: Reduces repetition when logging multiple times
4. **Log at appropriate levels**: Use error for errors, warn for warnings, log for normal flow
5. **Include meaningful messages**: Make logs searchable and understandable

## Configuration

The log level can be configured via the `LOG_LEVEL` environment variable:

- `info` (default): Logs info, warn, and error messages
- `debug`: Logs all messages including debug
- `verbose`: Logs all messages including verbose and debug

Example `.env`:
```
LOG_LEVEL=info
```
