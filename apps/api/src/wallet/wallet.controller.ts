import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { PAYMENT_PROVIDERS } from '../db/schema/enums';
import { PaymentsService } from '../payments/payments.service';
import { WalletQueries } from './wallet.queries';

const txQuery = z.object({
  type: z.enum(['all', 'in', 'out']).default('all'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  before: z.iso.datetime({ offset: true }).optional(),
});
const promoBody = z.object({ code: z.string().trim().min(1).max(40) });
const checkoutBody = z
  .object({
    packageId: z.string().min(1).max(64).optional(),
    planId: z.string().min(1).max(64).optional(),
    billing: z.enum(['monthly', 'yearly']).default('monthly'),
    provider: z.enum(PAYMENT_PROVIDERS),
  })
  .refine((b) => !!b.packageId !== !!b.planId, { message: 'Give exactly one of packageId or planId' });

@Controller('wallet')
export class WalletController {
  constructor(
    @Inject(WalletQueries) private readonly queries: WalletQueries,
    @Inject(PaymentsService) private readonly payments: PaymentsService,
  ) {}

  /** `{ balance: {cash,bonus,reserved,available}, plan }` */
  @Get()
  @UseGuards(AuthGuard)
  summary(@CurrentUser() userId: string) {
    return this.queries.summary(userId);
  }

  @Get('transactions')
  @UseGuards(AuthGuard)
  transactions(@CurrentUser() userId: string, @Query(new ZodPipe(txQuery)) q: z.infer<typeof txQuery>) {
    return this.queries.transactions(userId, { type: q.type, limit: q.limit, before: q.before ? new Date(q.before) : undefined });
  }

  /** Public catalog: packages + which providers are enabled. */
  @Get('packages')
  packages() {
    return this.payments.listPackages();
  }

  /** Public catalog; `current` is filled for signed-in users. */
  @Get('plans')
  @UseGuards(OptionalAuthGuard)
  plans(@CurrentUser() userId: string | undefined) {
    return this.payments.listPlans(userId);
  }

  @Post('checkout')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  checkout(@CurrentUser() userId: string, @Body(new ZodPipe(checkoutBody)) body: z.infer<typeof checkoutBody>) {
    return this.payments.checkout(userId, body);
  }

  /** Poll after redirecting back from Click/Payme or closing a Stars invoice. */
  @Get('payments/:id')
  @UseGuards(AuthGuard)
  payment(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.payments.getPayment(userId, id);
  }

  @Post('promo')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  promo(@CurrentUser() userId: string, @Body(new ZodPipe(promoBody)) body: z.infer<typeof promoBody>) {
    return this.queries.redeemPromo(userId, body.code);
  }

  @Get('referral')
  @UseGuards(AuthGuard)
  referral(@CurrentUser() userId: string) {
    return this.queries.referral(userId);
  }
}
