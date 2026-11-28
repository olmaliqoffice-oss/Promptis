import { Module } from '@nestjs/common';
import { StudioController } from './studio.controller';
import { StudioRenderer, StudioRenderService } from './studio.render';
import { StudioService } from './studio.service';

/**
 * Video studio (design §5.4): templates/voices/music catalog, projects (script via AI, quote,
 * generate = reserve + `studio.render` job). `StudioService.create()` is the entry point
 * for other domains ("Videoga aylantirish", "Promtis'da ishlatish").
 */
@Module({
  controllers: [StudioController],
  providers: [StudioService, StudioRenderService, StudioRenderer],
  exports: [StudioService],
})
export class StudioModule {}
