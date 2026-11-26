import { Module } from '@nestjs/common';
import { MeController } from './me.controller';

/** Current user: GET /me (+ PATCH /me, onboarding — wave 2: onboarding agent). */
@Module({
  controllers: [MeController],
  providers: [],
})
export class MeModule {}
