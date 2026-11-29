import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AdminModule } from './admin/admin.module';
import { AgentsModule } from './agents/agents.module';
import { AiModule } from './ai/ai.module';
import { AssistantModule } from './assistant/assistant.module';
import { AuthModule } from './auth/auth.module';
import { AllExceptionsFilter } from './common/errors';
import { NulByteGuard } from './common/nullbyte.guard';
import type { Config } from './config';
import type { AppOptions } from './core/app-options';
import { CoreModule } from './core/core.module';
import { CreatorModule } from './creator/creator.module';
import type { Db } from './db/client';
import { JobsModule } from './jobs/jobs.module';
import { MeModule } from './me/me.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PaymentsModule } from './payments/payments.module';
import { PromptsModule } from './prompts/prompts.module';
import { SearchModule } from './search/search.module';
import { StorageModule } from './storage/storage.module';
import { StudioModule } from './studio/studio.module';
import { TelegramModule } from './telegram/telegram.module';
import { WalletModule } from './wallet/wallet.module';

export type { AppOptions } from './core/app-options';

/**
 * Root module. Shared file owned by the backend foundation — domain agents only edit inside
 * their own `src/<domain>/` folder (all domain modules are already registered here).
 */
@Module({})
export class AppModule {
  static forRoot(config: Config, db: Db, opts: AppOptions = {}): DynamicModule {
    return {
      module: AppModule,
      imports: [
        CoreModule.forRoot(config, db, opts),
        JobsModule,
        StorageModule,
        AiModule,
        AuthModule,
        NotificationsModule,
        MeModule,
        SearchModule,
        PromptsModule,
        StudioModule,
        AssistantModule,
        WalletModule,
        PaymentsModule,
        TelegramModule,
        CreatorModule,
        AdminModule,
        AgentsModule,
      ],
      providers: [
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
        { provide: APP_GUARD, useClass: NulByteGuard },
      ],
    };
  }
}
