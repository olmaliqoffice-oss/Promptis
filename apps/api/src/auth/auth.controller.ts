import { BadRequestException, Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { z } from 'zod';
import { AuthService, type LoginResult } from './auth.service';

const refSchema = z.string().trim().min(1).max(32).optional();
const telegramSchema = z.object({ initData: z.string().min(1), ref: refSchema });
const devSchema = z.object({ name: z.string().max(60).optional(), ref: refSchema }).optional();

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('telegram')
  @HttpCode(200)
  telegram(@Body() body: unknown): Promise<LoginResult> {
    const parsed = telegramSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.auth.loginWithTelegram(parsed.data.initData, parsed.data.ref);
  }

  /** Dev login: only when DEV_LOGIN=1 and NODE_ENV != production (404 otherwise). */
  @Post('dev')
  @HttpCode(200)
  dev(@Body() body: unknown): Promise<LoginResult> {
    const parsed = devSchema.safeParse(body ?? undefined);
    if (!parsed.success) throw new BadRequestException();
    return this.auth.loginDev(parsed.data?.name, parsed.data?.ref);
  }
}
