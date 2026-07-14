import { Request, Response, NextFunction } from 'express';
import { HttpStatus, Messages } from '../constants/http-status.js'; // Adjust imports paths based on your structure

type PrismaKnownError = {
  name: string;
  code: string;
  meta?: { target?: string | string[]; field_name?: string };
  stack?: string;
};

// Custom operational error class to substitute NestJS's HttpException
export class HttpException extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const globalExceptionFilter = (
  exception: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = getStatusCode(exception);
  const timestamp = new Date().toISOString();
  
  const errorResponse = buildErrorResponse(exception, req, statusCode, timestamp);
  const logMessage = `[${req.method} ${req.url}] ${statusCode} - ${errorResponse.message}`;

  // Logging layer matching NestJS filter logic
  if (statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
    console.error(logMessage, exception instanceof Error ? exception.stack : exception);
  } else {
    console.warn(logMessage);
  }

  res.status(statusCode).json(errorResponse);
};

// Helper function to build uniform standard error response body
function buildErrorResponse(
  exception: any,
  request: Request,
  statusCode: number,
  timestamp: string
) {
  let message: string | string[] = Messages.GENERAL.INTERNAL_SERVER_ERROR;
  let errorDesc = 'InternalServerError';

  if (exception instanceof HttpException || (exception.statusCode && exception.message)) {
    // Captures custom application errors or route validation errors
    message = exception.message;
    errorDesc = exception.name || 'HttpException';
  } else if (isPrismaError(exception)) {
    const prisma = exception as PrismaKnownError;

    if (prisma.code === 'P2002') {
      const target = prisma.meta?.target ?? 'unknown field';
      message = `Unique constraint failed on: ${Array.isArray(target) ? target.join(', ') : target}`;
      errorDesc = 'UniqueConstraintFailed';
    } else if (prisma.code === 'P2025' || prisma.code === 'P2016') {
      message = 'Record not found';
      errorDesc = 'RecordNotFound';
    } else if (prisma.code === 'P2003') {
      message = `Foreign key constraint failed on: ${prisma.meta?.field_name ?? 'unknown'}`;
      errorDesc = 'ForeignKeyConstraintFailed';
    }
  } else if (exception instanceof Error && exception.name === 'TokenExpiredError') {
    message = Messages.AUTH.TOKEN_EXPIRED;
    errorDesc = 'TOKEN_EXPIRED';
  } else if (exception instanceof Error && exception.name === 'JsonWebTokenError') {
    message = Messages.AUTH.INVALID_TOKEN;
    errorDesc = 'INVALID_TOKEN';
  }

  const finalMessage = Array.isArray(message) ? message.join(', ') : message;

  // Mirroring your exact ApiResponseManager format
  return {
    success: false,
    statusCode,
    message: finalMessage,
    errorCode: errorDesc,
    meta: {
      timestamp,
      path: request.originalUrl || request.url,
      method: request.method,
      error: errorDesc,
      details: Array.isArray(message) ? message : undefined,
    },
  };
}

// Helper to determine status code mappings cleanly
function getStatusCode(exception: any): number {
  if (exception instanceof HttpException) {
    return exception.statusCode;
  }
  if (exception.statusCode) {
    return exception.statusCode;
  }

  if (exception instanceof Error) {
    if (isPrismaError(exception)) {
      const prisma = exception as unknown as PrismaKnownError;
      switch (prisma.code) {
        case 'P2002':
          return HttpStatus.CONFLICT;
        case 'P2025':
        case 'P2016':
          return HttpStatus.NOT_FOUND;
        case 'P2003':
          return HttpStatus.BAD_REQUEST;
        default:
          return HttpStatus.INTERNAL_SERVER_ERROR;
      }
    }

    if (exception.name === 'TokenExpiredError' || exception.name === 'JsonWebTokenError') {
      return HttpStatus.UNAUTHORIZED;
    }
  }

  return HttpStatus.INTERNAL_SERVER_ERROR;
}

// Helper checking if error originates from Prisma client engine
function isPrismaError(exception: unknown): boolean {
  return (
    exception instanceof Error &&
    (exception.constructor.name === 'PrismaClientKnownRequestError' || exception.name === 'PrismaClientKnownRequestError')
  );
}