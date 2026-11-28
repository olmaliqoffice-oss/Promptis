import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import type { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { catalogQuery, createBody, listQuery, patchBody, rewriteBody } from './studio.dto';
import { StudioService } from './studio.service';

@Controller('studio')
@UseGuards(AuthGuard)
export class StudioController {
  constructor(@Inject(StudioService) private readonly studio: StudioService) {}

  @Get('templates')
  async templates(@Query(new ZodPipe(catalogQuery)) q: z.infer<typeof catalogQuery>) {
    return { items: await this.studio.listTemplates(q.category) };
  }

  @Get('voices')
  async voices(@Query(new ZodPipe(catalogQuery)) q: z.infer<typeof catalogQuery>) {
    return { items: await this.studio.listVoices(q.language) };
  }

  @Get('music')
  async music() {
    return { items: await this.studio.listMusic() };
  }

  /** `{used, limit}` of the free daily script generations. */
  @Get('quota')
  quota(@CurrentUser() userId: string) {
    return this.studio.scriptQuota(userId);
  }

  @Post('projects')
  create(@CurrentUser() userId: string, @Body(new ZodPipe(createBody)) body: z.infer<typeof createBody>) {
    return this.studio.create(userId, body);
  }

  @Get('projects')
  list(@CurrentUser() userId: string, @Query(new ZodPipe(listQuery)) q: z.infer<typeof listQuery>) {
    return this.studio.list(userId, q);
  }

  @Get('projects/:id')
  get(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.get(userId, id);
  }

  @Patch('projects/:id')
  patch(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string, @Body(new ZodPipe(patchBody)) body: z.infer<typeof patchBody>) {
    return this.studio.patch(userId, id, body);
  }

  @Delete('projects/:id')
  @HttpCode(204)
  async remove(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    await this.studio.remove(userId, id);
  }

  @Post('projects/:id/script')
  @HttpCode(200)
  script(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.generateScript(userId, id);
  }

  @Post('projects/:id/scenes/:sceneId/rewrite')
  @HttpCode(200)
  rewrite(
    @CurrentUser() userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('sceneId') sceneId: string,
    @Body(new ZodPipe(rewriteBody)) body: z.infer<typeof rewriteBody>,
  ) {
    return this.studio.rewriteScene(userId, id, sceneId, body.instruction);
  }

  @Get('projects/:id/quote')
  quoteFor(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.quote(userId, id);
  }

  @Post('projects/:id/generate')
  @HttpCode(202)
  generate(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.generate(userId, id);
  }

  @Post('projects/:id/rerender')
  @HttpCode(202)
  rerender(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.rerender(userId, id);
  }

  @Post('projects/:id/regenerate')
  @HttpCode(202)
  regenerate(@CurrentUser() userId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.studio.regenerateFree(userId, id);
  }
}
