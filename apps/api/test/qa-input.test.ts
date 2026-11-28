/**
 * QA (2026-11-29) Area 1 - input torture. Every route gets path/query/body garbage; the contract is
 * "4xx with the standard error shape, never 5xx". NUL bytes are covered separately (qa-security QA-I1).
 */
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { musicTracks, prompts, templates, voices } from '../src/db/schema';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let auth: { Authorization: string };
let ids: { prompt: string; project: string; profile: string; planItem: string; comment: string };

beforeAll(async () => {
  t = await createTestApp();
  const u = await t.createUser({ createdAt: new Date(Date.now() - 5 * 86400_000) });
  auth = u.auth;
  await t.db.insert(templates).values({ slug: 'flat', name: 'Flat', category: 'multik', kind: 'template', pricePer30s: 10 });
  await t.db.insert(voices).values({ provider: 'mock', providerVoiceId: 'v', name: 'V', language: 'uz', gender: 'female', tone: 'x' });
  await t.db.insert(musicTracks).values({ slug: 'm', name: 'M' });
  const [p] = await t.db.insert(prompts).values({ title: 'Input fuzz prompt', body: 'free body here', type: 'text', kind: 'free', status: 'published' }).returning();
  const proj = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: 'fuzz g\'oya' });
  const prof = await t.http.post('/assistant/profiles').set(auth).send({ topic: 'x' });
  const item = await t.http.post('/assistant/plan').set(auth).send({ date: '2026-12-01', format: 'reels', topic: 'fuzz' });
  const c = await t.http.post(`/prompts/${p!.id}/comments`).set(auth).send({ kind: 'comment', text: 'salom' });
  ids = { prompt: p!.id, project: proj.body.id, profile: prof.body.profile.id, planItem: item.body.item?.id ?? item.body.id, comment: c.body.comment.id };
}, 60_000);
afterAll(async () => t.close());

const WEIRD: unknown[] = [
  '', ' ', 'x'.repeat(10_000), '😀'.repeat(2000), '‮evil‬', '<script>alert(1)</script>', "'; DROP TABLE users;--", '${7*7}', '{{7*7}}', '../../etc/passwd',
  -1, 0, 1.5, 1e308, -1e308, 2 ** 53, '9007199254740993', 'NaN', 'Infinity', true, false, null, [], [[]], {}, { a: { b: { c: 1 } } }, ['a'], [1, 2, 3], Array(500).fill('x'),
];
const KEYS = [
  'text', 'idea', 'title', 'topic', 'code', 'reason', 'details', 'stars', 'amount', 'value', 'field', 'action', 'profileId', 'ids', 'kind', 'displayName', 'locale',
  'packageId', 'planId', 'provider', 'billing', 'date', 'time', 'format', 'script', 'voiceSpeed', 'musicVolume', 'step', 'message', 'subject', 'hook', 'goal', 'name', 'niches',
  'persona', 'ref', 'language', 'inputImages', 'subtitles', 'templateId', 'voiceId', 'musicId', 'mediaUrl', 'parentId', 'projectId', 'instruction', 'payoutNumber',
  'payoutMethod', 'country', 'displayName', 'proofs', 'models', 'body', 'priceCredits', 'status', 'confirm', 'email', 'platforms', 'postsPerWeek', 'all', 'initData',
];

type M = 'get' | 'post' | 'patch' | 'delete';
const bodyRoutes = (): [M, string][] => [
  ['patch', '/me'], ['post', '/notifications/read'], ['post', '/wallet/checkout'], ['post', '/wallet/promo'],
  ['post', `/prompts/${ids.prompt}/comments`], ['post', `/prompts/${ids.prompt}/rating`], ['post', `/prompts/${ids.prompt}/report`], ['post', `/prompts/${ids.prompt}/purchase`],
  ['post', `/prompts/comments/${ids.comment}/report`],
  ['post', '/studio/projects'], ['patch', `/studio/projects/${ids.project}`], ['post', `/studio/projects/${ids.project}/scenes/s1/rewrite`],
  ['post', '/assistant/profiles'], ['patch', `/assistant/profiles/${ids.profile}`], ['post', `/assistant/profiles/${ids.profile}/answer`], ['post', '/assistant/messages'],
  ['post', '/assistant/plan'], ['patch', `/assistant/plan/${ids.planItem}`], ['post', `/assistant/messages/${UUID}/plan`], ['post', `/assistant/messages/${UUID}/regenerate`],
  ['post', '/creator/apply'], ['patch', '/creator/payout-method'], ['post', '/creator/prompts'], ['patch', `/creator/prompts/${UUID}`], ['post', '/creator/payouts'],
  ['patch', '/settings'], ['post', '/support'], ['post', '/auth/telegram'], ['post', '/auth/dev'], ['post', '/payments/click/webhook'], ['post', '/payments/payme/webhook'],
];
const UUID = '11111111-1111-4111-8111-111111111111';

