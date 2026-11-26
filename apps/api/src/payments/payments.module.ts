import { Module } from '@nestjs/common';

/**
 * Payment providers (stars, click, payme, test) + webhooks (wave 2: wallet agent).
 * Owned by the domain agent: add controllers/providers here; do not edit app.module.ts.
 */
@Module({
  controllers: [],
  providers: [],
})
export class PaymentsModule {}
