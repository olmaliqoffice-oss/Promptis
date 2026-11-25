import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { WELCOME_BONUS_CREDITS, resolveLocale } from '@promtis/core';
import { CONFIG, type Config } from '../config';
import { DB } from '../db/db.token';
import type { Db } from '../db/client';
import { authIdentities, users } from '../db/schema';
import { WalletService, type Balance } from '../wallet/wallet.service';
import { signToken } from './jwt';
import { InvalidInitDataError, validateInitData } from './telegram-init-data';

class IdentityRaceError extends Error {}

export interface LoginResult {
  token: string;
  user: { id: string; locale: string };
  balance: Balance;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(WalletService) private readonly wallet: WalletService,
  ) {}

  async loginWithTelegram(initData: string): Promise<LoginResult> {
    let tg;
    try {
      tg = validateInitData(initData, this.config.telegramBotToken, Math.floor(Date.now() / 1000));
    } catch (e) {
      if (e instanceof InvalidInitDataError) throw new UnauthorizedException();
      throw e;
    }

    const user = (await this.findUser(tg.telegramId)) ?? (await this.createUser(tg.telegramId, tg.languageCode));
    // Idempotent by key, so re-running (retry, crash between create and grant, concurrent login) is safe.
    await this.wallet.grant(user.id, WELCOME_BONUS_CREDITS, 'bonus', 'welcome', `welcome:telegram:${tg.telegramId}`);

    return {
      token: await signToken(user.id, this.config.jwtSecret),
      user,
      balance: await this.wallet.getBalance(user.id),
    };
  }

  private async findUser(telegramId: string): Promise<{ id: string; locale: string } | undefined> {
    const [row] = await this.db
      .select({ id: users.id, locale: users.locale })
      .from(authIdentities)
      .innerJoin(users, eq(users.id, authIdentities.userId))
      .where(and(eq(authIdentities.provider, 'telegram'), eq(authIdentities.providerUserId, telegramId)));
    return row;
  }

  private async createUser(telegramId: string, languageCode?: string): Promise<{ id: string; locale: string }> {
    try {
      return await this.db.transaction(async (tx) => {
        const [user] = await tx.insert(users).values({ locale: resolveLocale(languageCode) }).returning();
        const inserted = await tx
          .insert(authIdentities)
          .values({ userId: user!.id, provider: 'telegram', providerUserId: telegramId })
          .onConflictDoNothing()
          .returning({ id: authIdentities.id });
        // Lost the race to a concurrent first login: roll back our user and use the winner's.
        if (inserted.length === 0) throw new IdentityRaceError();
        return { id: user!.id, locale: user!.locale };
      });
    } catch (e) {
      if (!(e instanceof IdentityRaceError)) throw e;
      const existing = await this.findUser(telegramId);
      if (!existing) throw e;
      return existing;
    }
  }
}
