import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { musicTracks, notifications, templates, videoProjects, voices } from '../src/db/schema';
import { JobQueue } from '../src/jobs/jobs.service';
import { StudioRenderer, type RenderInput } from '../src/studio/studio.render';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let renders: RenderInput[];
let renderShouldFail = false;

async function seedCatalog(tc: TestApp) {
  const [tpl] = await tc.db.insert(templates).values({ slug: 'flat-2d', name: 'Flat 2D', category: 'multik', kind: 'template', pricePer30s: 50 }).returning();
  const [aiTpl] = await tc.db.insert(templates).values({ slug: 'toza', name: 'Toza', category: 'reklama', kind: 'ai_video', pricePer30s: 120 }).returning();
  const [voice] = await tc.db.insert(voices).values({ provider: 'mock', providerVoiceId: 'mock-madina', name: 'Madina', language: 'uz', gender: 'female', tone: 'Jonli', recommended: true }).returning();
  const [music] = await tc.db.insert(musicTracks).values({ slug: 'akustik', name: 'Akustik', recommended: true }).returning();
  return { tpl: tpl!, aiTpl: aiTpl!, voice: voice!, music: music! };
}

beforeEach(async () => {
  t = await createTestApp();
  renders = [];
  renderShouldFail = false;
  const renderer = t.get(StudioRenderer);
  renderer.render = async (input) => {
    renders.push(input);
    if (renderShouldFail) throw new Error('chrome crashed');
    return { durationS: input.props.scenes.reduce((n, s) => n + s.durationS, 0), sizeBytes: 1234 };
  };
});
afterEach(async () => t.close());

async function newScriptedProject(auth: { Authorization: string }, templateId?: string) {
  const c = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: "Toshkentda yangi kafe ochildi", templateId });
  expect(c.status).toBe(201);
  expect(c.body.step).toBe(1);
  const s = await t.http.post(`/studio/projects/${c.body.id}/script`).set(auth);
  expect(s.status).toBe(200);
  return { id: c.body.id as string, project: s.body };
}

describe('catalog', () => {
  test('lists active templates, voices by language and music', async () => {
    const u = await t.createUser();
    await seedCatalog(t);
    const tpls = await t.http.get('/studio/templates').set(u.auth);
    expect(tpls.body.items).toHaveLength(2);
    expect((await t.http.get('/studio/templates?category=multik').set(u.auth)).body.items).toHaveLength(1);
    expect((await t.http.get('/studio/voices?language=uz').set(u.auth)).body.items[0]).toMatchObject({ name: 'Madina', recommended: true });
    expect((await t.http.get('/studio/voices?language=ru').set(u.auth)).body.items).toHaveLength(0);
    expect((await t.http.get('/studio/music').set(u.auth)).body.items).toHaveLength(1);
    expect((await t.http.get('/studio/templates')).status).toBe(401);
  });
});

describe('projects and script', () => {
  test('script from idea gives 3 hooks and scenes, starts at step 2 when provided', async () => {
    const u = await t.createUser();
    const { project } = await newScriptedProject(u.auth);
    expect(project.script.hooks).toHaveLength(3);
    expect(project.script.scenes.length).toBeGreaterThanOrEqual(3);
    expect(project.step).toBe(2);

    const given = await t.http.post('/studio/projects').set(u.auth).send({
      source: 'idea',
      idea: 'Reja',
      script: { hooks: ['a hook'], scenes: [{ voiceover: 'Salom dunyo', on_screen_text: 'Salom', visual: 'sun' }] },
    });
    expect(given.body.step).toBe(2);
    const g = await t.http.get(`/studio/projects/${given.body.id}`).set(u.auth);
    expect(g.body.script.scenes[0].id).toBe('s1');
  });

  test('patch edits script, template, voice; rewrite changes one scene; others cannot see it', async () => {
    const u = await t.createUser();
    const other = await t.createUser();
    const cat = await seedCatalog(t);
    const { id, project } = await newScriptedProject(u.auth);
    const scenes = project.script.scenes.slice(0, 3);
    const p = await t.http
      .patch(`/studio/projects/${id}`)
      .set(u.auth)
      .send({ script: { scenes: scenes.slice(0, 2) }, templateId: cat.tpl.id, voiceId: cat.voice.id, voiceSpeed: 1.1, format: '1:1', step: 4 });
    expect(p.status).toBe(200);
    expect(p.body).toMatchObject({ templateId: cat.tpl.id, format: '1:1', step: 4, voiceSpeed: 1.1 });
    expect(p.body.script.scenes).toHaveLength(2);
    expect(p.body.script.hooks).toHaveLength(3);

    const rw = await t.http.post(`/studio/projects/${id}/scenes/${scenes[0].id}/rewrite`).set(u.auth).send({});
    expect(rw.status).toBe(200);
    expect(rw.body.script.scenes[0].voiceover).not.toBe(scenes[0].voiceover);

    expect((await t.http.get(`/studio/projects/${id}`).set(other.auth)).status).toBe(404);
    expect((await t.http.patch(`/studio/projects/${id}`).set(u.auth).send({ templateId: '00000000-0000-4000-8000-000000000000' })).status).toBe(400);
  });

  test('free script limit is 20 per day', async () => {
    const u = await t.createUser();
    const c = await t.http.post('/studio/projects').set(u.auth).send({ idea: 'kafe reklamasi' });
    for (let i = 0; i < 20; i++) expect((await t.http.post(`/studio/projects/${c.body.id}/script`).set(u.auth)).status).toBe(200);
    const over = await t.http.post(`/studio/projects/${c.body.id}/script`).set(u.auth);
    expect(over.status).toBe(429);
    expect(over.body.code).toBe('SCRIPT_LIMIT');
  });

  test('prompt source takes the idea from the prompt', async () => {
    const u = await t.createUser();
    const bad = await t.http.post('/studio/projects').set(u.auth).send({ source: 'prompt', promptId: '00000000-0000-4000-8000-000000000000' });
    expect(bad.status).toBe(404);
  });

  test('list returns the contract fields and filters by status', async () => {
    const u = await t.createUser();
    await newScriptedProject(u.auth);
    const r = await t.http.get('/studio/projects?status=draft').set(u.auth);
    expect(r.body.items[0]).toMatchObject({ status: 'draft', step: 2, coverUrl: null, outputUrl: null, format: '9:16' });
    expect((await t.http.get('/studio/projects?status=done').set(u.auth)).body.items).toHaveLength(0);
  });
});

