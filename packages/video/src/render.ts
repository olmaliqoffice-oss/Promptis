/**
 * Server-side renderer (Node only): bundles `src/entry.tsx` once per process, serves local media
 * over a throwaway 127.0.0.1 static server, renders the MP4 (h264) and a JPEG cover.
 *
 *   import { renderStudioVideo } from '@promtis/video/render';
 *   await renderStudioVideo({ props, assetsRoot: FILES_DIR, outPath, coverPath, onProgress });
 *
 * Scene/music `src` values may be storage keys (`2026/11/x.png`), `/files/<key>` URLs (both served
 * from `assetsRoot`), or absolute http(s)/data URLs (used as-is).
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPOSITION_ID_CONST } from './ids';
import { FPS, totalFrames } from './timing';
import type { StudioVideoProps } from './types';

export interface RenderStudioInput {
  props: StudioVideoProps;
  /** directory media keys are resolved against (the API's FILES_DIR) */
  assetsRoot: string;
  outPath: string;
  coverPath?: string;
  /** output scale of the 1080-based canvas (default 2/3 → 720×1280 for 9:16) */
  scale?: number;
  /** Remotion tab concurrency (default 1; env REMOTION_CONCURRENCY) */
  concurrency?: number;
  onProgress?: (fraction: number) => void;
}

export interface RenderStudioResult {
  outPath: string;
  coverPath?: string;
  durationS: number;
  sizeBytes: number;
}

const ENTRY = fileURLToPath(new URL('./entry.tsx', import.meta.url));
let bundlePromise: Promise<string> | undefined;

/** Bundles the compositions once per process (webpack, ~10–30 s the first time). */
export function getBundle(): Promise<string> {
  if (!bundlePromise) {
    bundlePromise = (async () => {
      const { bundle } = await import('@remotion/bundler');
      return bundle({ entryPoint: ENTRY, enableCaching: true });
    })();
    bundlePromise.catch(() => {
      bundlePromise = undefined;
    });
  }
  return bundlePromise;
}

// One render at a time per process (Chrome + ffmpeg are heavy).
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export function renderStudioVideo(input: RenderStudioInput): Promise<RenderStudioResult> {
  return serialize(() => doRender(input));
}

async function doRender(input: RenderStudioInput): Promise<RenderStudioResult> {
  const { renderMedia, renderStill, selectComposition } = await import('@remotion/renderer');
  const serveUrl = await getBundle();
  const server = await startStaticServer(input.assetsRoot);
  try {
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const inputProps = rewriteSources(input.props, base);
    const composition = await selectComposition({ serveUrl, id: COMPOSITION_ID_CONST, inputProps });
    await mkdir(dirname(input.outPath), { recursive: true });
    const scale = input.scale ?? 2 / 3;
    const concurrency = input.concurrency ?? (Number(process.env.REMOTION_CONCURRENCY) || 1);
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation: input.outPath,
      inputProps,
      scale,
      concurrency,
      onProgress: ({ progress }) => input.onProgress?.(progress),
    });
    if (input.coverPath) {
      await mkdir(dirname(input.coverPath), { recursive: true });
      await renderStill({
        composition,
        serveUrl,
        output: input.coverPath,
        inputProps,
        frame: Math.min(Math.round(FPS * 1.2), composition.durationInFrames - 1),
        imageFormat: 'jpeg',
        scale,
      });
    }
    const size = (await stat(input.outPath)).size;
    return { outPath: input.outPath, coverPath: input.coverPath, durationS: totalFrames(input.props) / FPS, sizeBytes: size };
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
}

/** Maps storage keys and `/files/<key>` URLs to the local static server; keeps http(s)/data URLs. */
export function rewriteSources(props: StudioVideoProps, base: string): StudioVideoProps {
  const map = (src: string | null | undefined): string | null => {
    if (!src) return null;
    if (/^(https?:|data:)/i.test(src)) return src;
    const key = src.replace(/^\/?(api\/)?files\//, '').replace(/^\/+/, '');
    return `${base}/${key.split('/').map(encodeURIComponent).join('/')}`;
  };
  return {
    ...props,
    scenes: props.scenes.map((s) => ({ ...s, src: map(s.src) ?? s.src, audioSrc: map(s.audioSrc) })),
    music: { ...props.music, src: map(props.music.src) },
  };
}

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

/** Minimal read-only static server with Range support and CORS (media is fetched by headless Chrome). */
export function startStaticServer(root: string): Promise<Server> {
  const rootAbs = resolve(root);
  const server = createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
      return;
    }
    let rel: string;
    try {
      rel = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname).replace(/^\/+/, '');
    } catch {
      res.writeHead(400).end();
      return;
    }
    const path = resolve(rootAbs, ...rel.split('/'));
    if (rel.includes('..') || !(path.startsWith(rootAbs + sep)) || !existsSync(path) || !statSync(path).isFile()) {
      res.writeHead(404).end();
      return;
    }
    const size = statSync(path).size;
    const type = MIME[extname(path).toLowerCase()] ?? 'application/octet-stream';
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    if (range) {
      const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' });
      if (req.method === 'HEAD') return void res.end();
      createReadStream(path, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' });
    if (req.method === 'HEAD') return void res.end();
    createReadStream(path).pipe(res);
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => ok(server));
  });
}
