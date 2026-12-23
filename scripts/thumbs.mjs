// Photograph every piece in the catalogue: node scripts/thumbs.mjs   (needs the dev server)
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 400, height: 300 } });
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.goto('http://localhost:5199/?still'); await p.waitForFunction(() => window.flat);
const all = await p.evaluate(async () => {
  const { shoot } = await import('/src/dev/thumbs.ts'), { SLOTS, STYLES } = await import('/src/catalog.ts'), gl = {}, o = {};
  for (const s of STYLES) for (const k of SLOTS) o[`${k}-${s}`] = shoot(stage, flat, k, s, gl);
  return o;
});
mkdirSync('public/thumbs', { recursive: true });
let n = 0; for (const [k, v] of Object.entries(all)) { const d = Buffer.from(v.split(',')[1], 'base64'); n += d.length; writeFileSync(`public/thumbs/${k}.webp`, d); }
console.log(Object.keys(all).length, 'pictures,', Math.round(n / 1024), 'kB');
await b.close();
