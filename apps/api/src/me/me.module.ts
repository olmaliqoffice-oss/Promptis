import { Module } from '@nestjs/common';
import { MeController } from './me.controller';
import { MeService } from './me.service';

/** Current user: GET/PATCH /me, POST /me/onboarding/complete. */
@Module({
  controllers: [MeController],
  providers: [MeService],
})
export class MeModule {}
