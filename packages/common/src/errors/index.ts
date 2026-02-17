import { ErrorCode, HttpStatus } from '../constants';
import { ErrorResponse } from '../types';

/**
 * Base application error
 */
export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON(): ErrorResponse {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
        ...(process.env.NODE_ENV === 'development' && {
          stack: this.stack,
        }),
      },
      timestamp: new Date().toISOString(),
      path: '', // Set by middleware
    };
  }
}

/**
 * Bad Request Error (400)
 */
export class BadRequestError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(ErrorCode.INVALID_INPUT, message, HttpStatus.BAD_REQUEST, details);
  }
}

/**
 * Unauthorized Error (401)
 */
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(ErrorCode.UNAUTHORIZED, message, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Forbidden Error (403)
 */
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(ErrorCode.FORBIDDEN, message, HttpStatus.FORBIDDEN);
  }
}

/**
 * Not Found Error (404)
 */
export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(
      ErrorCode.RESOURCE_NOT_FOUND,
      `${resource} not found`,
      HttpStatus.NOT_FOUND
    );
  }
}

/**
 * Conflict Error (409)
 */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(ErrorCode.RESOURCE_ALREADY_EXISTS, message, HttpStatus.CONFLICT);
  }
}

/**
 * Validation Error (422)
 */
export class ValidationError extends AppError {
  constructor(details: Record<string, string>) {
    super(
      ErrorCode.VALIDATION_ERROR,
      'Validation failed',
      HttpStatus.UNPROCESSABLE_ENTITY,
      details
    );
  }
}

/**
 * Rate Limit Error (429)
 */
export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super(
      ErrorCode.RATE_LIMIT_EXCEEDED,
      'Too many requests',
      HttpStatus.TOO_MANY_REQUESTS,
      { retryAfter }
    );
  }
}

/**
 * Internal Server Error (500)
 */
export class InternalError extends AppError {
  constructor(message = 'Internal server error') {
    super(ErrorCode.INTERNAL_ERROR, message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

/**
 * Service Unavailable Error (503)
 */
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service temporarily unavailable') {
    super(
      ErrorCode.INTERNAL_ERROR,
      message,
      HttpStatus.SERVICE_UNAVAILABLE
    );
  }
}

// Specific domain errors

export class UserNotFoundError extends NotFoundError {
  constructor() {
    super('User');
  }
}

export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super('Invalid email or password');
  }
}

export class OrganizationNotFoundError extends NotFoundError {
  constructor() {
    super('Organization');
  }
}

export class InsufficientPermissionsError extends ForbiddenError {
  constructor(required: string) {
    super(`Insufficient permissions. Required: ${required}`);
  }
}

export class QuotaExceededError extends AppError {
  constructor(quota: string) {
    super(
      ErrorCode.QUOTA_EXCEEDED,
      `Quota exceeded: ${quota}`,
      HttpStatus.FORBIDDEN
    );
  }
}

export class EmailNotVerifiedError extends AppError {
  constructor() {
    super(
      ErrorCode.EMAIL_NOT_VERIFIED,
      'Please verify your email address',
      HttpStatus.FORBIDDEN
    );
  }
}

/**
 * Error handler middleware factory
 */
export function handleError(error: Error): ErrorResponse {
  if (error instanceof AppError) {
    return error.toJSON();
  }

  // Unknown errors
  return {
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: process.env.NODE_ENV === 'development'
        ? error.message
        : 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && {
        stack: error.stack,
      }),
    },
    timestamp: new Date().toISOString(),
    path: '',
  };
}
