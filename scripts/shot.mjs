// Usage: node scripts/shot.mjs name "query" [width height dpr]
import { chromium } from 'playwright-core';
const jobs = process.argv.slice(2).map((a) => a.split('|'));
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, q, w = 1440, h = 900, dpr = 1, clip] of jobs) {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(name, m.type(), m.text().slice(0, 700)));
  p.on('pageerror', (e) => console.log(name, 'PAGEERROR', e.message));
  const t = Date.now();
  await p.goto(`http://localhost:5199/?still&${q}`);
  await p.waitForFunction(() => window.stage?.converged, null, { timeout: 90000 }).catch(() => console.log(name, 'did not converge'));
  const info = await p.evaluate(() => { const g = stage.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); let tris = 0, n = 0; stage.scene.traverse((o) => { if (o.isMesh) { n++; tris += o.geometry.attributes.position.count / 3; } }); return `${flat.style} ${e && 0 ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'} meshes ${n} tris ${Math.round(tris)}`; }).catch((e) => e.message);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `shots/${name}.png`, ...(clip && { clip: Object.fromEntries(clip.split(',').map((v, i) => [['x', 'y', 'width', 'height'][i], +v])) }) });
  console.log(name, Date.now() - t, 'ms', info);
  await p.close();
}
await b.close();
