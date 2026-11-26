import { Module, type DynamicModule } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { createAiProviders } from '../ai/registry';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { JobQueue } from '../jobs/jobs.service';
import { StorageService } from '../storage/storage.service';
import { WalletService } from '../wallet/wallet.service';
import { APP_OPTIONS, type AppOptions } from './app-options';

/**
 * Global infrastructure: every domain module can inject these without importing anything:
 *   @Inject(CONFIG) Config, @Inject(DB) Db, WalletService, AiService, JobQueue, StorageService,
 *   AuthGuard, OptionalAuthGuard, RolesGuard.
 */
@Module({})
export class CoreModule {
  static forRoot(config: Config, db: Db, opts: AppOptions = {}): DynamicModule {
    const providers = [
      { provide: CONFIG, useValue: config },
      { provide: DB, useValue: db },
      { provide: APP_OPTIONS, useValue: opts },
      { provide: WalletService, useValue: new WalletService(db) },
      { provide: AiService, useValue: new AiService(db, opts.ai ?? createAiProviders(config, { forceMock: opts.mockAi })) },
      { provide: JobQueue, useValue: new JobQueue(db, opts.jobs) },
      { provide: StorageService, useValue: new StorageService(config.filesDir, config.publicApiUrl) },
      AuthGuard,
      OptionalAuthGuard,
      RolesGuard,
    ];
    return {
      module: CoreModule,
      global: true,
      providers,
      exports: [CONFIG, DB, APP_OPTIONS, WalletService, AiService, JobQueue, StorageService, AuthGuard, OptionalAuthGuard, RolesGuard],
    };
  }
}
