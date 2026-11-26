import { Controller, Delete, Get, HttpCode, Inject, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { HomeService, type HomeDTO } from './home.service';
import { SearchService, type SearchDTO } from './search.service';

const searchQuery = z.object({ q: z.string().max(100).default('') });

@Controller()
export class SearchController {
  constructor(
    @Inject(SearchService) private readonly search: SearchService,
    @Inject(HomeService) private readonly homeService: HomeService,
  ) {}

  /** Home feed: for-you, trending, new templates, seasonal collection, greeting. Guests OK. */
  @Get('home')
  @UseGuards(OptionalAuthGuard)
  home(@CurrentUser() userId: string | undefined): Promise<HomeDTO> {
    return this.homeService.home(userId);
  }

  /** Prompts / templates / creators + recent (authed) and popular queries. Empty q = just the lists. */
  @Get('search')
  @UseGuards(OptionalAuthGuard)
  find(@CurrentUser() userId: string | undefined, @Query(new ZodPipe(searchQuery)) q: z.infer<typeof searchQuery>): Promise<SearchDTO> {
    return this.search.search(userId, q.q);
  }

  /** "Tozalash" on recent searches. */
  @Delete('search/recent')
  @UseGuards(AuthGuard)
  @HttpCode(204)
  async clear(@CurrentUser() userId: string): Promise<void> {
    await this.search.clearRecent(userId);
  }
}
