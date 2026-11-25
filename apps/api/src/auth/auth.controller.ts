import { BadRequestException, Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { z } from 'zod';
import { AuthService, type LoginResult } from './auth.service';

const bodySchema = z.object({ initData: z.string().min(1) });

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('telegram')
  @HttpCode(200)
  telegram(@Body() body: unknown): Promise<LoginResult> {
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.auth.loginWithTelegram(parsed.data.initData);
  }
}
