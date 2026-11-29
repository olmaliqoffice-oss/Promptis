import { Module } from '@nestjs/common';
import { CreatorModule } from '../creator/creator.module';
import { AdminActionsService } from './admin-actions.service';
import { AdminInsightsService } from './admin-insights.service';
import { AdminMetricsService } from './admin-metrics.service';
import { AdminQueriesService } from './admin-queries.service';
import { AdminController } from './admin.controller';

/**
 * Role-gated admin API (wave 3). `AdminActionsService` is exported: the AI office's approvals call
 * `execute(action, targetId, payload, actor)` so dashboard and agents share rules + audit.
 */
@Module({
  imports: [CreatorModule],
  controllers: [AdminController],
  providers: [AdminActionsService, AdminMetricsService, AdminInsightsService, AdminQueriesService],
  exports: [AdminActionsService],
})
export class AdminModule {}
