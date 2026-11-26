import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { WELCOME_BONUS_CREDITS, resolveLocale } from '@promtis/core';
import { CONFIG, devLoginAllowed, type Config } from '../config';
import { DB } from '../db/db.token';
import type { Db } from '../db/client';
import { authIdentities, users } from '../db/schema';
import { WalletService, type Balance } from '../wallet/wallet.service';
import { signToken } from './jwt';
import { loadPublicUser, type PublicUser } from './public-user';
import { InvalidInitDataError, validateInitData } from './telegram-init-data';

class IdentityRaceError extends Error {}

export interface LoginResult {
  token: string;
  user: PublicUser;
  balance: Balance;
}

interface NewUserInfo {
  locale: string;
  displayName?: string;
  /** another user's referral code (invite link `?ref=`) */
  ref?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(WalletService) private readonly wallet: WalletService,
  ) {}

  async loginWithTelegram(initData: string, ref?: string): Promise<LoginResult> {
    let tg;
    try {
      tg = validateInitData(initData, this.config.telegramBotToken, Math.floor(Date.now() / 1000));
    } catch (e) {
      if (e instanceof InvalidInitDataError) throw new UnauthorizedException();
      throw e;
    }
    return this.login('telegram', tg.telegramId, {
      locale: resolveLocale(tg.languageCode),
      displayName: tg.firstName || tg.username,
      ref,
    });
  }

  /** Dev-only login (DEV_LOGIN=1 and NODE_ENV!=production); 404 otherwise. */
  async loginDev(name?: string, ref?: string): Promise<LoginResult> {
    if (!devLoginAllowed(this.config)) throw new NotFoundException();
    const displayName = (name?.trim() || 'Demo').slice(0, 60);
    const providerUserId = displayName.toLowerCase().replace(/\s+/g, ' ');
    return this.login('dev', providerUserId, { locale: 'uz-Latn', displayName, ref });
  }

  private async login(provider: string, providerUserId: string, info: NewUserInfo): Promise<LoginResult> {
    const userId = (await this.findUserId(provider, providerUserId)) ?? (await this.createUser(provider, providerUserId, info));
    // Idempotent by key, so re-running (retry, crash between create and grant, concurrent login) is safe.
    await this.wallet.grant(userId, WELCOME_BONUS_CREDITS, 'bonus', 'welcome', `welcome:${provider}:${providerUserId}`);
    const user = await loadPublicUser(this.db, userId);
    if (!user) throw new UnauthorizedException();
    return {
      token: await signToken(userId, this.config.jwtSecret),
      user,
      balance: await this.wallet.getBalance(userId),
    };
  }

  private async findUserId(provider: string, providerUserId: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ id: authIdentities.userId })
      .from(authIdentities)
      .where(and(eq(authIdentities.provider, provider), eq(authIdentities.providerUserId, providerUserId)));
    return row?.id;
  }

  private async createUser(provider: string, providerUserId: string, info: NewUserInfo): Promise<string> {
    const referredBy = info.ref ? await this.findReferrer(info.ref) : undefined;
    try {
      return await this.db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({ locale: info.locale, displayName: info.displayName ?? null, referredBy: referredBy ?? null })
          .returning({ id: users.id });
        const inserted = await tx
          .insert(authIdentities)
          .values({ userId: user!.id, provider, providerUserId })
          .onConflictDoNothing()
          .returning({ id: authIdentities.id });
        // Lost the race to a concurrent first login: roll back our user and use the winner's.
        if (inserted.length === 0) throw new IdentityRaceError();
        return user!.id;
      });
    } catch (e) {
      if (!(e instanceof IdentityRaceError)) throw e;
      const existing = await this.findUserId(provider, providerUserId);
      if (!existing) throw e;
      return existing;
    }
  }

  private async findReferrer(code: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.referralCode, code.trim().toUpperCase()));
    return row?.id;
  }
}
