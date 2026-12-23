// Serve the finished build from a subfolder, as GitHub Pages does, and walk through it once.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const s = createServer(async (q, r) => { const u = new URL(q.url, 'http://x').pathname.replace(/^\/halfwall\//, '') || 'index.html'; try { const f = await readFile('dist/' + u); r.setHeader('content-type', T[u.split('.').pop()] ?? 'application/octet-stream'); r.end(f); } catch { r.statusCode = 404; r.end(); } }).listen(5207);
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(), bad = [];
p.on('response', (r) => r.status() >= 400 && bad.push(r.url())); p.on('pageerror', (e) => bad.push(e.message));
await p.goto('http://localhost:5207/halfwall/?lang=en'); await p.waitForTimeout(3500);
await p.locator('#bill').tap(); await p.locator('dialog .row').first().tap(); await p.locator('#picker [data-k=cream]').tap(); await p.waitForTimeout(2500);
await p.locator('#picker [data-k=close]').tap(); await p.locator('#rooms [data-k=all]').tap(); await p.waitForTimeout(1800);
await p.locator('#bill').tap(); const total = await p.locator('.total b').innerText();
await p.locator('.acts .main').tap(); await p.fill('#f-name', 'Test'); await p.locator('form .main').tap(); await p.locator('a.main').tap(); await p.waitForURL(/studio/); await p.waitForTimeout(500);
console.log('total sent', total, '| studio shows', await p.locator('#inbox .card .num').first().innerText(), '| broken files or errors:', bad.length ? bad : 'none');
await p.locator('#inbox .card').first().tap(); await p.locator('#detail .acts .main').tap(); await p.waitForTimeout(3000); console.log('opened in 3D at', p.url(), await p.locator('#bill').innerText());
await p.goBack(); await p.locator('#inbox .card').first().tap(); await p.screenshot({ path: 'shots/built.png' });
await b.close(); s.close();
