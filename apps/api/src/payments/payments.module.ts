import { Inject, Module, type OnModuleInit } from '@nestjs/common';
import { JobQueue } from '../jobs/jobs.service';
import { TelegramService } from '../telegram/telegram.service';
import { PaymentsController } from './payments.controller';
import { PaymentsService, SUB_GRANT_JOB } from './payments.service';
import { StarsPayments } from './stars';

/** Payment providers (test, Telegram Stars, Click, Payme), webhooks and the monthly subscription grant job. */
@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, StarsPayments],
  exports: [PaymentsService],
})
export class PaymentsModule implements OnModuleInit {
  constructor(
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(PaymentsService) private readonly payments: PaymentsService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
    @Inject(StarsPayments) private readonly stars: StarsPayments,
  ) {}

  onModuleInit(): void {
    this.jobs.registerHandler<{ subscriptionId: string; period: number }>(SUB_GRANT_JOB, async (p) => {
      await this.payments.grantSubscriptionPeriod(p.subscriptionId, p.period);
    });
    this.telegram.onUpdate((u) => this.stars.handle(u));
  }
}
