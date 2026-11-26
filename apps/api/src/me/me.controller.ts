import { Body, Controller, Get, HttpCode, Inject, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import type { Balance } from '../wallet/wallet.service';
import { MeService, patchMeBody, type MeUser, type PatchMeBody } from './me.service';

@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(MeService) private readonly me: MeService) {}

  @Get()
  get(@CurrentUser() userId: string): Promise<{ user: MeUser; balance: Balance }> {
    return this.me.me(userId);
  }

  /** locale / displayName / persona / niches. Returns the updated user. */
  @Patch()
  patch(@CurrentUser() userId: string, @Body(new ZodPipe(patchMeBody)) body: PatchMeBody): Promise<{ user: MeUser }> {
    return this.me.patch(userId, body);
  }

  /** Marks onboarding done; `welcomeBonus` is what the ledger really granted (gift screen number). */
  @Post('onboarding/complete')
  @HttpCode(200)
  complete(@CurrentUser() userId: string): Promise<{ user: MeUser; balance: Balance; welcomeBonus: number }> {
    return this.me.completeOnboarding(userId);
  }
}
