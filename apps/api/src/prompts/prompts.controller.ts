import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { CommentsService } from './comments.service';
import {
  commentBody,
  commentsQuery,
  listQuery,
  purchaseBody,
  ratingBody,
  relatedQuery,
  reportBody,
  type CommentBody,
  type ListQuery,
} from './prompts.dto';
import { PromptsService } from './prompts.service';
import { PurchaseService } from './purchase.service';

const pageQuery = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

@Controller('prompts')
export class PromptsController {
  constructor(
    @Inject(PromptsService) private readonly prompts: PromptsService,
    @Inject(PurchaseService) private readonly purchases: PurchaseService,
    @Inject(CommentsService) private readonly commentsSvc: CommentsService,
  ) {}

  /** `GET /prompts?tab=free|market&sort=&q=&type=&model=&niche=&price=&rating=&inPromtis=&proven=&cursor=&limit=` */
  @Get()
  @UseGuards(OptionalAuthGuard)
  list(@Query(new ZodPipe(listQuery)) q: ListQuery, @CurrentUser() userId: string | undefined) {
    return this.prompts.list(q, userId);
  }

  @Get('facets')
  facets() {
    return this.prompts.facets();
  }

  @Get('saved')
  @UseGuards(AuthGuard)
  saved(@Query(new ZodPipe(pageQuery)) q: z.infer<typeof pageQuery>, @CurrentUser() userId: string) {
    return this.prompts.savedList(userId, q.limit, q.cursor);
  }

  @Get('purchased')
  @UseGuards(AuthGuard)
  purchased(@Query(new ZodPipe(pageQuery)) q: z.infer<typeof pageQuery>, @CurrentUser() userId: string) {
    return this.prompts.purchasedList(userId, q.limit, q.cursor);
  }

  @Post('comments/:commentId/report')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  reportComment(
    @Param('commentId', new ParseUUIDPipe()) commentId: string,
    @CurrentUser() userId: string,
    @Body(new ZodPipe(reportBody)) b: z.infer<typeof reportBody>,
  ) {
    return this.commentsSvc.reportComment(commentId, userId, b.reason, b.details);
  }

  /** `:id` is the prompt uuid or its slug */
  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  detail(@Param('id') id: string, @CurrentUser() userId: string | undefined) {
    return this.prompts.detail(id, userId);
  }

  @Post(':id/copy')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  copy(@Param('id') id: string, @CurrentUser() userId: string) {
    return this.prompts.copy(id, userId);
  }

  @Post(':id/save')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  save(@Param('id') id: string, @CurrentUser() userId: string) {
    return this.prompts.save(id, userId, true);
  }

  @Delete(':id/save')
  @UseGuards(AuthGuard)
  unsave(@Param('id') id: string, @CurrentUser() userId: string) {
    return this.prompts.save(id, userId, false);
  }

  /** Idempotent: buying again returns the existing purchase. 402 INSUFFICIENT_FUNDS when cash credits are short. */
  @Post(':id/purchase')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  purchase(@Param('id') id: string, @CurrentUser() userId: string, @Body(new ZodPipe(purchaseBody)) b: z.infer<typeof purchaseBody>) {
    return this.purchases.purchase(id, userId, b.ref);
  }

  @Get(':id/comments')
  @UseGuards(OptionalAuthGuard)
  comments(@Param('id') id: string, @CurrentUser() userId: string | undefined, @Query(new ZodPipe(commentsQuery)) q: z.infer<typeof commentsQuery>) {
    return this.commentsSvc.list(id, userId, q.kind, q.limit, q.cursor);
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard)
  createComment(@Param('id') id: string, @CurrentUser() userId: string, @Body(new ZodPipe(commentBody)) b: CommentBody) {
    return this.commentsSvc.create(id, userId, b);
  }

  @Post(':id/rating')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  rate(@Param('id') id: string, @CurrentUser() userId: string, @Body(new ZodPipe(ratingBody)) b: z.infer<typeof ratingBody>) {
    return this.commentsSvc.rate(id, userId, b.stars);
  }

  @Post(':id/report')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  report(@Param('id') id: string, @CurrentUser() userId: string, @Body(new ZodPipe(reportBody)) b: z.infer<typeof reportBody>) {
    return this.commentsSvc.reportPrompt(id, userId, b.reason, b.details);
  }

  @Get(':id/similar')
  @UseGuards(OptionalAuthGuard)
  similar(@Param('id') id: string, @CurrentUser() userId: string | undefined, @Query(new ZodPipe(relatedQuery)) q: z.infer<typeof relatedQuery>) {
    return this.prompts.similar(id, q.limit, userId);
  }

  @Get(':id/author-prompts')
  @UseGuards(OptionalAuthGuard)
  authorPrompts(@Param('id') id: string, @CurrentUser() userId: string | undefined, @Query(new ZodPipe(relatedQuery)) q: z.infer<typeof relatedQuery>) {
    return this.prompts.authorPrompts(id, q.limit, userId);
  }
}
