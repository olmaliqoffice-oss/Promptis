/**
 * API base URL. Default `/api`: same origin, proxied by the Next rewrite in next.config.ts to
 * API_INTERNAL_URL (so a single HTTPS tunnel serves web + API in Telegram). NEXT_PUBLIC_API_URL overrides.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');

/**
 * Absolute-from-root URL for API-served media: `fileUrl('avatars/a.png')` / `fileUrl('/files/avatars/a.png')`
 * -> `/api/files/avatars/a.png`. Full http(s)/data/blob URLs pass through unchanged; null stays null.
 */
export function fileUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  // The API may build absolute URLs from its own base (e.g. http://localhost:4000/files/x.png); those are
  // unreachable through a tunnel / from a phone, so route local ones through the same-origin proxy.
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/files\/.*)$/i.exec(pathOrUrl);
  if (local) return `${API_URL}${local[3]}`;
  if (/^(https?:|data:|blob:)/i.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl.startsWith(`${API_URL}/`)) return pathOrUrl;
  const clean = pathOrUrl.replace(/^\/+/, '');
  return `${API_URL}/${clean.startsWith('files/') ? clean : `files/${clean}`}`;
}

/** Base for a request: on the server (RSC/SSR) a relative `/api` has no origin, so go straight to the API. */
function requestBase(): string {
  if (typeof window === 'undefined' && API_URL.startsWith('/'))
    return (process.env.API_INTERNAL_URL ?? 'http://localhost:4000').replace(/\/$/, '');
  return API_URL;
}

/** Requests are aborted after this many ms unless `timeoutMs` says otherwise. */
export const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Every failed request becomes an ApiError.
 * - HTTP errors: `status` is the HTTP status; `code`/`message` come from the JSON body
 *   (Nest shape `{ statusCode, message, error }` or our `{ code, message }`).
 * - No response: `status` is 0 and `code` is `'network'` or `'timeout'`.
 * A request aborted by the caller's own `signal` re-throws the AbortError instead (ignore it).
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string | null,
    message: string,
    public readonly body: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  /** API unreachable (down, offline, timeout). */
  get isNetwork(): boolean {
    return this.status === 0;
  }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiFetchOptions {
  method?: HttpMethod;
  /** Plain values are sent as JSON; FormData/Blob are sent as-is (multipart uploads). */
  body?: unknown;
  /** Bearer token. Prefer `useSession().authedFetch`, which fills this in. */
  token?: string | null;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    (typeof FormData !== 'undefined' && body instanceof FormData) ||
    (typeof Blob !== 'undefined' && body instanceof Blob) ||
    (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams)
  );
}

async function readBody(res: Response): Promise<unknown> {
  if (res.status === 204) return undefined;
  const text = await res.text();
  if (!text) return undefined;
  if ((res.headers.get('content-type') ?? '').includes('json')) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

function errorFrom(status: number, body: unknown): ApiError {
  let code: string | null = null;
  let message = `API request failed with status ${status}`;
  if (body && typeof body === 'object') {
    const b = body as { code?: unknown; error?: unknown; message?: unknown };
    if (typeof b.code === 'string') code = b.code;
    else if (typeof b.error === 'string') code = b.error;
    if (typeof b.message === 'string') message = b.message;
    else if (Array.isArray(b.message)) message = b.message.join('; ');
  }
  return new ApiError(status, code, message, body);
}

/** Typed fetch against the Promtis API (`NEXT_PUBLIC_API_URL`). Resolves with the parsed JSON body. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
  let payload: BodyInit | undefined;
  if (body !== undefined) {
    if (isRawBody(body)) payload = body;
    else {
      payload = JSON.stringify(body);
      headers['Content-Type'] = 'application/json';
    }
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }

  let res: Response;
  try {
    res = await fetch(`${requestBase()}${path}`, { method, headers, body: payload, signal: controller.signal });
  } catch (err) {
    if (signal?.aborted) throw err;
    if (timedOut) throw new ApiError(0, 'timeout', 'API request timed out');
    throw new ApiError(0, 'network', 'API is unreachable');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }

  const data = await readBody(res);
  if (!res.ok) throw errorFrom(res.status, data);
  return data as T;
}
