import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { AiProviderError, AiRefusalError } from '../ai/types';
import { HoldNotFoundError, HoldStateError, InsufficientFundsError } from '../wallet/wallet.errors';

/**
 * Every error response has this shape:
 *   { statusCode: 402, code: "INSUFFICIENT_FUNDS", message: "Insufficient funds", details?: ... }
 * `code` is a stable UPPER_SNAKE identifier the web app can switch on; `message` is for logs/devs.
 */
export interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

/** Throw from domain code for a deliberate, client-visible error. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static badRequest(code: string, message: string, details?: unknown) {
    return new AppError(400, code, message, details);
  }
  static forbidden(code = 'FORBIDDEN', message = 'Forbidden') {
    return new AppError(403, code, message);
  }
  static notFound(code = 'NOT_FOUND', message = 'Not found') {
    return new AppError(404, code, message);
  }
  static conflict(code: string, message: string, details?: unknown) {
    return new AppError(409, code, message, details);
  }
  static tooMany(code = 'LIMIT_REACHED', message = 'Limit reached', details?: unknown) {
    return new AppError(429, code, message, details);
  }
}

const STATUS_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  402: 'PAYMENT_REQUIRED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'UNPROCESSABLE',
  429: 'TOO_MANY_REQUESTS',
};

export function toErrorBody(err: unknown): ErrorBody {
  if (err instanceof AppError) {
    return { statusCode: err.status, code: err.code, message: err.message, ...(err.details !== undefined ? { details: err.details } : {}) };
  }
  if (err instanceof InsufficientFundsError) return { statusCode: 402, code: err.code, message: err.message };
  if (err instanceof HoldNotFoundError) return { statusCode: 404, code: err.code, message: err.message };
  if (err instanceof HoldStateError) return { statusCode: 409, code: err.code, message: err.message };
  if (err instanceof AiProviderError) {
    return { statusCode: 502, code: 'AI_UNAVAILABLE', message: "AI hozir band, birozdan keyin qayta urinib ko'ring" };
  }
  if (err instanceof AiRefusalError) {
    return { statusCode: 422, code: 'AI_REFUSED', message: "AI bu so'rovni bajara olmadi, matnni o'zgartirib ko'ring" };
  }
  if (err instanceof ZodError) {
    return { statusCode: 400, code: 'VALIDATION', message: 'Invalid request', details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) };
  }
  if (err instanceof HttpException) {
    const status = err.getStatus();
    const res = err.getResponse();
    let message = err.message;
    let code = STATUS_CODES[status] ?? (status >= 500 ? 'INTERNAL' : 'ERROR');
    let details: unknown;
    if (typeof res === 'object' && res !== null) {
      const r = res as Record<string, unknown>;
      if (typeof r.code === 'string') code = r.code;
      if (typeof r.message === 'string') message = r.message;
      else if (Array.isArray(r.message)) message = r.message.join('; ');
      if (r.details !== undefined) details = r.details;
    }
    return { statusCode: status, code, message, ...(details !== undefined ? { details } : {}) };
  }
  return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, code: 'INTERNAL', message: 'Internal server error' };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const body = toErrorBody(exception);
    if (body.statusCode >= 500) {
      // Message only (no stack, no request data) so secrets/PII never reach logs.
      this.logger.error(exception instanceof Error ? `${exception.name}: ${exception.message}` : 'Unknown error');
    }
    if (res.headersSent) return;
    res.status(body.statusCode).json(body);
  }
}
