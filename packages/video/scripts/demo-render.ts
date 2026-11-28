// Renders the built-in demo props for each style (no API needed):
//   pnpm --filter @promtis/video exec tsx scripts/demo-render.ts [style] [outDir]
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { demoProps } from '../src/demo';
import { renderStudioVideo } from '../src/render';
import type { TemplateStyle } from '../src/types';

const styles = (process.argv[2] ? [process.argv[2]] : ['product', 'kinetic', 'flat', 'cinematic']) as TemplateStyle[];
const out = resolve(process.argv[3] ?? './out');
mkdirSync(out, { recursive: true });
for (const s of styles) {
  const t = Date.now();
  const r = await renderStudioVideo({ props: demoProps(s), assetsRoot: out, outPath: `${out}/${s}.mp4`, coverPath: `${out}/${s}.jpg`, onProgress: () => {} });
  console.log(`${s}: ${r.sizeBytes} bytes, ${r.durationS}s, ${((Date.now() - t) / 1000).toFixed(1)}s`);
}
process.exit(0);
