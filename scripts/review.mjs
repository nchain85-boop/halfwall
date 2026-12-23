// Fresh pictures of every state, for the design review: node scripts/review.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const out = '.impeccable/review/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const D = { viewport: { width: 1440, height: 900 } }, P = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const L = { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, T = { viewport: { width: 820, height: 1180 } };
const settle = (p) => p.waitForFunction(() => window.stage?.converged, null, { timeout: 30000 }).catch(() => console.log('did not settle'));
const shot = async (p, n, o) => { await p.waitForTimeout(350); await p.screenshot({ path: out + n + '.png', ...o }); console.log(n); };
const flat = async (o, q, n, act) => { const c = await b.newContext(o), p = await c.newPage(); await p.goto('http://localhost:5199/' + q); await settle(p); if (act) { await act(p); await settle(p); } if (n) await shot(p, n); return [c, p]; };
const lanes = [
  async () => {
    await flat(D, '?still&lang=en', 'desktop'); await flat(D, '?still&lang=en#1c-ccccccccccccccc-1100-a-45-56-100', 'desktop-cream'); await flat(D, '?still&lang=zh#1d-ddddddddddddddd-2130-a-45-56-100', 'desktop-dark-night-zh');
    await flat(D, '?still&lang=en#1j-jjjjjjjjjjjjjjj-1730-b-45-56-100', 'desktop-japan-bedroom'); await flat(D, '?still&lang=en#1r-rrrrrrrrrrrrrrr-1500-a-225-56-100', 'desktop-retro-behind');
  },
  async () => {
    await flat(P, '?still&lang=zh', 'mobile'); await flat(P, '?still&lang=en#1d-ddddddddddddddd-2130-a-45-56-100', 'mobile-dark-night'); await flat(P, '?still&lang=zh', 'mobile-picker', (p) => p.evaluate(() => choose.piece('sofa')));
    await flat(L, '?still&lang=en', 'mobile-landscape'); await flat(L, '?still&lang=en', 'mobile-landscape-picker', (p) => p.evaluate(() => choose.piece('sofa'))); await flat(T, '?still&lang=en', 'tablet');
  },
  async () => {
    const [c, p] = await flat(D, '?still&lang=en', 'desktop-picker', (p) => p.evaluate(() => choose.piece('sofa')));
    await p.evaluate(() => choose.swap('sofa', 'cream')); await settle(p); await p.click('#bill'); await p.getByRole('button', { name: 'Save this design' }).click(); await p.waitForTimeout(500); await shot(p, 'desktop-list');
    await p.locator('.acts .main').click(); await shot(p, 'desktop-send'); await p.fill('#f-name', 'Lin'); await p.fill('#f-note', 'We would like it finished before the summer.'); await p.locator('form .main').click(); await p.waitForTimeout(500); await shot(p, 'desktop-sent');
    const s = await c.newPage(); await s.goto('http://localhost:5199/studio.html'); await shot(s, 'desktop-studio', { fullPage: true });
    const [c2, q] = await flat(P, '?still&lang=en'); await q.locator('#bill').tap(); await shot(q, 'mobile-list'); await q.locator('.acts .main').tap(); await q.locator('form .main').tap(); await shot(q, 'mobile-send-error');
    const m = await c2.newPage(); await m.goto('http://localhost:5199/studio.html'); await shot(m, 'mobile-studio-list', { fullPage: true }); await m.locator('.card').first().tap(); await shot(m, 'mobile-studio-detail', { fullPage: true });
  },
];
const only = process.argv[2];
await Promise.all((only ? [lanes[+only]] : lanes).map((l) => l()));
await b.close();
