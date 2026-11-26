import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { placeholderPng } from '../src/ai/mock/mock-providers';
import { StorageService, isSafeKey } from '../src/storage/storage.service';
import { createTestApp, type TestApp } from './app';

describe('storage', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(async () => t.close());

  test('save/read round-trip and URL shape', async () => {
    const s = t.get(StorageService);
    const f = await s.save(Buffer.from('hello'), '.TXT');
    expect(f.key).toMatch(/^\d{4}\/\d{2}\/[0-9a-f-]{36}\.txt$/);
    expect(f.url).toBe(`/files/${f.key}`);
    expect(s.absoluteUrlFor(f.key)).toBe(`http://api.test/files/${f.key}`);
    expect(s.keyFromUrl(s.absoluteUrlFor(f.key))).toBe(f.key);
    expect((await s.read(f.key)).toString()).toBe('hello');
    expect(s.keyFromUrl(f.url)).toBe(f.key);
  });

  test('GET /files/* serves files with content type', async () => {
    const s = t.get(StorageService);
    const png = placeholderPng('Salom', '1:1').buffer;
    const f = await s.put('seed/test.png', png);
    const r = await t.http.get(`/files/${f.key}`);
    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toBe('image/png');
    expect(Buffer.compare(r.body as Buffer, png)).toBe(0);
  });

  test('GET /files rejects traversal and missing files', async () => {
    for (const p of ['/files/../package.json', '/files/..%2F..%2Fpackage.json', '/files/%2e%2e/x', '/files/nope.png', '/files/.env']) {
      expect((await t.http.get(p)).status).toBe(404);
    }
    expect(isSafeKey('a/../b')).toBe(false);
    expect(isSafeKey('/etc/passwd')).toBe(false);
    expect(isSafeKey('a\\b')).toBe(false);
    expect(() => t.get(StorageService).pathFor('../x')).toThrow();
  });

  test('POST /uploads: auth required, images only, saves file', async () => {
    const u = await t.createUser();
    const png = placeholderPng('Rasm', '1:1').buffer;
    expect((await t.http.post('/uploads').attach('file', png, 'a.png')).status).toBe(401);

    const ok = await t.http.post('/uploads').set(u.auth).attach('file', png, { filename: 'a.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    expect(ok.body).toMatchObject({ mime: 'image/png', size: png.length });
    expect(Buffer.compare(await t.get(StorageService).read(ok.body.key), png)).toBe(0);

    const fake = await t.http.post('/uploads').set(u.auth).attach('file', Buffer.from('<svg/>'), { filename: 'x.png', contentType: 'image/png' });
    expect(fake.status).toBe(415);
    expect(fake.body.code).toBe('UNSUPPORTED_MEDIA_TYPE');

    expect((await t.http.post('/uploads').set(u.auth).send({})).body.code).toBe('FILE_REQUIRED');
  });

  test('POST /uploads rejects files over 10 MB', async () => {
    const u = await t.createUser();
    const big = Buffer.alloc(10 * 1024 * 1024 + 10);
    big.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const r = await t.http.post('/uploads').set(u.auth).attach('file', big, { filename: 'big.png', contentType: 'image/png' });
    expect(r.status).toBe(413);
  });
});
