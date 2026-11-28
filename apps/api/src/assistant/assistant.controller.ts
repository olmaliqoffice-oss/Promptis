import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { PLAN_FORMATS, PLAN_ITEM_STATUSES } from '../db/schema/enums';
import { AssistantService } from './assistant.service';
import { ACTIONS } from './cards';
import { PLATFORMS, WIZARD_FIELDS } from './wizard';

const opt = (max: number) => z.string().trim().max(max).nullable().optional();
const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');
const TIME = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:MM');

const profileBody = z
  .object({
    name: opt(60),
    topic: opt(200),
    audience: opt(200),
    goal: opt(120),
    platforms: z.array(z.enum(PLATFORMS)).max(PLATFORMS.length).optional(),
    tone: opt(120),
    language: z.enum(['uz-Latn', 'uz-Cyrl', 'ru', 'en']).nullable().optional(),
    postsPerWeek: z.number().int().min(1).max(21).nullable().optional(),
    samples: opt(3000),
  })
  .strict();

const answerBody = z.object({
  field: z.enum(WIZARD_FIELDS).optional(),
  value: z.union([z.string().max(300), z.number(), z.array(z.string().max(40)).max(10)]),
});

const sendBody = z
  .object({
    profileId: z.string().uuid(),
    action: z.enum(ACTIONS).optional(),
    text: z.string().trim().max(2000).optional(),
  })
  .refine((b) => b.action || b.text, { message: 'action or text is required' });

const historyQuery = z.object({
  profileId: z.string().uuid().optional(),
  before: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const indexBody = z.object({ index: z.number().int().min(0).max(39).optional() });
const toPlanBody = indexBody.extend({ date: DATE.optional(), time: TIME.optional() });

const planQuery = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'YYYY-MM'), profileId: z.string().uuid().optional() });
const planItemBody = z.object({
  date: DATE,
  time: TIME.nullable().optional(),
  format: z.enum(PLAN_FORMATS),
  topic: z.string().trim().min(1).max(300),
  hook: opt(300),
  goal: opt(120),
  profileId: z.string().uuid().nullable().optional(),
});
const planPatchBody = z
  .object({
    date: DATE.optional(),
    time: TIME.nullable().optional(),
    format: z.enum(PLAN_FORMATS).optional(),
    topic: z.string().trim().min(1).max(300).optional(),
    hook: opt(300),
    goal: opt(120),
    status: z.enum(PLAN_ITEM_STATUSES).optional(),
  })
  .strict();

@Controller('assistant')
@UseGuards(AuthGuard)
export class AssistantController {
  constructor(@Inject(AssistantService) private readonly svc: AssistantService) {}

  // brand profiles + wizard
  @Get('profiles')
  async profiles(@CurrentUser() userId: string) {
    return { items: await this.svc.listProfiles(userId) };
  }

  @Post('profiles')
  createProfile(@CurrentUser() userId: string, @Body(new ZodPipe(profileBody)) body: z.infer<typeof profileBody>) {
    return this.svc.createProfile(userId, body);
  }

  @Get('profiles/:id')
  profile(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.svc.getProfile(userId, id);
  }

  @Patch('profiles/:id')
  updateProfile(@CurrentUser() userId: string, @Param('id') id: string, @Body(new ZodPipe(profileBody)) body: z.infer<typeof profileBody>) {
    return this.svc.updateProfile(userId, id, body);
  }

  @Delete('profiles/:id')
  deleteProfile(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.svc.deleteProfile(userId, id);
  }

  @Post('profiles/:id/answer') @HttpCode(200)
  answer(@CurrentUser() userId: string, @Param('id') id: string, @Body(new ZodPipe(answerBody)) body: z.infer<typeof answerBody>) {
    return this.svc.answer(userId, id, body.field, body.value);
  }

  // chat
  @Get('quota')
  quota(@CurrentUser() userId: string) {
    return this.svc.quota(userId);
  }

  @Get('messages')
  history(@CurrentUser() userId: string, @Query(new ZodPipe(historyQuery)) q: z.infer<typeof historyQuery>) {
    return this.svc.history(userId, q.profileId, q.before, q.limit);
  }

  @Post('messages')
  send(@CurrentUser() userId: string, @Body(new ZodPipe(sendBody)) body: z.infer<typeof sendBody>) {
    return this.svc.send(userId, body);
  }

  @Post('messages/:id/regenerate')
  regenerate(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.svc.regenerate(userId, id);
  }

  @Post('messages/:id/video')
  toVideo(@CurrentUser() userId: string, @Param('id') id: string, @Body(new ZodPipe(indexBody)) body: z.infer<typeof indexBody>) {
    return this.svc.toVideo(userId, id, body.index ?? 0);
  }

  @Post('messages/:id/plan')
  toPlan(@CurrentUser() userId: string, @Param('id') id: string, @Body(new ZodPipe(toPlanBody)) body: z.infer<typeof toPlanBody>) {
    return this.svc.addToPlan(userId, id, body);
  }

  // calendar
  @Get('plan')
  plan(@CurrentUser() userId: string, @Query(new ZodPipe(planQuery)) q: z.infer<typeof planQuery>) {
    return this.svc.plan(userId, q.month, q.profileId);
  }

  @Post('plan')
  createPlanItem(@CurrentUser() userId: string, @Body(new ZodPipe(planItemBody)) body: z.infer<typeof planItemBody>) {
    return this.svc.createPlanItem(userId, body);
  }

  @Patch('plan/:id')
  updatePlanItem(@CurrentUser() userId: string, @Param('id') id: string, @Body(new ZodPipe(planPatchBody)) body: z.infer<typeof planPatchBody>) {
    return this.svc.updatePlanItem(userId, id, body);
  }

  @Delete('plan/:id')
  deletePlanItem(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.svc.deletePlanItem(userId, id);
  }

  @Post('plan/:id/video')
  planItemVideo(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.svc.planItemVideo(userId, id);
  }
}
