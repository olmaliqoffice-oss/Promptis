import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { PromptsController } from './prompts.controller';
import { PromptsService } from './prompts.service';
import { PurchaseService } from './purchase.service';

/**
 * Prompt library, marketplace purchase, comments (moderation + leak check), ratings, reports.
 * Design §5.3. Pure rules live in similarity.ts, rating.ts, moderation.ts.
 */
@Module({
  controllers: [PromptsController],
  providers: [PromptsService, PurchaseService, CommentsService],
  exports: [PromptsService],
})
export class PromptsModule {}