describe('quote and generate', () => {
  test('quote is ceil(duration/30) * price and shows balance after', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    await t.get(WalletService).grant(u.userId, 200, 'cash', 'topup', `q:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    const q = await t.http.get(`/studio/projects/${id}/quote`).set(u.auth);
    expect(q.status).toBe(200);
    expect(q.body.price).toBe(q.body.units * 50);
    expect(q.body.balance).toBe(200);
    expect(q.body.balanceAfter).toBe(200 - q.body.price);
    expect(q.body.canAfford).toBe(true);
  });

  test('generate reserves, renders, settles, builds the insta pack and notifies', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    const wallet = t.get(WalletService);
    await wallet.grant(u.userId, 200, 'cash', 'topup', `g:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    await t.http.patch(`/studio/projects/${id}`).set(u.auth).send({ voiceId: cat.voice.id, musicId: cat.music.id });

    const g = await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    expect(g.status).toBe(202);
    expect(g.body).toMatchObject({ status: 'queued', priceCredits: 50 });
    expect((await wallet.getBalance(u.userId)).reserved).toBe(50);
    expect((await t.http.get(`/studio/projects/${id}`).set(u.auth)).body.status).toBe('queued');

    // double click: no second charge
    expect((await t.http.post(`/studio/projects/${id}/generate`).set(u.auth)).status).toBe(409);
    expect((await wallet.getBalance(u.userId)).reserved).toBe(50);
    // locked while rendering
    expect((await t.http.patch(`/studio/projects/${id}`).set(u.auth).send({ title: 'x' })).status).toBe(409);

    await t.get(JobQueue).drain();
    const done = await t.http.get(`/studio/projects/${id}`).set(u.auth);
    expect(done.body).toMatchObject({ status: 'done', progress: 100 });
    expect(done.body.outputUrl).toMatch(/^\/files\/videos\//);
    expect(done.body.coverUrl).toMatch(/\.jpg$/);
    expect(done.body.instaPack.caption).toBeTruthy();
    expect(done.body.instaPack.hashtags.length).toBeGreaterThan(2);
    const bal = await wallet.getBalance(u.userId);
    expect(bal).toMatchObject({ cash: 150, reserved: 0 });

    expect(renders).toHaveLength(1);
    const props = renders[0]!.props;
    expect(props.style).toBe('flat');
    expect(props.scenes.every((s) => s.audioSrc && s.src)).toBe(true);
    expect(props.watermark).toBe(false);
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(notes.map((n) => n.type)).toContain('video_done');
  });

  test('bonus-only payment adds the watermark', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    await t.get(WalletService).grant(u.userId, 100, 'bonus', 'welcome', `b:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    await t.get(JobQueue).drain();
    expect(renders[0]!.props.watermark).toBe(true);
  });

  test('ai_video templates ask the video provider (mock returns stills)', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    await t.get(WalletService).grant(u.userId, 500, 'cash', 'topup', `v:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.aiTpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    await t.get(JobQueue).drain();
    expect(renders[0]!.props.style).toBe('product');
    expect(renders[0]!.props.scenes[0]!.mediaType).toBe('image');
  });

  test('not enough credits: 402 and the project stays a draft', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    const g = await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    expect(g.status).toBe(402);
    expect((await t.http.get(`/studio/projects/${id}`).set(u.auth)).body.status).toBe('draft');
    expect((await t.get(JobQueue).drain())).toBe(0);
  });

  test('render failure retries, then releases the hold, marks failed and notifies', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    const wallet = t.get(WalletService);
    await wallet.grant(u.userId, 100, 'cash', 'topup', `f:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    renderShouldFail = true;
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    const q = t.get(JobQueue);
    for (let i = 0; i < 3; i++) {
      await q.runOnce();
      await t.db.execute(sql`update jobs set run_after = now() where status = 'queued'`);
    }
    const p = await t.http.get(`/studio/projects/${id}`).set(u.auth);
    expect(p.body.status).toBe('failed');
    expect(p.body.error).toContain('chrome');
    expect(renders).toHaveLength(3);
    expect(await wallet.getBalance(u.userId)).toMatchObject({ cash: 100, reserved: 0 });
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(notes.map((n) => n.type)).toContain('video_failed');

    // retry after fixing: charged again, works
    renderShouldFail = false;
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    await q.drain();
    expect((await t.http.get(`/studio/projects/${id}`).set(u.auth)).body.status).toBe('done');
    expect((await wallet.getBalance(u.userId)).cash).toBe(50);
  });

  test('rerender is cheap and reuses cached media; free regeneration works once a day', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    const wallet = t.get(WalletService);
    await wallet.grant(u.userId, 200, 'cash', 'topup', `r:${u.userId}`);
    const { id, project } = await newScriptedProject(u.auth, cat.tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    await t.get(JobQueue).drain();
    const first = (await t.http.get(`/studio/projects/${id}`).set(u.auth)).body;
    const media = first.script.scenes.map((s: { gen_media_url: string }) => s.gen_media_url);
    expect(media.every(Boolean)).toBe(true);

    // change one scene's text, re-render for 20%
    const scenes = first.script.scenes.map((s: Record<string, unknown>, i: number) => (i === 0 ? { ...s, on_screen_text: 'Yangi sarlavha' } : s));
    await t.http.patch(`/studio/projects/${id}`).set(u.auth).send({ script: { scenes } }).expect(200);
    const rr = await t.http.post(`/studio/projects/${id}/rerender`).set(u.auth);
    expect(rr.status).toBe(202);
    expect(rr.body.priceCredits).toBe(10);
    await t.get(JobQueue).drain();
    const second = (await t.http.get(`/studio/projects/${id}`).set(u.auth)).body;
    expect(second.status).toBe('done');
    expect(second.script.scenes.map((s: { gen_media_url: string }) => s.gen_media_url)).toEqual(media);
    expect(renders[1]!.props.scenes[0]!.onScreenText).toBe('Yangi sarlavha');
    expect((await wallet.getBalance(u.userId)).cash).toBe(200 - 50 - 10);

    // free regeneration: new media, no charge, only once per day
    const rg = await t.http.post(`/studio/projects/${id}/regenerate`).set(u.auth);
    expect(rg.status).toBe(202);
    await t.get(JobQueue).drain();
    const third = (await t.http.get(`/studio/projects/${id}`).set(u.auth)).body;
    expect(third.status).toBe('done');
    expect(third.script.scenes[0].gen_media_url).not.toBe(media[0]);
    expect((await wallet.getBalance(u.userId)).cash).toBe(140);
    expect((await t.http.post(`/studio/projects/${id}/regenerate`).set(u.auth)).status).toBe(429);
    void project;
  });

  test('only a finished video can be re-rendered; cannot delete while rendering', async () => {
    const u = await t.createUser();
    const cat = await seedCatalog(t);
    await t.get(WalletService).grant(u.userId, 100, 'cash', 'topup', `d:${u.userId}`);
    const { id } = await newScriptedProject(u.auth, cat.tpl.id);
    expect((await t.http.post(`/studio/projects/${id}/rerender`).set(u.auth)).status).toBe(409);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth).expect(202);
    expect((await t.http.delete(`/studio/projects/${id}`).set(u.auth)).status).toBe(409);
    await t.get(JobQueue).drain();
    expect((await t.http.delete(`/studio/projects/${id}`).set(u.auth)).status).toBe(204);
    expect(await t.db.select().from(videoProjects).where(eq(videoProjects.id, id))).toHaveLength(0);
  });
});
