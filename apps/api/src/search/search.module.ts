import { Module } from '@nestjs/common';
import { HomeService } from './home.service';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

/** GET /home (feed), GET /search, DELETE /search/recent. Read-only over prompts/templates/creators. */
@Module({
  controllers: [SearchController],
  providers: [SearchService, HomeService],
})
export class SearchModule {}
