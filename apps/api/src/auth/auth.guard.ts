import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { Request } from 'express';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { userSettings, users } from '../db/schema';
import { verifyToken } from './jwt';

export type AuthedRequest = Request & { userId: string };
export type MaybeAuthedRequest = Request & { userId?: string };

/** Returns the bearer token, or undefined when the header is absent/malformed. */
export function bearerToken(req: Request): string | undefined {
  const header = req.headers.authorization ?? '';
  const [scheme, token, extra] = header.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token || extra !== undefined) return undefined;
  return token;
}

/** Requires a valid JWT; sets `req.userId`. 401 otherwise. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(DB) private readonly db: Db,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = bearerToken(req);
    if (!token) throw new UnauthorizedException();
    try {
      req.userId = await verifyToken(token, this.config.jwtSecret);
    } catch {
      throw new UnauthorizedException();
    }
    // A still-valid JWT of a deleted (or vanished) account must not work.
    const [row] = await this.db
      .select({ id: users.id, deletedAt: userSettings.deletedAt })
      .from(users)
      .leftJoin(userSettings, eq(userSettings.userId, users.id))
      .where(eq(users.id, req.userId));
    if (!row || row.deletedAt) throw new UnauthorizedException();
    return true;
  }
}

/**
 * Guests allowed. Sets `req.userId` when a valid token is present; an invalid/expired token
 * is treated as a guest (never 401) so public pages keep working with a stale session.
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(@Inject(CONFIG) private readonly config: Config) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<MaybeAuthedRequest>();
    const token = bearerToken(req);
    if (token) {
      try {
        req.userId = await verifyToken(token, this.config.jwtSecret);
      } catch {
        req.userId = undefined;
      }
    }
    return true;
  }
}
