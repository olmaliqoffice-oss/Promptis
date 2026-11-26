import { Module } from '@nestjs/common';

/**
 * AI gateway. AiService is provided globally by CoreModule; this module hosts AI-related endpoints if ever needed.
 * Owned by the domain agent: add controllers/providers here; do not edit app.module.ts.
 */
@Module({
  controllers: [],
  providers: [],
})
export class AiModule {}
