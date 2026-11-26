import { Inject, Module, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { APP_OPTIONS, type AppOptions } from '../core/app-options';
import { JobQueue } from './jobs.service';

/**
 * Starts/stops the worker with the app when AppModule.forRoot(..., { worker: true }).
 * JobQueue itself is provided globally by CoreModule; domains call
 * `jobs.registerHandler(type, fn)` in their own onModuleInit (which runs before bootstrap).
 */
@Module({})
export class JobsModule implements OnApplicationBootstrap, OnApplicationShutdown {
  constructor(
    @Inject(JobQueue) private readonly queue: JobQueue,
    @Inject(APP_OPTIONS) private readonly opts: AppOptions,
  ) {}

  onApplicationBootstrap(): void {
    if (this.opts.worker) this.queue.start();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.queue.stop();
  }
}
