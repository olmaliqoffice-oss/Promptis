import { Body, Controller, Get, HttpCode, Inject, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser, Roles, RolesGuard } from '../auth/roles';
import { ZodPipe } from '../common/zod';
import { AgentsService } from './agents.service';

const statusQuery = z.object({ status: z.enum(['pending', 'approved', 'rejected', 'expired', 'failed', 'all']).default('pending') });
const patchBody = z
  .object({
    enabled: z.boolean().optional(),
    scheduleMinutes: z.number().int().min(5).max(10080).optional(),
    dailyBudgetUsd: z.number().min(0).max(5).optional(),
    riskPolicy: z.record(z.string(), z.enum(['auto', 'approval'])).optional(),
  })
  .strict();
const keyParam = z.string().regex(/^[a-z_]{2,40}$/);

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class AgentsController {
  constructor(@Inject(AgentsService) private readonly agents: AgentsService) {}

  @Get('office/state')
  state() {
    return this.agents.state();
  }

  @Get('approvals')
  async approvals(@Query(new ZodPipe(statusQuery)) q: z.infer<typeof statusQuery>) {
    return { items: await this.agents.listApprovals(q.status) };
  }

  @Post('approvals/:id/approve')
  @HttpCode(200)
  approve(@Param('id', new ZodPipe(z.uuid())) id: string, @CurrentUser() adminId: string) {
    return this.agents.approve(id, adminId);
  }

  @Post('approvals/:id/reject')
  @HttpCode(200)
  reject(@Param('id', new ZodPipe(z.uuid())) id: string, @CurrentUser() adminId: string) {
    return this.agents.reject(id, adminId);
  }

  @Get('agents')
  async list() {
    return { items: await this.agents.listAgents() };
  }

  @Patch('agents/:key')
  patch(@Param('key', new ZodPipe(keyParam)) key: string, @Body(new ZodPipe(patchBody)) body: z.infer<typeof patchBody>) {
    return this.agents.patchAgent(key, body);
  }

  @Post('agents/:key/run')
  @HttpCode(202)
  run(@Param('key', new ZodPipe(keyParam)) key: string) {
    return this.agents.enqueueManual(key);
  }

  @Get('agents/:key/runs')
  async runs(@Param('key', new ZodPipe(keyParam)) key: string) {
    return { items: await this.agents.runs(key) };
  }
}
