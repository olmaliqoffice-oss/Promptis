import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { z } from 'zod';
import { AppModule } from '../src/app.module';
import { AuthGuard, OptionalAuthGuard } from '../src/auth/auth.guard';
import { signToken } from '../src/auth/jwt';
import { CurrentUser, Roles, RolesGuard } from '../src/auth/roles';
import { AppError } from '../src/common/errors';
import { ZodPipe } from '../src/common/zod';
import { configureApp } from '../src/configure-app';
import { users } from '../src/db/schema';
import { WalletService } from '../src/wallet/wallet.service';
import { InsufficientFundsError } from '../src/wallet/wallet.errors';
import { testConfig } from './config';
import { createTestDb } from './db';
import type { Db } from '../src/db/client';

const body = z.object({ n: z.number().int().positive() });

@Controller('probe')
class ProbeController {
  @Get('optional')
  @UseGuards(OptionalAuthGuard)
  optional(@CurrentUser() userId: string | undefined) {
    return { userId: userId ?? null };
  }

  @Get('authed')
  @UseGuards(AuthGuard)
  authed(@CurrentUser() userId: string) {
    return { userId };
  }

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles('admin')
  admin(@CurrentUser() userId: string) {
    return { userId };
  }

  @Post('validate')
  validate(@Body(new ZodPipe(body)) b: z.infer<typeof body>) {
    return b;
  }

  @Get('app-error')
  appError() {
    throw AppError.conflict('ALREADY_DONE', 'Already done', { id: 1 });
  }

  @Get('funds')
  funds() {
    throw new InsufficientFundsError();
  }

  @Get('boom')
  boom() {
    throw new Error('secret internal detail');
  }
}

@Module({ controllers: [ProbeController] })
class ProbeModule {}

describe('shared guards, decorators and error shape', () => {
  let app: INestApplication;
  let db: Db;
  const config = testConfig();
  const http = () => request(app.getHttpServer());
  const tokenFor = async (role: 'user' | 'admin') => {
    const [u] = await db.insert(users).values({ role }).returning({ id: users.id });
    return { id: u!.id, token: await signToken(u!.id, config.jwtSecret) };
  };

  beforeEach(async () => {
    db = await createTestDb();
    const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config, db), ProbeModule] }).compile();
    app = mod.createNestApplication();
    configureApp(app, config);
    await app.init();
  });
  afterEach(async () => app.close());

  test('OptionalAuthGuard: guest, valid token, bad token', async () => {
    const u = await tokenFor('user');
    expect((await http().get('/probe/optional')).body).toEqual({ userId: null });
    expect((await http().get('/probe/optional').set('Authorization', `Bearer ${u.token}`)).body).toEqual({ userId: u.id });
    const bad = await http().get('/probe/optional').set('Authorization', 'Bearer nope');
    expect(bad.status).toBe(200);
    expect(bad.body).toEqual({ userId: null });
  });

  test('AuthGuard + CurrentUser', async () => {
    const u = await tokenFor('user');
    expect((await http().get('/probe/authed')).body).toMatchObject({ statusCode: 401, code: 'UNAUTHORIZED' });
    expect((await http().get('/probe/authed').set('Authorization', `bearer ${u.token}`)).body).toEqual({ userId: u.id });
  });

  test('RolesGuard: 401 without token, 403 for user, 200 for admin', async () => {
    expect((await http().get('/probe/admin')).status).toBe(401);
    const user = await tokenFor('user');
    const r = await http().get('/probe/admin').set('Authorization', `Bearer ${user.token}`);
    expect(r.status).toBe(403);
    expect(r.body.code).toBe('FORBIDDEN');
    const admin = await tokenFor('admin');
    expect((await http().get('/probe/admin').set('Authorization', `Bearer ${admin.token}`)).body).toEqual({ userId: admin.id });
  });

  test('ZodPipe -> 400 VALIDATION with details', async () => {
    expect((await http().post('/probe/validate').send({ n: 3 })).body).toEqual({ n: 3 });
    const r = await http().post('/probe/validate').send({ n: -1 });
    expect(r.status).toBe(400);
    expect(r.body).toMatchObject({ code: 'VALIDATION', details: [{ path: 'n' }] });
  });

  test('AppError, wallet errors and unknown errors map to the standard shape', async () => {
    expect((await http().get('/probe/app-error')).body).toEqual({ statusCode: 409, code: 'ALREADY_DONE', message: 'Already done', details: { id: 1 } });
    expect((await http().get('/probe/funds')).body).toMatchObject({ statusCode: 402, code: 'INSUFFICIENT_FUNDS' });
    const boom = await http().get('/probe/boom');
    expect(boom.status).toBe(500);
    expect(boom.body).toEqual({ statusCode: 500, code: 'INTERNAL', message: 'Internal server error' });
  });

  test('global services are injectable from any module', () => {
    expect(app.get(WalletService)).toBeInstanceOf(WalletService);
  });
});
