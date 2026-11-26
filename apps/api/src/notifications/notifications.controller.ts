import { Body, Controller, Get, HttpCode, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { NotificationsService, type NotificationDTO } from './notifications.service';

const listQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.iso.datetime({ offset: true }).optional(),
});

const readBody = z
  .object({
    ids: z.array(z.uuid()).max(200).optional(),
    all: z.literal(true).optional(),
  })
  .refine((b) => b.all === true || (b.ids !== undefined && b.ids.length > 0), { message: 'ids or all required' });

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(@Inject(NotificationsService) private readonly notifications: NotificationsService) {}

  /** Newest first; the web groups into Bugun / Oldinroq by createdAt. */
  @Get()
  async list(
    @CurrentUser() userId: string,
    @Query(new ZodPipe(listQuery)) q: z.infer<typeof listQuery>,
  ): Promise<{ items: NotificationDTO[]; nextCursor: string | null; unread: number }> {
    const page = await this.notifications.list(userId, { limit: q.limit, before: q.before ? new Date(q.before) : undefined });
    return { ...page, unread: await this.notifications.unreadCount(userId) };
  }

  @Post('read')
  @HttpCode(200)
  async read(
    @CurrentUser() userId: string,
    @Body(new ZodPipe(readBody)) body: z.infer<typeof readBody>,
  ): Promise<{ updated: number; unread: number }> {
    const updated = await this.notifications.markRead(userId, body);
    return { updated, unread: await this.notifications.unreadCount(userId) };
  }
}
