import { Module } from '@nestjs/common';

/**
 * Wallet HTTP API: balance, transactions, checkout, promo codes (wave 2: wallet agent). WalletService itself is global (CoreModule).
 * Owned by the domain agent: add controllers/providers here; do not edit app.module.ts.
 */
@Module({
  controllers: [],
  providers: [],
})
export class WalletModule {}
