import { Body, Controller, Headers, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { AppError } from '../common/errors';
import { CONFIG, type Config } from '../config';
import { handleClick } from './click';
import { handlePayme } from './payme';
import { PaymentsService } from './payments.service';

/** Provider callbacks (no JWT: each provider authenticates with its own signature / Basic key). */
@Controller('payments')
export class PaymentsController {
  constructor(
    @Inject(PaymentsService) private readonly payments: PaymentsService,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  @Post(':provider/webhook')
  @HttpCode(200)
  webhook(@Param('provider') provider: string, @Headers('authorization') auth: string | undefined, @Body() body: Record<string, unknown> | undefined) {
    const b = body ?? {};
    if (provider === 'click') {
      const form = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v == null ? undefined : String(v)]));
      return handleClick(this.payments, this.config, form);
    }
    if (provider === 'payme') return handlePayme(this.payments, this.config, auth, b);
    throw AppError.notFound('PROVIDER_NOT_FOUND', 'Unknown payment provider');
  }
}
