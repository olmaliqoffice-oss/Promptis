import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { eq } from 'drizzle-orm';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { userSettings, users, type UserRole } from '../db/schema';
import { bearerToken, type MaybeAuthedRequest } from './auth.guard';
import { verifyToken } from './jwt';

export const ROLES_KEY = 'promtis:roles';

/**
 * `@Roles('admin')` / `@Roles('moderator', 'admin')` + `@UseGuards(RolesGuard)`.
 * RolesGuard authenticates too (no separate AuthGuard needed). Role is read from the DB on
 * every request, so promotions/demotions take effect immediately.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(DB) private readonly db: Db,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<MaybeAuthedRequest & { userRole?: UserRole }>();
    const token = bearerToken(req);
    if (!token) throw new UnauthorizedException();
    let userId: string;
    try {
      userId = await verifyToken(token, this.config.jwtSecret);
    } catch {
      throw new UnauthorizedException();
    }
    const [row] = await this.db
      .select({ role: users.role, deletedAt: userSettings.deletedAt })
      .from(users)
      .leftJoin(userSettings, eq(userSettings.userId, users.id))
      .where(eq(users.id, userId));
    if (!row || row.deletedAt) throw new UnauthorizedException();
    req.userId = userId;
    req.userRole = row.role;
    const required =
      this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [context.getHandler(), context.getClass()]) ?? [];
    if (required.length > 0 && !required.includes(row.role)) throw new ForbiddenException();
    return true;
  }
}

/**
 * The authenticated user id. Under AuthGuard/RolesGuard it is always a string; under
 * OptionalAuthGuard type the parameter as `string | undefined`.
 */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): string | undefined => {
  return ctx.switchToHttp().getRequest<MaybeAuthedRequest>().userId;
});
