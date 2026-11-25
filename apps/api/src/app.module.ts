import { Module, type DynamicModule } from '@nestjs/common';
import { AuthController } from './auth/auth.controller';
import { AuthGuard } from './auth/auth.guard';
import { AuthService } from './auth/auth.service';
import { CONFIG, type Config } from './config';
import type { Db } from './db/client';
import { DB } from './db/db.token';
import { MeController } from './me/me.controller';
import { WalletService } from './wallet/wallet.service';

@Module({})
export class AppModule {
  static forRoot(config: Config, db: Db): DynamicModule {
    return {
      module: AppModule,
      controllers: [AuthController, MeController],
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: DB, useValue: db },
        { provide: WalletService, useFactory: (d: Db) => new WalletService(d), inject: [DB] },
        AuthService,
        AuthGuard,
      ],
    };
  }
}