const NUL = (v: unknown) => typeof v === 'string' && v.includes('\u0000');

function checkShape(r: { status: number; body: Record<string, unknown> }, label: string) {
  if (r.status >= 400 && r.status < 500) {
    // webhooks answer in the provider's own format (click: {error}, payme: JSON-RPC)
    if (label.includes('/payments/')) return;
    expect(typeof r.body.statusCode, label).toBe('number');
    expect(typeof r.body.code, label).toBe('string');
    expect(typeof r.body.message, label).toBe('string');
  }
}

describe('body fuzz', () => {
  test('every body route x every key x weird values: never 5xx, 4xx has the standard error shape', async () => {
    const bad: string[] = [];
    for (const [m, path] of bodyRoutes()) {
      const bodies: unknown[] = [undefined, null, 'str', 5, [], {}, [1, 2], ...KEYS.flatMap((k) => WEIRD.filter((w) => !NUL(w)).slice(0, 14).map((w) => ({ [k]: w })))];
      // run in parallel chunks to keep the suite fast
      for (let i = 0; i < bodies.length; i += 25) {
        await Promise.all(
          bodies.slice(i, i + 25).map(async (b) => {
            const r = await t.http[m](path).set(auth).set('Content-Type', 'application/json').send(b === undefined ? '' : JSON.stringify(b));
            if (r.status >= 500) bad.push(`${m} ${path} ${JSON.stringify(b)?.slice(0, 80)} -> ${r.status}`);
            else checkShape(r as never, `${m} ${path}`);
          }),
        );
      }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 600_000);

  test('huge body (2 MB JSON) is 413 with the standard shape, malformed JSON is 400, wrong content-type is 4xx', async () => {
    const huge = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: 'x'.repeat(2 * 1024 * 1024) });
    expect(huge.status).toBe(413);
    expect(typeof huge.body.code).toBe('string');
    const bad = await t.http.post('/studio/projects').set(auth).set('Content-Type', 'application/json').send('{"idea": "unterminated');
    expect(bad.status).toBe(400);
    expect(typeof bad.body.code).toBe('string');
    for (const ct of ['text/plain', 'application/xml', 'application/x-www-form-urlencoded', 'multipart/form-data']) {
      const r = await t.http.post('/wallet/promo').set(auth).set('Content-Type', ct).send('code=X');
      expect(r.status, ct).toBeLessThan(500);
    }
  });

  test('10k-char / emoji / RTL / html text is accepted or cleanly refused on every text field', async () => {
    const ok = await t.http.post(`/prompts/${ids.prompt}/comments`).set(auth).send({ kind: 'comment', text: 'a'.repeat(2000) });
    expect(ok.status).toBe(201);
    expect((await t.http.post(`/prompts/${ids.prompt}/comments`).set(auth).send({ kind: 'comment', text: 'a'.repeat(10_000) })).status).toBe(400);
    for (const s of ['😀'.repeat(500), 'مرحبا بالعالم '.repeat(50), '<b>bold</b>', "Robert'); DROP TABLE comments;--"]) {
      const r = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: s });
      expect(r.status, s.slice(0, 20)).toBeLessThan(500);
    }
  });
});

