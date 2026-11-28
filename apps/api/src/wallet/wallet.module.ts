import { Module } from '@nestjs/common';
import { PaymentsModule } from '../payments/payments.module';
import { WalletController } from './wallet.controller';
import { WalletQueries } from './wallet.queries';

/**
 * Wallet HTTP API: balance, transactions, packages/plans, checkout, promo codes, referral.
 * WalletService itself is global (CoreModule).
 */
@Module({
  imports: [PaymentsModule],
  controllers: [WalletController],
  providers: [WalletQueries],
  exports: [WalletQueries],
})
export class WalletModule {}
