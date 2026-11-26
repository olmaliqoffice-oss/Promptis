import { Controller, Get, Inject, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { loadPublicUser, type PublicUser } from '../auth/public-user';
import { CurrentUser } from '../auth/roles';
import { DB } from '../db/db.token';
import type { Db } from '../db/client';
import { WalletService, type Balance } from '../wallet/wallet.service';

@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(WalletService) private readonly wallet: WalletService,
  ) {}

  @Get()
  async me(@CurrentUser() userId: string): Promise<{ user: PublicUser; balance: Balance }> {
    const user = await loadPublicUser(this.db, userId);
    if (!user) throw new UnauthorizedException();
    return { user, balance: await this.wallet.getBalance(user.id) };
  }
}