describe('query fuzz', () => {
  const GET_ROUTES = [
    '/prompts', '/prompts/saved', '/prompts/purchased', '/home', '/search', '/notifications', '/wallet/transactions', '/studio/projects', '/studio/templates', '/studio/voices',
    '/assistant/messages', '/assistant/plan', '/creator/earnings', '/creator/prompts', `/prompts/${'__P__'}/comments`, `/prompts/${'__P__'}/similar`, `/prompts/${'__P__'}/author-prompts`,
  ];
  const QK = ['limit', 'cursor', 'q', 'before', 'type', 'sort', 'price', 'rating', 'tab', 'niche', 'model', 'authorId', 'period', 'month', 'profileId', 'status', 'category', 'language', 'kind', 'inPromtis', 'proven'];
  const QV = ['', '-1', '0', '1.5', '1e9', 'NaN', 'abc', 'x'.repeat(5000), '%', '%ZZ', '😀', '<script>', "' or 1=1--", '[]', '{}', 'true', 'null', '99999999999999999999', '2026-13-45', '../x', '1,2,3', 'a,b,c,'.repeat(100)];

  test('every GET route x every query key x weird values: never 5xx', async () => {
    const bad: string[] = [];
    for (const route of GET_ROUTES) {
      const path = route.replace('__P__', ids.prompt);
      const qs = QK.flatMap((k) => QV.map((v) => `${k}=${encodeURIComponent(v)}`));
      for (let i = 0; i < qs.length; i += 30) {
        await Promise.all(
          qs.slice(i, i + 30).map(async (q) => {
            const r = await t.http.get(`${path}?${q}`).set(auth);
            if (r.status >= 500) bad.push(`GET ${path}?${q.slice(0, 60)} -> ${r.status}`);
            else checkShape(r as never, `GET ${path}`);
          }),
        );
      }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 600_000);

  test('repeated / array query params (?limit=1&limit=2, ?q[]=a, ?q[a]=b) do not 500', async () => {
    for (const q of ['limit=1&limit=2', 'q[]=a&q[]=b', 'q[a]=b', 'type[]=image', 'sort=popular&sort=new', 'cursor[]=1', '__proto__[x]=1', 'constructor[prototype][x]=1']) {
      for (const p of ['/prompts', '/search', '/notifications', '/wallet/transactions', '/studio/projects']) {
        const r = await t.http.get(`${p}?${q}`).set(auth);
        expect(r.status, `${p}?${q}`).toBeLessThan(500);
      }
    }
  });
});

describe('path param fuzz', () => {
  const PIDS = ['abc', '0', '-1', 'null', 'undefined', '1;drop', '../x', 'a'.repeat(300), '%F0%9F%98%80', '%00', '%', '00000000-0000-0000-0000-000000000000', 'ZZZZZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZZZZZZZZZ', UUID.toUpperCase(), `${UUID}x`, '%20', '%2F', '%5C', '%252e'];

  test.fails('QA-I1c: every :id route with garbage ids is 4xx, never 5xx (%00 in /prompts/:idOrSlug is a 500)', async () => {
    const tmpl: [M, string][] = [
      ['get', '/prompts/:id'], ['post', '/prompts/:id/copy'], ['post', '/prompts/:id/save'], ['delete', '/prompts/:id/save'], ['post', '/prompts/:id/purchase'],
      ['get', '/prompts/:id/comments'], ['post', '/prompts/:id/comments'], ['post', '/prompts/:id/rating'], ['post', '/prompts/:id/report'], ['get', '/prompts/:id/similar'], ['get', '/prompts/:id/author-prompts'],
      ['post', '/prompts/comments/:id/report'],
      ['get', '/studio/projects/:id'], ['patch', '/studio/projects/:id'], ['delete', '/studio/projects/:id'], ['post', '/studio/projects/:id/script'], ['post', '/studio/projects/:id/scenes/:id/rewrite'],
      ['get', '/studio/projects/:id/quote'], ['post', '/studio/projects/:id/generate'], ['post', '/studio/projects/:id/rerender'], ['post', '/studio/projects/:id/regenerate'],
      ['get', '/assistant/profiles/:id'], ['patch', '/assistant/profiles/:id'], ['delete', '/assistant/profiles/:id'], ['post', '/assistant/profiles/:id/answer'],
      ['post', '/assistant/messages/:id/regenerate'], ['post', '/assistant/messages/:id/video'], ['post', '/assistant/messages/:id/plan'],
      ['patch', '/assistant/plan/:id'], ['delete', '/assistant/plan/:id'], ['post', '/assistant/plan/:id/video'],
      ['get', '/creator/prompts/:id'], ['patch', '/creator/prompts/:id'], ['get', '/wallet/payments/:id'], ['post', '/payments/:id/webhook'],
    ];
    const bad: string[] = [];
    for (const [m, tp] of tmpl) {
      await Promise.all(
        PIDS.map(async (id) => {
          const path = tp.replace(/:id/g, id);
          const r = await t.http[m](path).set(auth).send(m === 'get' || m === 'delete' ? undefined : {});
          if (r.status >= 500) bad.push(`${m} ${path.slice(0, 70)} -> ${r.status}`);
        }),
      );
    }
    expect(bad.slice(0, 30)).toEqual([]);
  }, 600_000);

  test('unknown routes and methods are 404 with the standard shape (no stack, no html)', async () => {
    for (const [m, p] of [['get', '/nope'], ['post', '/me/nope'], ['delete', '/me'], ['put', '/me'], ['options', '/me'], ['head', '/home'], ['get', '/%'], ['get', '/' + 'a'.repeat(5000)], ['get', '/../../etc/passwd']] as const) {
      const r = await (t.http as unknown as Record<string, (p: string) => Promise<{ status: number; text: string; body: Record<string, unknown> }>>)[m]!(p);
      expect(r.status, `${m} ${p.slice(0, 20)}`).toBeLessThan(500);
      expect(r.text ?? '', `${m} ${p.slice(0, 20)}`).not.toMatch(/at .*\.(ts|js):\d+|node_modules/);
    }
  });
});
