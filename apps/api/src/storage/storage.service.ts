import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve, sep } from 'node:path';

export interface StoredFile {
  /** storage key, e.g. `2026/11/3f2c....png` (forward slashes, no leading slash) */
  key: string;
  /** relative URL `/files/<key>` (the web proxies /files/* to the API; works through the Telegram tunnel) */
  url: string;
}

const KEY_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;

/** True for keys made only of safe path segments (no `..`, no absolute paths, no backslashes). */
export function isSafeKey(key: string): boolean {
  return key.length <= 300 && KEY_RE.test(key) && !key.split('/').some((s) => s === '.' || s === '..');
}

/**
 * Local-disk object storage under FILES_DIR, served at GET /files/<key>.
 * Later swapped for R2/S3 with the same interface.
 */
export class StorageService {
  readonly root: string;

  constructor(
    filesDir: string,
    private readonly publicApiUrl: string,
  ) {
    this.root = resolve(filesDir);
  }

  /** Save under a new random key `<yyyy>/<mm>/<uuid>.<ext>`. */
  async save(buffer: Buffer, ext: string, _mime?: string): Promise<StoredFile> {
    const now = new Date();
    const cleanExt = ext.replace(/^\./, '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}.${cleanExt}`;
    return this.put(key, buffer);
  }

  /** Save under an explicit key (overwrites). Used by seed data for stable, idempotent keys. */
  async put(key: string, buffer: Buffer): Promise<StoredFile> {
    const path = this.pathFor(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, buffer);
    return { key, url: this.urlFor(key) };
  }

  async read(key: string): Promise<Buffer> {
    return readFile(this.pathFor(key));
  }

  exists(key: string): boolean {
    return isSafeKey(key) && existsSync(this.pathFor(key));
  }

  /** Relative URL stored in DB columns and returned to clients: `/files/<key>`. */
  urlFor(key: string): string {
    return `/files/${key}`;
  }

  /** Absolute URL `${PUBLIC_API_URL}/files/<key>` for places outside the web app (e.g. Telegram bot messages). */
  absoluteUrlFor(key: string): string {
    return `${this.publicApiUrl}/files/${key}`;
  }

  /** Storage key for one of our own file URLs (absolute or `/files/...`), else undefined. */
  keyFromUrl(url: string): string | undefined {
    const m = /(?:^|\/)files\/(.+)$/.exec(url.startsWith(this.publicApiUrl) ? url.slice(this.publicApiUrl.length) : url);
    const key = m?.[1];
    return key && isSafeKey(key) ? key : undefined;
  }

  /** Absolute disk path for a key; throws on unsafe keys (path traversal). */
  pathFor(key: string): string {
    if (!isSafeKey(key)) throw new Error('Unsafe storage key');
    const p = resolve(this.root, ...key.split('/'));
    if (isAbsolute(key) || (p !== this.root && !p.startsWith(this.root + sep))) throw new Error('Unsafe storage key');
    return p;
  }
}
