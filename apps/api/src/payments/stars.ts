import { Inject, Injectable, Logger } from '@nestjs/common';
import { t } from '@promtis/core';
import { AppError } from '../common/errors';
import type { TgUpdate } from '../telegram/bot-api';
import { TelegramService } from '../telegram/telegram.service';
import { PaymentsService } from './payments.service';

/** Telegram Stars: `pre_checkout_query` validation and `successful_payment` settlement. */
@Injectable()
export class StarsPayments {
  private readonly logger = new Logger('Stars');

  constructor(
    @Inject(PaymentsService) private readonly payments: PaymentsService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
  ) {}

  /** Returns true when the update was a payment update (handled). */
  async handle(u: TgUpdate): Promise<boolean> {
    const q = u.pre_checkout_query;
    if (q) {
      const ok = await this.payments.starsPaymentIsPayable(q.invoice_payload, q.currency, q.total_amount);
      await this.telegram.answerPreCheckoutQuery(q.id, ok, ok ? undefined : t('uz-Latn', 'wallet.bot.preCheckoutFail'));
      return true;
    }
    const sp = u.message?.successful_payment;
    if (sp) {
      try {
        await this.payments.markPaid(sp.invoice_payload, {
          externalId: `stars:${sp.telegram_payment_charge_id}`,
          expect: { amount: sp.total_amount, currency: sp.currency },
          metaPatch: { telegramChargeId: sp.telegram_payment_charge_id },
        });
      } catch (e) {
        // Money moved on Telegram's side but we cannot apply it: log loudly for a manual refund.
        if (e instanceof AppError) this.logger.error(`Stars payment ${sp.telegram_payment_charge_id} not applied: ${e.code}`);
        else throw e;
      }
      return true;
    }
    return false;
  }
}
