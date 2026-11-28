import { Inject, Module, type OnApplicationBootstrap, type OnModuleInit } from '@nestjs/common';
import { CONFIG, type Config } from '../config';
import { JobQueue } from '../jobs/jobs.service';
import { AssistantController } from './assistant.controller';
import { AssistantService, REMINDER_JOB } from './assistant.service';
import { localDate } from './calendar';

/**
 * AI assistant ("Kontent mashina"): brand profiles + wizard, chat cards with free quota / credits,
 * bridges to the studio and the content calendar, daily plan reminders (jobs queue + notify()).
 */
@Module({
  controllers: [AssistantController],
  providers: [AssistantService],
  exports: [AssistantService],
})
export class AssistantModule implements OnModuleInit, OnApplicationBootstrap {
  constructor(
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(AssistantService) private readonly assistant: AssistantService,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  onModuleInit() {
    this.jobs.registerHandler<{ date?: string }>(REMINDER_JOB, (p) => this.assistant.handleReminderJob(p));
  }

  /** With a worker running, make sure today's sweep exists (it then chains itself day by day). */
  async onApplicationBootstrap() {
    if (this.config.workerEnabled) await this.assistant.scheduleReminder(localDate());
  }
}
