import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from './errors';

function hasNul(v: unknown, depth = 0): boolean {
  if (typeof v === 'string') return v.includes('\u0000');
  if (depth > 12 || v === null || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.some((x) => hasNul(x, depth + 1));
  return Object.entries(v as Record<string, unknown>).some(([k, x]) => k.includes('\u0000') || hasNul(x, depth + 1));
}

/** Postgres rejects NUL bytes in text; refuse them in body, query and path params with a clean 400. */
@Injectable()
export class NulByteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ body?: unknown; query?: unknown; params?: unknown }>();
    if (hasNul(req.body) || hasNul(req.query) || hasNul(req.params)) {
      throw AppError.badRequest('VALIDATION', 'Invalid characters in request');
    }
    return true;
  }
}
