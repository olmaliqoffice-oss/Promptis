import { Inject, Module, type OnApplicationBootstrap, type OnApplicationShutdown, type OnModuleInit } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { APP_OPTIONS, type AppOptions } from '../core/app-options';
import { JobQueue } from '../jobs/jobs.service';
import { AGENT_RUN_JOB, AgentsService, type AgentRunPayload } from './agents.service';
import { AgentsController } from './agents.controller';

/** AI office agents: seed, runner (`agent.run` job), minute scheduler, secretary, approvals, /admin/office|agents|approvals routes. */
@Module({
  imports: [AdminModule],
  controllers: [AgentsController],
  providers: [AgentsService],
  exports: [AgentsService],
})
export class AgentsModule implements OnModuleInit, OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | undefined;

  constructor(
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(AgentsService) private readonly agents: AgentsService,
    @Inject(APP_OPTIONS) private readonly opts: AppOptions,
  ) {}

  onModuleInit(): void {
    this.jobs.registerHandler<AgentRunPayload>(AGENT_RUN_JOB, async (p) => {
      await this.agents.run(p.agentKey, p.trigger ?? 'schedule');
    });
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.agents.seed();
    if (this.opts.worker) {
      this.timer = setInterval(() => void this.agents.enqueueDue().catch(() => undefined), 60_000);
      this.timer.unref();
    }
  }

  onApplicationShutdown(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
