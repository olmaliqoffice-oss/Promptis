import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json } from '../test/render';
import { SessionProvider } from './session';
import { clearApiCache, useApi, type UseApiResult } from './useApi';

let result: UseApiResult<{ n: number }>;

function Probe({ path, auth }: { path: string | null; auth?: boolean | 'auto' }) {
  result = useApi<{ n: number }>(path, { auth });
  if (result.loading) return <span>loading</span>;
  if (result.error) return <span>error:{result.error.status}</span>;
  return <span>{result.data ? `n:${result.data.n}` : 'idle'}</span>;
}

describe('useApi', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearApiCache();
  });
  afterEach(() => vi.restoreAllMocks());

  test('guest: fetches anonymously and exposes data', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({ n: 1 }));
    render(
      <SessionProvider>
        <Probe path="/prompts" />
      </SessionProvider>,
    );
    expect(await screen.findByText('n:1')).toBeInTheDocument();
    expect(String(f.mock.calls[0]![0])).toBe('/api/prompts');
    expect((f.mock.calls[0]![1] as RequestInit).headers).not.toHaveProperty('Authorization');
  });

  test('authed: sends the session token', async () => {
    localStorage.setItem('promtis.token', 'tok');
    const f = vi
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(json({ user: { id: 'u', locale: 'en' }, balance: { cash: 0, bonus: 0, reserved: 0, available: 0 } }))
      .mockResolvedValueOnce(json({ n: 2 }));
    render(
      <SessionProvider>
        <Probe path="/wallet" auth />
      </SessionProvider>,
    );
    expect(await screen.findByText('n:2')).toBeInTheDocument();
    expect((f.mock.calls[1]![1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer tok' });
  });

  test('auth: true stays idle for guests (no request)', async () => {
    const f = vi.spyOn(global, 'fetch');
    render(
      <SessionProvider>
        <Probe path="/wallet" auth />
      </SessionProvider>,
    );
    expect(await screen.findByText('idle')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  test('null path is idle', async () => {
    render(
      <SessionProvider>
        <Probe path={null} />
      </SessionProvider>,
    );
    expect(await screen.findByText('idle')).toBeInTheDocument();
  });

  test('errors surface as ApiError; reload retries', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(json({}, 500)).mockResolvedValueOnce(json({ n: 3 }));
    render(
      <SessionProvider>
        <Probe path="/x" />
      </SessionProvider>,
    );
    expect(await screen.findByText('error:500')).toBeInTheDocument();
    await act(() => result.reload());
    expect(screen.getByText('n:3')).toBeInTheDocument();
  });

  test('mutate updates data locally', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ n: 1 }));
    render(
      <SessionProvider>
        <Probe path="/m" />
      </SessionProvider>,
    );
    await screen.findByText('n:1');
    act(() => result.mutate((prev) => ({ n: (prev?.n ?? 0) + 10 })));
    await waitFor(() => expect(screen.getByText('n:11')).toBeInTheDocument());
  });
});
