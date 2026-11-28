import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { CreatorService } from './creator.service';
import { PayoutsService } from './payouts.service';
import { ProfileService } from './profile.service';
import {
  BODY_MAX,
  BODY_MIN,
  EARNING_HOLD_DAYS,
  FEE_MAX,
  FEE_MIN,
  MAX_PROOFS,
  MIN_PROOFS,
  PAYOUT_MIN,
  PRICE_MAX,
  PRICE_MIN,
  PROMPT_MODELS,
  TITLE_MAX,
  TITLE_MIN,
} from './rules';

const periodQuery = z.object({ period: z.enum(['7d', '30d', 'all']).default('30d') });
const payoutBody = z.object({ amount: z.number().int().positive() });

@Controller('creator')
export class CreatorController {
  constructor(
    @Inject(CreatorService) private readonly creators: CreatorService,
    @Inject(PayoutsService) private readonly payouts: PayoutsService,
  ) {}

  /** Public: limits + model list for the "Prompt joylash" form. */
  @Get('config')
  config() {
    return {
      models: PROMPT_MODELS,
      limits: { TITLE_MIN, TITLE_MAX, BODY_MIN, BODY_MAX, MIN_PROOFS, MAX_PROOFS, PRICE_MIN, PRICE_MAX, FEE_MIN, FEE_MAX, PAYOUT_MIN, EARNING_HOLD_DAYS },
      shares: { platform: 80, ownLink: 95 },
    };
  }

  @Get('me') @UseGuards(AuthGuard)
  async me(@CurrentUser() userId: string) {
    return { creator: await this.creators.getProfile(userId) };
  }

  @Post('apply') @UseGuards(AuthGuard) @HttpCode(200)
  async apply(@CurrentUser() userId: string, @Body() body: unknown) {
    return { creator: await this.creators.apply(userId, body) };
  }

  @Patch('payout-method') @UseGuards(AuthGuard)
  async payoutMethod(@CurrentUser() userId: string, @Body() body: unknown) {
    return { creator: await this.creators.updatePayoutMethod(userId, body) };
  }

  @Get('prompts') @UseGuards(AuthGuard)
  async prompts(@CurrentUser() userId: string) {
    return { items: await this.creators.listMine(userId) };
  }

  @Get('prompts/:id') @UseGuards(AuthGuard)
  prompt(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.creators.getMine(userId, id);
  }

  @Post('prompts') @UseGuards(AuthGuard)
  submit(@CurrentUser() userId: string, @Body() body: unknown) {
    return this.creators.submit(userId, body);
  }

  @Patch('prompts/:id') @UseGuards(AuthGuard)
  edit(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: unknown) {
    return this.creators.update(userId, id, body);
  }

  @Get('earnings') @UseGuards(AuthGuard)
  earnings(@CurrentUser() userId: string, @Query(new ZodPipe(periodQuery)) q: z.infer<typeof periodQuery>) {
    return this.creators.earnings(userId, q.period);
  }

  @Get('payouts') @UseGuards(AuthGuard)
  async listPayouts(@CurrentUser() userId: string) {
    const [list, earnings, creator] = await Promise.all([
      this.payouts.list(userId),
      this.creators.earnings(userId, '7d'),
      this.creators.getProfile(userId),
    ]);
    return {
      ...list,
      available: earnings.available,
      pending: earnings.pending,
      min: PAYOUT_MIN,
      payout: creator?.payout ?? null,
      payoutMethod: creator?.payoutMethod ?? null,
    };
  }

  @Post('payouts') @UseGuards(AuthGuard)
  requestPayout(@CurrentUser() userId: string, @Body(new ZodPipe(payoutBody)) body: z.infer<typeof payoutBody>) {
    return this.payouts.request(userId, body.amount);
  }
}

@Controller()
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(@Inject(ProfileService) private readonly profile: ProfileService) {}

  @Get('profile')
  summary(@CurrentUser() userId: string) {
    return this.profile.summary(userId);
  }

  @Get('settings')
  settings(@CurrentUser() userId: string) {
    return this.profile.getSettings(userId);
  }

  @Patch('settings')
  updateSettings(@CurrentUser() userId: string, @Body() body: unknown) {
    return this.profile.updateSettings(userId, body);
  }

  /** Body `{ confirm: true }` to avoid accidental calls. */
  @Post('settings/delete-account') @HttpCode(200)
  deleteAccount(@CurrentUser() userId: string, @Body(new ZodPipe(z.object({ confirm: z.literal(true) }))) _body: { confirm: true }) {
    return this.profile.deleteAccount(userId);
  }

  @Post('support')
  support(@CurrentUser() userId: string, @Body() body: unknown) {
    return this.profile.support(userId, body);
  }
}
