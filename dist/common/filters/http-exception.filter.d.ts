import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
export declare class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
    private formatHttpException;
    private formatUnexpectedError;
    private formatValidationErrors;
    private logError;
}
