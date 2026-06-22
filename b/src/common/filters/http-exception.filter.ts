import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(AllExceptionsFilter.name);
  }
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let stack = '';
    let fileLine = '';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      // ✅ Special handling for validation errors
      if (exception instanceof BadRequestException) {
        const errorResponse = res as any;
        message = errorResponse.message || 'Validation failed';
      } else {
        message =
          typeof res === 'string' ? res : (res as any).message || message;
      }
      message = typeof res === 'string' ? res : (res as any).message || message;
    } else if (exception instanceof Error) {
      message = exception.message;
      stack = exception.stack || '';

      // Optional: Extract file and line number from stack trace
      const stackLines = stack.split('\n');
      const relevantLine = stackLines[1] || ''; // Usually 2nd line is the source of error
      const match = relevantLine.match(/\((.*):(\d+):(\d+)\)/);
      if (match) {
        fileLine = `${match[1]}:${match[2]}`; // filePath:lineNumber
      }
    }
    this.logger.error(message);
    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      fileLine,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
