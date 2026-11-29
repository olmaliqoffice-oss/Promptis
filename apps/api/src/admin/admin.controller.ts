import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser, Roles, RolesGuard } from '../auth/roles';
import { AppError } from '../common/errors';
import { ZodPipe } from '../common/zod';
import { AdminActionsService, type AdminAction } from './admin-actions.service';
import { AdminInsightsService } from './admin-insights.service';
import { AdminMetricsService } from './admin-metrics.service';
import { AdminQueriesService, CATALOG_KINDS, type CatalogKind } from './admin-queries.service';

const limitQ = z.coerce.number().int().min(1).max(200).default(50);
const metricsQuery = z.object({ range: z.enum(['today', '7d', '30d']).default('today') });
const usersQuery = z.object({ q: z.string().max(100).optional(), limit: limitQ });
const listQuery = z.object({ status: z.string().max(20).optional(), limit: limitQ });
const auditQuery = z.object({ cursor: z.string().max(100).optional(), limit: limitQ });
const creditBody = z.object({ amount: z.number().int().refine((n) => n !== 0), reason: z.string().trim().min(3).max(300), requestId: z.string().max(100).optional(), pot: z.enum(['bonus', 'cash']).optional() });
const reasonBody = z.object({ reason: z.string().trim().min(3).max(300).optional() });
const reasonReq = z.object({ reason: z.string().trim().min(3).max(300) });
const modParam = z.object({ type: z.enum(['prompt', 'comment', 'report']), op: z.enum(['approve', 'reject', 'hide']) });
const kindParam = z.enum(CATALOG_KINDS);
const catalogPatch = {
  prompts: z.object({ priceCredits: z.number().int().min(0).max(100000), featured: z.boolean() }).partial().strict(),
  templates: z.object({ active: z.boolean(), pricePer30s: z.number().int().min(1).max(100000) }).partial().strict(),
  voices: z.object({ active: z.boolean() }).partial().strict(),
  packages: z.object({ active: z.boolean(), priceUzs: z.number().int().min(0), priceStars: z.number().int().min(0) }).partial().strict(),
} as const;

/** Moderation `type/op` → shared AdminAction (comment "reject" = hide; report approve = resolve, reject = dismiss). */
function modAction(type: 'prompt' | 'comment' | 'report', op: 'approve' | 'reject' | 'hide'): { action: AdminAction; extra?: Record<string, unknown> } {
  if (type === 'prompt') return { action: op === 'approve' ? 'prompt.publish' : op === 'reject' ? 'prompt.reject' : 'prompt.hide' };
  if (type === 'comment') return { action: op === 'approve' ? 'comment.approve' : 'comment.hide' };
  if (op === 'hide') throw AppError.badRequest('VALIDATION', 'reports cannot be hidden');
  return { action: 'report.resolve', extra: op === 'reject' ? { dismiss: true } : {} };
}

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(
    @Inject(AdminActionsService) private readonly actions: AdminActionsService,
    @Inject(AdminMetricsService) private readonly metrics: AdminMetricsService,
    @Inject(AdminInsightsService) private readonly insights: AdminInsightsService,
    @Inject(AdminQueriesService) private readonly queries: AdminQueriesService,
  ) {}

  @Get('metrics')
  getMetrics(@Query(new ZodPipe(metricsQuery)) q: z.infer<typeof metricsQuery>) {
    return this.metrics.metrics(q.range);
  }

  @Get('insights')
  getInsights(@Query(new ZodPipe(metricsQuery)) q: z.infer<typeof metricsQuery>) {
    return this.insights.insights(q.range);
  }

  @Get('users')
  users(@Query(new ZodPipe(usersQuery)) q: z.infer<typeof usersQuery>) {
    return this.queries.users(q.q, q.limit);
  }

  @Get('users/:id')
  user(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.user(id);
  }

  @Post('users/:id/credits') @HttpCode(200)
  credits(@CurrentUser() admin: string, @Param('id', ParseUUIDPipe) id: string, @Body(new ZodPipe(creditBody)) b: z.infer<typeof creditBody>) {
    return this.actions.execute('user.credit_adjust', id, b, { userId: admin });
  }

  @Post('users/:id/block') @HttpCode(200)
  block(@CurrentUser() admin: string, @Param('id', ParseUUIDPipe) id: string, @Body(new ZodPipe(reasonBody)) b: z.infer<typeof reasonBody>) {
    return this.actions.execute('user.block', id, b, { userId: admin });
  }

  @Post('users/:id/unblock') @HttpCode(200)
  unblock(@CurrentUser() admin: string, @Param('id', ParseUUIDPipe) id: string, @Body(new ZodPipe(reasonBody)) b: z.infer<typeof reasonBody>) {
    return this.actions.execute('user.unblock', id, b, { userId: admin });
  }

  @Get('payments')
  payments(@Query(new ZodPipe(listQuery)) q: z.infer<typeof listQuery>) {
    return this.queries.payments(q.status, q.limit);
  }

  @Get('payouts')
  payouts(@Query(new ZodPipe(listQuery)) q: z.infer<typeof listQuery>) {
    return this.queries.payouts(q.status, q.limit);
  }

  @Post('payouts/:id/approve') @HttpCode(200)
  approvePayout(@CurrentUser() admin: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.actions.execute('payout.approve', id, {}, { userId: admin });
  }

  @Post('payouts/:id/reject') @HttpCode(200)
  rejectPayout(@CurrentUser() admin: string, @Param('id', ParseUUIDPipe) id: string, @Body(new ZodPipe(reasonReq)) b: z.infer<typeof reasonReq>) {
    return this.actions.execute('payout.reject', id, b, { userId: admin });
  }

  @Get('moderation')
  moderation() {
    return this.queries.moderation();
  }

  @Post('moderation/:type/:id/:op') @HttpCode(200)
  moderate(
    @CurrentUser() admin: string,
    @Param(new ZodPipe(modParam)) p: z.infer<typeof modParam>,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(reasonBody)) b: z.infer<typeof reasonBody>,
  ) {
    const { action, extra } = modAction(p.type, p.op);
    return this.actions.execute(action, id, { ...b, ...extra }, { userId: admin });
  }

  @Get('catalog/:kind')
  catalog(@Param('kind', new ZodPipe(kindParam)) kind: CatalogKind, @Query(new ZodPipe(z.object({ limit: limitQ }))) q: { limit: number }) {
    return this.queries.catalog(kind, q.limit);
  }

  @Patch('catalog/:kind/:id')
  patchCatalog(@CurrentUser() admin: string, @Param('kind', new ZodPipe(kindParam)) kind: CatalogKind, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const patch = catalogPatch[kind].parse(body) as Record<string, unknown>;
    if (Object.keys(patch).length === 0) throw AppError.badRequest('VALIDATION', 'Nothing to change');
    return this.queries.patchCatalog(kind, id, patch, admin);
  }

  @Get('audit')
  audit(@Query(new ZodPipe(auditQuery)) q: z.infer<typeof auditQuery>) {
    return this.queries.audit(q.cursor, q.limit);
  }
}
