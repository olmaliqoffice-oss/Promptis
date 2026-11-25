import { Controller, Get, Inject, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { AuthGuard, type AuthedRequest } from '../auth/auth.guard';
import { DB } from '../db/db.token';
import type { Db } from '../db/client';
import { users } from '../db/schema';
import { WalletService, type Balance } from '../wallet/wallet.service';

@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(WalletService) private readonly wallet: WalletService,
  ) {}

  @Get()
  async me(@Req() req: AuthedRequest): Promise<{ user: { id: string; locale: string }; balance: Balance }> {
    const [user] = await this.db
      .select({ id: users.id, locale: users.locale })
      .from(users)
      .where(eq(users.id, req.userId));
    if (!user) throw new UnauthorizedException();
    return { user, balance: await this.wallet.getBalance(user.id) };
  }
}
