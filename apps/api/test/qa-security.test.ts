/**
 * QA (2026-11-29) Area 1 - security torture: auth matrix, IDOR, paid-body leakage, role escalation,
 * uploads / path traversal, stored XSS payloads, dev login in production, Telegram initData tampering.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { createHmac } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { comments, creditPackages, musicTracks, prompts, templates, users, videoProjects, voices } from '../src/db/schema';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';
import { signInitData } from './sign-init-data';
import { TEST_BOT_TOKEN } from './config';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp();
});
afterEach(async () => t.close());

const UUID = '11111111-1111-4111-8111-111111111111';
const SECRET = 'ZXQSECRETMARKERZXQ';

type Route = [method: 'get' | 'post' | 'patch' | 'delete', path: string];
const PROTECTED: Route[] = [
  ['get', '/me'], ['patch', '/me'], ['post', '/me/onboarding/complete'],
  ['get', '/notifications'], ['post', '/notifications/read'],
  ['get', '/wallet'], ['get', '/wallet/transactions'], ['post', '/wallet/checkout'], [`get`, `/wallet/payments/${UUID}`], ['post', '/wallet/promo'], ['get', '/wallet/referral'],
  ['get', '/prompts/saved'], ['get', '/prompts/purchased'], ['post', `/prompts/comments/${UUID}/report`],
  ['post', `/prompts/${UUID}/copy`], ['post', `/prompts/${UUID}/save`], ['delete', `/prompts/${UUID}/save`], ['post', `/prompts/${UUID}/purchase`],
  ['post', `/prompts/${UUID}/comments`], ['post', `/prompts/${UUID}/rating`], ['post', `/prompts/${UUID}/report`],
  ['delete', '/search/recent'], ['post', '/uploads'],
  ['get', '/studio/templates'], ['get', '/studio/voices'], ['get', '/studio/music'], ['get', '/studio/quota'],
  ['post', '/studio/projects'], ['get', '/studio/projects'], ['get', `/studio/projects/${UUID}`], ['patch', `/studio/projects/${UUID}`], ['delete', `/studio/projects/${UUID}`],
  ['post', `/studio/projects/${UUID}/script`], ['post', `/studio/projects/${UUID}/scenes/s1/rewrite`], ['get', `/studio/projects/${UUID}/quote`],
  ['post', `/studio/projects/${UUID}/generate`], ['post', `/studio/projects/${UUID}/rerender`], ['post', `/studio/projects/${UUID}/regenerate`],
  ['get', '/assistant/profiles'], ['post', '/assistant/profiles'], ['get', `/assistant/profiles/${UUID}`], ['patch', `/assistant/profiles/${UUID}`], ['delete', `/assistant/profiles/${UUID}`],
  ['post', `/assistant/profiles/${UUID}/answer`], ['get', '/assistant/quota'], ['get', '/assistant/messages'], ['post', '/assistant/messages'],
  ['post', `/assistant/messages/${UUID}/regenerate`], ['post', `/assistant/messages/${UUID}/video`], ['post', `/assistant/messages/${UUID}/plan`],
  ['get', '/assistant/plan'], ['post', '/assistant/plan'], ['patch', `/assistant/plan/${UUID}`], ['delete', `/assistant/plan/${UUID}`], ['post', `/assistant/plan/${UUID}/video`],
  ['get', '/creator/me'], ['post', '/creator/apply'], ['patch', '/creator/payout-method'], ['get', '/creator/prompts'], ['get', `/creator/prompts/${UUID}`],
  ['post', '/creator/prompts'], ['patch', `/creator/prompts/${UUID}`], ['get', '/creator/earnings'], ['get', '/creator/payouts'], ['post', '/creator/payouts'],
  ['get', '/profile'], ['get', '/settings'], ['patch', '/settings'], ['post', '/settings/delete-account'], ['post', '/support'],
];

function b64(o: object) {
  return Buffer.from(JSON.stringify(o)).toString('base64url');
}

describe('auth matrix', () => {
  test(`all ${PROTECTED.length} protected routes answer 401 with no token`, async () => {
    for (const [m, p] of PROTECTED) {
      const r = await t.http[m](p).send({});
      expect(r.status, `${m} ${p}`).toBe(401);
      expect(r.body.code, `${m} ${p}`).toBe('UNAUTHORIZED');
    }
  });

  test('forged / alg=none / wrong-secret / malformed tokens are 401 everywhere that matters', async () => {
    const u = await t.createUser();
    const header = b64({ alg: 'none', typ: 'JWT' });
    const noneTok = `${header}.${b64({ sub: u.userId, exp: Math.floor(Date.now() / 1000) + 3600 })}.`;
    const h2 = b64({ alg: 'HS256', typ: 'JWT' });
    const body2 = b64({ sub: u.userId, exp: Math.floor(Date.now() / 1000) + 3600 });
    const wrong = `${h2}.${body2}.${createHmac('sha256', 'other-secret').update(`${h2}.${body2}`).digest('base64url')}`;
    const expired = `${h2}.${b64({ sub: u.userId, exp: 1 })}.${createHmac('sha256', t.config.jwtSecret).update(`${h2}.${b64({ sub: u.userId, exp: 1 })}`).digest('base64url')}`;
    for (const tok of [noneTok, wrong, expired, 'abc', '', 'null', 'undefined', 'a.b.c', 'x'.repeat(5000)]) {
      for (const p of ['/me', '/wallet', '/studio/projects', '/creator/me']) {
        const r = await t.http.get(p).set('Authorization', `Bearer ${tok}`);
        expect(r.status, `${p} token=${tok.slice(0, 20)}`).toBe(401);
      }
    }
    for (const hdr of ['Basic abc', 'Bearer', 'Bearer a b', 'bearer', 'Token xyz']) {
      expect((await t.http.get('/me').set('Authorization', hdr)).status, hdr).toBe(401);
    }
  });

  test('optional-auth public routes treat a garbage token as guest (200), not 401/500', async () => {
    for (const p of ['/prompts', '/home', '/search?q=a', '/wallet/plans', `/prompts/${UUID}/comments`]) {
      const r = await t.http.get(p).set('Authorization', 'Bearer garbage');
      expect([200, 404], p).toContain(r.status);
    }
  });

  test('a token of a deleted account yields 401/404, never 500', async () => {
    const u = await t.createUser();
    const del = await t.http.post('/settings/delete-account').set(u.auth).send({ confirm: true });
    expect(del.status).toBe(200);
    for (const [m, p] of [['get', '/me'], ['get', '/wallet'], ['get', '/studio/projects'], ['get', '/notifications'], ['get', '/profile'], ['get', '/creator/me'], ['get', '/assistant/quota']] as Route[]) {
      const r = await t.http[m](p).set(u.auth);
      expect(r.status, `${m} ${p}`).toBeLessThan(500);
    }
  });

  test('QA-S1: a deleted account\'s still-valid JWT must be rejected (401) on /me and /wallet', async () => {
    const u = await t.createUser();
    await t.http.post('/settings/delete-account').set(u.auth).send({ confirm: true });
    expect((await t.http.get('/me').set(u.auth)).status).toBe(401);
    expect((await t.http.get('/wallet').set(u.auth)).status).toBe(401);
  });
});

describe('IDOR: every owned resource is invisible to another user', () => {
  async function setup() {
    const a = await t.createUser();
    const b = await t.createUser();
    const [tpl] = await t.db.insert(templates).values({ slug: 'flat', name: 'Flat', category: 'multik', kind: 'template', pricePer30s: 10 }).returning();
    await t.db.insert(voices).values({ provider: 'mock', providerVoiceId: 'v', name: 'V', language: 'uz', gender: 'female', tone: 'x' });
    await t.db.insert(musicTracks).values({ slug: 'm', name: 'M' });
    const proj = await t.http.post('/studio/projects').set(a.auth).send({ source: 'idea', idea: 'Mening maxfiy g\'oyam', templateId: tpl!.id });
    await t.http.post(`/studio/projects/${proj.body.id}/script`).set(a.auth);
    return { a, b, projectId: proj.body.id as string, tplId: tpl!.id };
  }

  test('studio projects: get/patch/delete/script/rewrite/quote/generate/rerender/regenerate -> 404', async () => {
    const { b, projectId } = await setup();
    const checks: Route[] = [
      ['get', `/studio/projects/${projectId}`], ['patch', `/studio/projects/${projectId}`], ['delete', `/studio/projects/${projectId}`],
      ['post', `/studio/projects/${projectId}/script`], ['post', `/studio/projects/${projectId}/scenes/s1/rewrite`], ['get', `/studio/projects/${projectId}/quote`],
      ['post', `/studio/projects/${projectId}/generate`], ['post', `/studio/projects/${projectId}/rerender`], ['post', `/studio/projects/${projectId}/regenerate`],
    ];
    for (const [m, p] of checks) {
      const r = await t.http[m](p).set(b.auth).send({});
      expect(r.status, `${m} ${p}`).toBe(404);
    }
    const list = await t.http.get('/studio/projects').set(b.auth);
    expect(list.body.items).toHaveLength(0);
    const [still] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, projectId));
    expect(still!.status).toBe('draft');
  });

  test('assistant: profiles, answers, plan items, messages are private', async () => {
    const { a, b } = await setup();
    const p = await t.http.post('/assistant/profiles').set(a.auth).send({ topic: 'Kafe' });
    expect(p.status).toBe(201);
    const pid = p.body.profile.id as string;
    for (const [m, path] of [['get', `/assistant/profiles/${pid}`], ['patch', `/assistant/profiles/${pid}`], ['delete', `/assistant/profiles/${pid}`], ['post', `/assistant/profiles/${pid}/answer`]] as Route[]) {
      const r = await t.http[m](path).set(b.auth).send(path.endsWith('/answer') ? { field: 'topic', value: 'x' } : { topic: 'x' });
      expect([403, 404], `${m} ${path}`).toContain(r.status);
    }
    const item = await t.http.post('/assistant/plan').set(a.auth).send({ date: '2026-12-01', format: 'reels', topic: 'Reja', profileId: pid });
    expect(item.status).toBeLessThan(300);
    const iid = item.body.item?.id ?? item.body.id;
    expect(iid).toBeTruthy();
    for (const [m, path] of [['patch', `/assistant/plan/${iid}`], ['delete', `/assistant/plan/${iid}`], ['post', `/assistant/plan/${iid}/video`]] as Route[]) {
      const r = await t.http[m](path).set(b.auth).send({ topic: 'hack' });
      expect([403, 404], `${m} ${path}`).toContain(r.status);
    }
    const bPlan = await t.http.get('/assistant/plan?month=2026-12').set(b.auth);
    expect(JSON.stringify(bPlan.body)).not.toContain('Reja');
    // b cannot chat into a's profile, nor attach plan items to it
    const msg = await t.http.post('/assistant/messages').set(b.auth).send({ profileId: pid, action: 'hooks10' });
    expect([403, 404]).toContain(msg.status);
    const own = await t.http.post('/assistant/messages').set(a.auth).send({ profileId: pid, action: 'hooks10' });
    expect(own.status).toBeLessThan(300);
    const mid = own.body.message.id as string;
    for (const sub of ['regenerate', 'video', 'plan']) {
      const r = await t.http.post(`/assistant/messages/${mid}/${sub}`).set(b.auth).send({});
      expect([403, 404], sub).toContain(r.status);
    }
    expect(JSON.stringify((await t.http.get(`/assistant/messages?profileId=${pid}`).set(b.auth)).body)).not.toContain(mid);
    const foreignItem = await t.http.post('/assistant/plan').set(b.auth).send({ date: '2026-12-02', format: 'reels', topic: 'x', profileId: pid });
    expect([403, 404, 400], 'plan item into a foreign profile').toContain(foreignItem.status);
  });

  test('notifications, payments, payouts and creator prompts of another user are invisible', async () => {
    const { a, b } = await setup();
    const { NotificationsService } = await import('../src/notifications/notifications.service');
    const n = await t.get(NotificationsService).notify(a.userId, { type: 'system', title: 'maxfiy xabar', link: '/x' });
    const nid = (n as unknown as { id?: string } | undefined)?.id;
    const bList = await t.http.get('/notifications').set(b.auth);
    expect(JSON.stringify(bList.body)).not.toContain('maxfiy xabar');
    if (nid) {
      const r = await t.http.post('/notifications/read').set(b.auth).send({ ids: [nid] });
      expect(r.body.updated).toBe(0);
    }
    const pk = (await t.db.insert(creditPackages).values({ slug: 'p', name: 'P', credits: 10, bonusCredits: 0, priceUzs: 1000, priceStars: 10, sort: 1 }).returning())[0]!;
    const pay = await t.http.post('/wallet/checkout').set(a.auth).send({ packageId: pk.id, provider: 'test' });
    expect((await t.http.get(`/wallet/payments/${pay.body.payment.id}`).set(b.auth)).status).toBe(404);
    // creator draft of a is not visible to b
    await t.http.post('/creator/apply').set(a.auth).send({ acceptTerms: true, displayName: 'A', country: 'UZ', payoutMethod: 'card', payoutNumber: '8600 1234 5678 4417' });
    const [pr] = await t.db.insert(prompts).values({ authorId: a.userId, title: 'Draft prompt egasi A', body: SECRET + ' draft', type: 'text', kind: 'free', status: 'draft' }).returning();
    for (const [m, p] of [['get', `/creator/prompts/${pr!.id}`], ['patch', `/creator/prompts/${pr!.id}`]] as Route[]) {
      expect([400, 403, 404], p).toContain((await t.http[m](p).set(b.auth).send({ title: 'hack hack hack' })).status);
    }
    const [after] = await t.db.select({ title: prompts.title }).from(prompts).where(eq(prompts.id, pr!.id));
    expect(after!.title).toBe('Draft prompt egasi A');
    expect(JSON.stringify((await t.http.get('/creator/prompts').set(b.auth)).body)).not.toContain(SECRET);
    expect((await t.http.get(`/prompts/${pr!.id}`).set(b.auth)).status).toBe(404);
    expect((await t.http.get(`/prompts/${pr!.id}`)).status).toBe(404);
    expect((await t.http.post(`/prompts/${pr!.id}/copy`).set(b.auth)).status).toBe(404);
  });

  test('PATCH studio project cannot attach a foreign template/voice id or another user\'s uploads as owner data', async () => {
    const { a, projectId } = await setup();
    const r = await t.http.patch(`/studio/projects/${projectId}`).set(a.auth).send({ voiceId: UUID, musicId: UUID, templateId: UUID });
    expect(r.status).toBe(400);
  });
});

describe('paid prompt body never leaks', () => {
  async function seed() {
    const author = await t.createUser({ displayName: 'Muallif' });
    const [paid] = await t.db
      .insert(prompts)
      .values({ authorId: author.userId, title: 'Pullik rasm prompti', description: 'Tavsif matni', body: `${SECRET} cinematic warm lighting golden hour product shot of [MAHSULOT]`, type: 'image', kind: 'open_paid', priceCredits: 40, niche: 'food', tags: ['asal'], models: ['Midjourney v6'], status: 'published' })
      .returning();
    const [closed] = await t.db
      .insert(prompts)
      .values({ authorId: author.userId, title: 'Yopiq retsept video', description: 'Tavsif', body: `${SECRET}-CLOSED hidden recipe steps`, type: 'video', kind: 'closed_recipe', authorFeeCredits: 5, niche: 'food', status: 'published' })
      .returning();
    return { author, paid: paid!, closed: closed! };
  }

  test('no public / other-user endpoint returns the paid or closed body', async () => {
    const { paid, closed } = await seed();
    const stranger = await t.createUser();
    const [free] = await t.db.insert(prompts).values({ title: 'Bepul tekshiruv prompt', body: 'free body text here', type: 'image', kind: 'free', niche: 'food', status: 'published' }).returning();
    await t.http.post(`/prompts/${free!.id}/save`).set(stranger.auth);
    const urls = [
      '/prompts', '/prompts?tab=market', `/prompts?q=${SECRET}`, '/prompts?sort=cheap&limit=50', '/prompts?niche=food&type=image,video',
      `/prompts/${paid.id}`, `/prompts/${closed.id}`, `/prompts/${paid.id}/comments`, `/prompts/${paid.id}/similar`, `/prompts/${paid.id}/author-prompts`,
      `/prompts/${closed.id}/similar`, `/prompts/${free!.id}/similar`, `/prompts/${free!.id}/author-prompts`, '/prompts/facets',
      '/home', `/search?q=${SECRET}`, '/search?q=Pullik', '/search?q=asal', '/prompts/saved', '/prompts/purchased', '/creator/prompts', '/studio/projects',
    ];
    for (const auth of [{}, stranger.auth]) {
      for (const u of urls) {
        const r = await t.http.get(u).set(auth);
        expect(r.status, u).toBeLessThan(500);
        const echo = { ...(r.body as Record<string, unknown>), q: undefined, recent: undefined }; // /search echoes the query and the viewer's own history
        expect(JSON.stringify(echo), `${u} as ${Object.keys(auth).length ? 'user' : 'guest'}`).not.toContain(SECRET);
      }
    }
    for (const id of [paid.id, closed.id]) {
      const d = await t.http.get(`/prompts/${id}`).set(stranger.auth);
      expect(d.body.body).toBeNull();
      expect(d.body.bodyLocked).toBe(true);
    }
    // body text is not a search/filter oracle
    expect((await t.http.get(`/prompts?q=${SECRET}`)).body.total).toBe(0);
    expect((await t.http.get('/search?q=cinematic%20warm').set(stranger.auth)).body).toBeTruthy();
    expect(JSON.stringify((await t.http.get('/search?q=cinematic').set(stranger.auth)).body)).not.toContain('Pullik rasm');
  });

  test('copy needs purchase; closed recipe cannot be copied even by a rich user', async () => {
    const { paid, closed } = await seed();
    const u = await t.createUser();
    await t.get(WalletService).grant(u.userId, 1000, 'cash', 'topup', 'qa-sec-1');
    expect((await t.http.post(`/prompts/${paid.id}/copy`).set(u.auth)).status).toBe(402);
    expect((await t.http.post(`/prompts/${closed.id}/copy`).set(u.auth)).status).toBe(403);
    expect((await t.http.post(`/prompts/${closed.id}/purchase`).set(u.auth).send({})).status).toBe(400);
    const buy = await t.http.post(`/prompts/${paid.id}/purchase`).set(u.auth).send({});
    expect(buy.body.body).toContain(SECRET);
    expect((await t.http.get(`/prompts/${paid.id}`).set(u.auth)).body.body).toContain(SECRET);
  });

  test('using a paid prompt as studio source exposes only title+description, never the body', async () => {
    const { paid } = await seed();
    const u = await t.createUser();
    const r = await t.http.post('/studio/projects').set(u.auth).send({ source: 'prompt', promptId: paid.id });
    expect(r.status).toBe(201);
    const p = await t.http.get(`/studio/projects/${r.body.id}`).set(u.auth);
    expect(JSON.stringify(p.body)).not.toContain(SECRET);
  });

  test('pasting the paid body into a comment is rejected (leak guard), also with cyrillic/apostrophe noise', async () => {
    const { paid } = await seed();
    const u = await t.createUser();
    await t.db.update(users).set({ createdAt: new Date(Date.now() - 3 * 86400_000) }).where(eq(users.id, u.userId));
    const text = `${SECRET} cinematic warm lighting golden hour product shot of [MAHSULOT]`;
    const r = await t.http.post(`/prompts/${paid.id}/comments`).set(u.auth).send({ kind: 'comment', text });
    expect(r.status).toBe(201);
    expect(r.body.comment.status).toBe('rejected');
    const guestView = await t.http.get(`/prompts/${paid.id}/comments`);
    expect(JSON.stringify(guestView.body)).not.toContain(SECRET);
    // the author's own view: a rejected comment is not listed either
    const list = await t.http.get(`/prompts/${paid.id}/comments`).set(u.auth);
    expect(JSON.stringify(list.body.items.filter((c: { status: string }) => c.status === 'rejected'))).toBe('[]');
  });
});

describe('role escalation', () => {
  test('PATCH /me with role / balance / id fields is refused (strict schema)', async () => {
    const u = await t.createUser();
    for (const body of [{ role: 'admin' }, { role: 'moderator' }, { id: UUID }, { referralCode: 'X' }, { locale: 'ru', role: 'admin' }, { creditsBalance: 99999 }]) {
      const r = await t.http.patch('/me').set(u.auth).send(body);
      expect(r.status, JSON.stringify(body)).toBe(400);
    }
    const [row] = await t.db.select({ role: users.role }).from(users).where(eq(users.id, u.userId));
    expect(row!.role).toBe('user');
  });

  test('role-bearing fields in settings / creator apply / assistant profile do not change role', async () => {
    const u = await t.createUser();
    await t.http.patch('/settings').set(u.auth).send({ role: 'admin' });
    await t.http.post('/creator/apply').set(u.auth).send({ acceptTerms: true, displayName: 'X', country: 'UZ', payoutMethod: 'card', payoutNumber: '8600 1234 5678 4417', role: 'admin' });
    const [row] = await t.db.select({ role: users.role }).from(users).where(eq(users.id, u.userId));
    expect(row!.role).toBe('user');
  });

  test('there are no admin HTTP routes reachable by a normal user', async () => {
    const u = await t.createUser();
    for (const p of ['/admin', '/admin/users', '/admin/payouts', '/admin/prompts', '/admin/stats', '/payouts/approve']) {
      for (const m of ['get', 'post'] as const) {
        const r = await t.http[m](p).set(u.auth).send({});
        expect([401, 403, 404], `${m} ${p}`).toContain(r.status);
      }
    }
  });

  test('hidden/draft prompts are only visible to author and staff', async () => {
    const author = await t.createUser();
    const mod = await t.createUser({ role: 'moderator' });
    const other = await t.createUser();
    const [pr] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'Yashirin prompt matni', body: 'b'.repeat(30), type: 'text', kind: 'free', status: 'hidden' }).returning();
    expect((await t.http.get(`/prompts/${pr!.id}`).set(author.auth)).status).toBe(200);
    expect((await t.http.get(`/prompts/${pr!.id}`).set(mod.auth)).status).toBe(200);
    expect((await t.http.get(`/prompts/${pr!.id}`).set(other.auth)).status).toBe(404);
    expect((await t.http.get(`/prompts/${pr!.id}`)).status).toBe(404);
  });
});

describe('uploads and /files', () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 1)]);

  test('valid PNG ok; response key is random under yyyy/mm and file is fetchable with nosniff', async () => {
    const u = await t.createUser();
    const r = await t.http.post('/uploads').set(u.auth).attach('file', png, { filename: 'a.png', contentType: 'image/png' });
    expect(r.status).toBe(201);
    expect(r.body.url).toMatch(/^\/files\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.png$/);
    const f = await t.http.get(r.body.url);
    expect(f.status).toBe(200);
    expect(f.headers['x-content-type-options']).toBe('nosniff');
    expect(f.headers['content-type']).toContain('image/png');
  });

  test('non-images are 415: html, svg with script, php, text renamed .png, exe, empty, pdf', async () => {
    const u = await t.createUser();
    const bad: [string, Buffer, string, string][] = [
      ['x.png', Buffer.from('<html><script>alert(1)</script></html>'), 'image/png', 'html as png'],
      ['x.svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 'image/svg+xml', 'svg'],
      ['x.php', Buffer.from('<?php system($_GET[0]); ?>'), 'image/png', 'php'],
      ['x.png', Buffer.from('MZ\u0090\u0000\u0003'), 'image/png', 'exe'],
      ['x.png', Buffer.alloc(0), 'image/png', 'empty'],
      ['x.pdf', Buffer.from('%PDF-1.4'), 'application/pdf', 'pdf'],
      ['x.png', Buffer.from('plain text'), 'text/plain', 'text'],
    ];
    for (const [name, buf, type, label] of bad) {
      const r = await t.http.post('/uploads').set(u.auth).attach('file', buf, { filename: name, contentType: type });
      expect([400, 415], label).toContain(r.status);
    }
    // real PNG bytes but declared as text/html -> refused (declared mime must be image/*)
    const r = await t.http.post('/uploads').set(u.auth).attach('file', png, { filename: 'x.png', contentType: 'text/html' });
    expect(r.status).toBe(415);
  });

  test('polyglot PNG+HTML is stored with an image extension and served as image/*, never text/html', async () => {
    const u = await t.createUser();
    const poly = Buffer.concat([png, Buffer.from('<script>alert(1)</script>')]);
    const r = await t.http.post('/uploads').set(u.auth).attach('file', poly, { filename: 'evil.html', contentType: 'image/png' });
    expect(r.status).toBe(201);
    expect(r.body.url.endsWith('.png')).toBe(true);
    const f = await t.http.get(r.body.url);
    expect(f.headers['content-type']).toContain('image/png');
  });

  test('oversize (11 MB) is 413, not 500; wrong field name and no file are 4xx', async () => {
    const u = await t.createUser();
    const big = Buffer.concat([png, Buffer.alloc(11 * 1024 * 1024, 7)]);
    const r = await t.http.post('/uploads').set(u.auth).attach('file', big, { filename: 'big.png', contentType: 'image/png' });
    expect(r.status).toBe(413);
    expect(r.body.code).toBeTruthy();
    expect((await t.http.post('/uploads').set(u.auth).attach('other', png, { filename: 'a.png', contentType: 'image/png' })).status).toBeLessThan(500);
    expect((await t.http.post('/uploads').set(u.auth).send({})).status).toBeLessThan(500);
    expect((await t.http.post('/uploads').set(u.auth).attach('file', png, 'a.png').attach('file', png, 'b.png')).status).toBeLessThan(500);
  });

  test('path traversal in GET /files/* is 404 for every encoding', async () => {
    const u = await t.createUser();
    await t.http.post('/uploads').set(u.auth).attach('file', png, { filename: 'a.png', contentType: 'image/png' });
    const attacks = [
      '/files/../../package.json', '/files/..%2f..%2fpackage.json', '/files/%2e%2e/%2e%2e/package.json', '/files/..%5c..%5cpackage.json',
      '/files/%252e%252e/package.json', '/files/....//....//package.json', '/files/2026/..%2f..%2f..%2fpackage.json',
      '/files/%00', '/files/a%00.png', '/files//etc/passwd', '/files/C:%5CWindows%5Cwin.ini', '/files/C:/Windows/win.ini', '/files/.env', '/files/.git/config',
      '/files/%', '/files/%ZZ', '/files/' + 'a/'.repeat(200), '/files/' + 'a'.repeat(5000), '/files/', '/files',
    ];
    for (const a of attacks) {
      const r = await t.http.get(a);
      expect([400, 404], a).toContain(r.status);
      expect(JSON.stringify(r.body) + String(r.text)).not.toMatch(/"name"\s*:|root:|\[fonts\]/);
    }
  });

  test('a comment result cannot reference an arbitrary non-upload path (traversal in mediaUrl)', async () => {
    const author = await t.createUser();
    const [pr] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'Bepul prompt natija', body: 'free body here x', type: 'image', kind: 'free', status: 'published' }).returning();
    const u = await t.createUser({ createdAt: new Date(Date.now() - 3 * 86400_000) });
    await t.http.post(`/prompts/${pr!.id}/copy`).set(u.auth);
    for (const mediaUrl of ['/files/../../.env', '/files/..%2f..%2f.env', 'https://evil.example/x.png', 'javascript:alert(1)', '/files/nope.png', '../../etc/passwd']) {
      const r = await t.http.post(`/prompts/${pr!.id}/comments`).set(u.auth).send({ kind: 'result', text: 'natija', mediaUrl });
      expect(r.status, mediaUrl).toBe(400);
    }
  });
});

describe('stored XSS payloads are returned inert (JSON, never HTML)', () => {
  const PAYLOADS = ['<script>alert(1)</script>', '"><img src=x onerror=alert(1)>', "'; DROP TABLE users;--", '{{7*7}}', '${7*7}', '<svg/onload=alert(1)>', 'javascript:alert(1)', '\u202Eevil\u202C', '\u0000nul'];

  test('display name, assistant topic, project idea and comment text round-trip verbatim with JSON content-type', async () => {
    const author = await t.createUser();
    const [pr] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'Bepul izoh uchun prompt', body: 'free body here for xss test', type: 'text', kind: 'free', status: 'published' }).returning();
    const u = await t.createUser({ createdAt: new Date(Date.now() - 3 * 86400_000) });
    for (const x of PAYLOADS.filter((p) => !p.includes('\u0000'))) {
      const m = await t.http.patch('/me').set(u.auth).send({ displayName: x });
      expect(m.status, x).toBe(200);
      expect(m.headers['content-type']).toContain('application/json');
      expect(m.body.user.displayName).toBe(x);
      const pj = await t.http.post('/studio/projects').set(u.auth).send({ source: 'idea', idea: x, title: x });
      expect(pj.status).toBe(201);
      const got = await t.http.get(`/studio/projects/${pj.body.id}`).set(u.auth);
      expect(got.body.idea).toBe(x);
      expect(got.headers['content-type']).toContain('application/json');
      const c = await t.http.post(`/prompts/${pr!.id}/comments`).set(u.auth).send({ kind: 'comment', text: x });
      expect(c.status, x).toBe(201);
      if (c.body.comment.status === 'visible') expect(c.body.comment.text).toBe(x);
    }
    const list = await t.http.get(`/prompts/${pr!.id}/comments`).set(u.auth);
    expect(list.headers['content-type']).toContain('application/json');
    expect(list.headers['content-type']).not.toContain('html');
  });

  test('QA-I1: NUL byte in free-text fields must be 4xx, not 500 (postgres rejects NUL)', async () => {
    const u = await t.createUser();
    const statuses: string[] = [];
    for (const [m, p, body] of [
      ['patch', '/me', { displayName: 'a\u0000b' }],
      ['post', '/studio/projects', { source: 'idea', idea: 'a\u0000b' }],
      ['post', '/support', { subject: 'a\u0000b', message: 'm\u0000m' }],
      ['post', '/assistant/profiles', { topic: 'a\u0000b' }],
      ['post', '/wallet/promo', { code: 'A\u0000B' }],
    ] as const) {
      const r = await t.http[m](p).set(u.auth).send(body);
      statuses.push(`${m} ${p} -> ${r.status}`);
    }
    expect(statuses.filter((x) => x.endsWith('500'))).toEqual([]);
  });
});

describe('dev login and test payments in production', () => {
  test('POST /auth/dev is 404 when NODE_ENV=production even with DEV_LOGIN=1', async () => {
    const prod = await createTestApp({ nodeEnv: 'production', devLogin: true });
    try {
      const r = await prod.http.post('/auth/dev').send({ name: 'Admin' });
      expect(r.status).toBe(404);
      expect(r.body.token).toBeUndefined();
      const pk = (await prod.db.insert(creditPackages).values({ slug: 'p', name: 'P', credits: 10, bonusCredits: 0, priceUzs: 1000, priceStars: 10, sort: 1 }).returning())[0]!;
      const u = await prod.createUser();
      const c = await prod.http.post('/wallet/checkout').set(u.auth).send({ packageId: pk.id, provider: 'test' });
      expect(c.status).toBe(503);
      expect(c.body.code).toBe('PROVIDER_DISABLED');
      expect((await prod.get(WalletService).getBalance(u.userId)).cash).toBe(0);
    } finally {
      await prod.close();
    }
  });

  test('POST /auth/dev is 404 when DEV_LOGIN is off; "Admin" in dev does not grant admin to a fresh DB', async () => {
    expect((await t.http.post('/auth/dev').send({ name: 'x' })).status).toBe(404);
    const dev = await createTestApp({ devLogin: true });
    try {
      const r = await dev.http.post('/auth/dev').send({ name: 'Admin' });
      expect(r.status).toBe(200);
      expect(r.body.user.role ?? 'user').toBe('user'); // admin only exists when the seed created it
    } finally {
      await dev.close();
    }
  });

  test('dev login input torture: huge / non-string / array names never 500', async () => {
    const dev = await createTestApp({ devLogin: true });
    try {
      for (const body of [{ name: 'x'.repeat(61) }, { name: 5 }, { name: ['a'] }, { name: '' }, { name: '   ' }, '', 'str', [], null, { ref: 'x'.repeat(33) }, { ref: 5 }, { name: '<script>' }, { name: '😀'.repeat(60) }]) {
        const r = await dev.http.post('/auth/dev').send(body as object);
        expect(r.status, JSON.stringify(body)).toBeLessThan(500);
      }
    } finally {
      await dev.close();
    }
  });
});

describe('telegram initData tampering', () => {
  const now = () => Math.floor(Date.now() / 1000);
  const good = (over: Record<string, unknown> = {}) => signInitData({ user: { id: 777, first_name: 'Ali' }, auth_date: now(), ...over }, TEST_BOT_TOKEN);
  const login = (initData: string) => t.http.post('/auth/telegram').send({ initData });

  test('valid initData logs in; every tamper is 401', async () => {
    expect((await login(good())).status).toBe(200);
    const valid = good();
    const p = new URLSearchParams(valid);
    const tamper = (fn: (q: URLSearchParams) => void) => {
      const q = new URLSearchParams(valid);
      fn(q);
      return q.toString();
    };
    const cases: [string, string][] = [
      ['changed user id', tamper((q) => q.set('user', JSON.stringify({ id: 1, first_name: 'Ali' })))],
      ['changed auth_date', tamper((q) => q.set('auth_date', String(now() + 5)))],
      ['hash flipped', tamper((q) => q.set('hash', (q.get('hash')!.slice(0, 63) + (q.get('hash')!.endsWith('0') ? '1' : '0'))))],
      ['hash removed', tamper((q) => q.delete('hash'))],
      ['hash empty', tamper((q) => q.set('hash', ''))],
      ['hash uppercase garbage', tamper((q) => q.set('hash', 'Z'.repeat(64)))],
      ['hash too short', tamper((q) => q.set('hash', 'ab'))],
      ['extra field', tamper((q) => q.set('is_admin', '1'))],
      ['signed with another bot token', signInitData({ user: { id: 777, first_name: 'Ali' }, auth_date: now() }, '999:OTHER')],
      ['expired 25h', good({ auth_date: now() - 25 * 3600 })],
      ['future 10min', good({ auth_date: now() + 600 })],
      ['auth_date non numeric', good({ auth_date: 'yesterday' })],
      ['auth_date float', good({ auth_date: String(now()) + '.5' })],
      ['user not json', good({ user: 'not-json' })],
      ['user id string', good({ user: { id: '777', first_name: 'A' } })],
      ['user id float', good({ user: { id: 7.5, first_name: 'A' } })],
      ['user id huge', good({ user: { id: 1e30, first_name: 'A' } })],
      ['user null', good({ user: 'null' })],
      ['user array', good({ user: '[]' })],
      ['empty string', ''],
      ['garbage', 'abc'],
    ];
    void p;
    for (const [label, init] of cases) {
      const r = await login(init);
      expect(r.status, label).toBe(init === '' ? 400 : 401);
    }
    for (const body of [{}, { initData: 5 }, { initData: null }, { initData: ['a'] }, { initData: 'x'.repeat(100_000) }, null, 'str']) {
      const r = await t.http.post('/auth/telegram').send(body as object);
      expect(r.status, JSON.stringify(body)?.slice(0, 40)).toBeLessThan(500);
    }
  });

  test('replaying a valid initData is allowed within 24h (same user), and one Telegram id maps to one user + one welcome bonus', async () => {
    const init = good();
    const rs = await Promise.all(Array.from({ length: 10 }, () => login(init)));
    expect(rs.every((r) => r.status === 200)).toBe(true);
    expect(new Set(rs.map((r) => r.body.user.id)).size).toBe(1);
    const bal = await t.get(WalletService).getBalance(rs[0]!.body.user.id);
    expect(bal.bonus).toBe(rs[0]!.body.balance.bonus);
  });

  test('QA-I1b: referral ref with NUL/odd chars on /auth/telegram must not 500', async () => {
    for (const ref of ["'; drop table users;--", 'x'.repeat(33), '   ', '\u0000']) {
      const r = await t.http.post('/auth/telegram').send({ initData: good({ user: { id: Math.floor(Math.random() * 1e9), first_name: 'R' } }), ref });
      expect(r.status, ref).toBeLessThan(500);
    }
  });
});

describe('comments: moderation edge, reports, cross-prompt parents', () => {
  test('reply parent from another prompt is rejected; self-report refused; report of unknown comment 404', async () => {
    const [p1, p2] = await Promise.all(
      [1, 2].map(async (i) => (await t.db.insert(prompts).values({ title: `Bepul prompt ${i} matni`, body: `body ${i} free text`, type: 'text', kind: 'free', status: 'published' }).returning())[0]!),
    );
    const u = await t.createUser({ createdAt: new Date(Date.now() - 3 * 86400_000) });
    const c = await t.http.post(`/prompts/${p1!.id}/comments`).set(u.auth).send({ kind: 'comment', text: 'salom' });
    expect(c.status).toBe(201);
    const bad = await t.http.post(`/prompts/${p2!.id}/comments`).set(u.auth).send({ kind: 'comment', text: 'javob', parentId: c.body.comment.id });
    expect(bad.status).toBe(400);
    expect((await t.http.post(`/prompts/comments/${c.body.comment.id}/report`).set(u.auth).send({ reason: 'spam' })).status).toBe(400);
    expect((await t.http.post(`/prompts/comments/${UUID}/report`).set(u.auth).send({ reason: 'spam' })).status).toBe(404);
  });

  test('QA-S2: 3 throwaway accounts cannot hide a prompt (flagged for moderation); 3 established accounts can', async () => {
    const author = await t.createUser();
    const [pr] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'Raqobatchi promptlari', body: 'b'.repeat(30), type: 'text', kind: 'free', status: 'published' }).returning();
    for (let i = 0; i < 3; i++) {
      const fresh = await t.createUser();
      expect((await t.http.post(`/prompts/${pr!.id}/report`).set(fresh.auth).send({ reason: 'spam' })).status).toBe(200);
    }
    const [row] = await t.db.select({ status: prompts.status, reason: prompts.statusReason }).from(prompts).where(eq(prompts.id, pr!.id));
    expect(row).toEqual({ status: 'published', reason: 'REPORTS_REVIEW' });
    // established reporters: >= 7 days old with prior activity (a comment)
    const [other] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'Boshqa prompt', body: 'c'.repeat(30), type: 'text', kind: 'free', status: 'published' }).returning();
    for (let i = 0; i < 3; i++) {
      const old = await t.createUser({ createdAt: new Date(Date.now() - 10 * 86400_000) });
      await t.db.insert(comments).values({ promptId: other!.id, userId: old.userId, kind: 'comment', text: 'salom', status: 'visible' });
      await t.http.post(`/prompts/${other!.id}/report`).set(old.auth).send({ reason: 'spam' });
    }
    const [row2] = await t.db.select({ status: prompts.status }).from(prompts).where(eq(prompts.id, other!.id));
    expect(row2!.status).toBe('hidden');
  });

  test('comments table never stores a rejected leak as visible', async () => {
    const rows = await t.db.select().from(comments);
    expect(rows.filter((r) => r.statusReason === 'LEAK' && r.status === 'visible')).toHaveLength(0);
  });
});
