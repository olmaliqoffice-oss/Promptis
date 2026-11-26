import { Module } from '@nestjs/common';

/**
 * Role-gated admin API (wave 3: admin agent). Use @UseGuards(RolesGuard) @Roles('admin').
 * Owned by the domain agent: add controllers/providers here; do not edit app.module.ts.
 */
@Module({
  controllers: [],
  providers: [],
})
export class AdminModule {}
