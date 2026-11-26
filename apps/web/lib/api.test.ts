import { afterEach, describe, expect, test, vi } from 'vitest';
import { json } from '../test/render';
import { API_URL, ApiError, apiFetch, fileUrl } from './api';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('apiFetch', () => {
  test('defaults to the same-origin /api base', () => expect(API_URL).toBe('/api'));

  test('GET sends no Content-Type and no body; token becomes a Bearer header', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({ ok: 1 }));
    await expect(apiFetch('/me', { token: 'tok' })).resolves.toEqual({ ok: 1 });
    const [url, init] = f.mock.calls[0]! as [string, RequestInit];
    expect(url).toBe('/api/me');
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBeUndefined();
    expect(headers.Authorization).toBe('Bearer tok');
    expect(init.body).toBeUndefined();
  });

  test('JSON body is serialized with Content-Type', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({}));
    await apiFetch('/me', { method: 'PATCH', body: { locale: 'ru' } });
    const init = f.mock.calls[0]![1] as RequestInit;
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"locale":"ru"}');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });

  test('FormData is sent raw (browser sets the multipart boundary)', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({}));
    const fd = new FormData();
    await apiFetch('/uploads', { method: 'POST', body: fd });
    const init = f.mock.calls[0]![1] as RequestInit;
    expect(init.body).toBe(fd);
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });

  test('204 resolves undefined', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    await expect(apiFetch('/x', { method: 'POST' })).resolves.toBeUndefined();
  });

  test('JSON error body becomes a typed ApiError', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      json({ statusCode: 402, error: 'InsufficientFunds', message: 'Not enough credits' }, 402),
    );
    const err = await apiFetch('/x').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 402, code: 'InsufficientFunds', message: 'Not enough credits' });
  });

  test('explicit `code` wins and array messages are joined', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ code: 'bad_input', error: 'Bad Request', message: ['a', 'b'] }, 400));
    await expect(apiFetch('/x')).rejects.toMatchObject({ code: 'bad_input', message: 'a; b' });
  });

  test('network failure -> ApiError status 0 / network', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const err = (await apiFetch('/x').catch((e: unknown) => e)) as ApiError;
    expect(err.isNetwork).toBe(true);
    expect(err.code).toBe('network');
  });

  test('times out -> ApiError status 0 / timeout', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          (init as RequestInit).signal!.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    );
    await expect(apiFetch('/slow', { timeoutMs: 20 })).rejects.toMatchObject({ status: 0, code: 'timeout' });
  });

  test("caller's abort re-throws the AbortError (not an ApiError)", async () => {
    vi.spyOn(global, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          (init as RequestInit).signal!.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    );
    const c = new AbortController();
    const p = apiFetch('/x', { signal: c.signal });
    c.abort();
    const err = await p.catch((e: unknown) => e);
    expect(err).not.toBeInstanceOf(ApiError);
    expect((err as Error).name).toBe('AbortError');
  });
});

describe('fileUrl', () => {
  test.each([
    [null, null],
    ['', null],
    ['avatars/a.png', '/api/files/avatars/a.png'],
    ['/files/avatars/a.png', '/api/files/avatars/a.png'],
    ['files/x.mp4', '/api/files/x.mp4'],
    ['/api/files/x.mp4', '/api/files/x.mp4'],
    ['http://localhost:4000/files/v/1.mp4', '/api/files/v/1.mp4'],
    ['https://cdn.example.com/a.png', 'https://cdn.example.com/a.png'],
    ['data:image/png;base64,AA', 'data:image/png;base64,AA'],
  ])('%s -> %s', (input, out) => expect(fileUrl(input)).toBe(out));
});
