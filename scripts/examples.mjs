// Pictures for the studio page's two example requests: node scripts/examples.mjs
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync('public/examples', { recursive: true });
const codes = [...readFileSync('src/examples.ts', 'utf8').matchAll(/code: '([^']+)'/g)].map((m) => m[1]);
await Promise.all(codes.map(async (c, i) => {
  const p = await b.newPage({ viewport: { width: 1072, height: 800 } });
  await p.goto(`http://localhost:5199/?still#${c}`); await p.waitForFunction(() => window.stage?.converged, null, { timeout: 60000 });
  await p.addStyleTag({ content: '#app > :not(canvas) { display: none !important; }' });
  const png = (await p.screenshot()).toString('base64');
  const url = await p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 804; c.height = 600; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 804, 600); return c.toDataURL('image/webp', 0.82); }, png);
  writeFileSync(`public/examples/${i + 1}.webp`, Buffer.from(url.split(',')[1], 'base64')); console.log(c, await p.evaluate(() => now().style));
}));
await b.close();
