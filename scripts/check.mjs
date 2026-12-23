// Behaviour checks: node scripts/check.mjs motion|input|sweep
import { chromium } from 'playwright-core';
const which = process.argv[2];
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const open = async (q, o = {}) => {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, ...o })).newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto('http://localhost:5199/?' + q); await p.waitForFunction(() => window.stage); return p;
};
const calm = (p) => p.waitForFunction(() => stage.converged, null, { timeout: 12000 });
if (which === 'motion') {
  for (const [n, o] of [['desktop', {}], ['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }]]) {
    const p = await open('lang=en', o);
    await p.waitForTimeout(700); await p.screenshot({ path: `shots/${n}-intro.png` });
    await calm(p);
    console.log(n, await p.evaluate(async () => {
      const run = async (step) => { const t = []; let last = performance.now(); for (let i = 0; i < 90; i++) { step(i); await new Promise(requestAnimationFrame); const x = performance.now(); t.push(x - last); last = x; } t.sort((a, b) => a - b); return `median ${t[45].toFixed(1)}ms p95 ${t[85].toFixed(1)}ms`; };
      const c = stage.camera, k = stage.controls.target;
      const turn = await run(() => { c.position.sub(k).applyAxisAngle({ x: 0, y: 1, z: 0 }, 0.03).add(k); stage.wake(); });
      const light = await run((i) => stage.setHour(6.5 + i * 0.19));
      return { turn, light, ratio: stage.ratio, quality: stage.quality };
    }));
  }
} else if (which === 'input') {
  const p = await open('lang=en&still'); await calm(p);
  const az = () => p.evaluate(() => +stage.controls.getAzimuthalAngle().toFixed(2));
  const a0 = await az(); await p.focus('#flat'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1300); await p.keyboard.up('ArrowRight');
  console.log('keyboard turn', a0, '->', await az()); await calm(p);
  console.log('walls lowered', await p.evaluate(() => Object.entries(flat.built.get(flat.style).shell.walls).map(([n, w]) => n + ':' + w.k).join(' ')));
  await p.screenshot({ path: 'shots/keyboard.png' });
  const a1 = await az(); await p.mouse.move(700, 400); await p.mouse.down(); await p.mouse.move(400, 380, { steps: 8 }); await p.mouse.up(); await calm(p); console.log('drag turn', a1, '->', await az());
  const bx = await p.locator('#hour').boundingBox();
  for (const f of [0.08, 0.5, 0.92]) { await p.mouse.click(bx.x + bx.width * f, bx.y + 40); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const o = document.querySelector('.orb .disc').getBoundingClientRect(); return [o.x + o.width / 2, document.querySelector('#clock').innerText, +stage.hour.toFixed(2)]; });
    console.log('slider click at', Math.round(bx.x + bx.width * f), 'orb at', Math.round(r[0]), r[1], r[2]); }
  await p.focus('#hour'); await p.keyboard.press('End'); await p.waitForTimeout(800); console.log('slider End', await p.getAttribute('#hour', 'aria-valuetext'));
  await p.click('#lang'); console.log('lang', await p.evaluate(() => [document.documentElement.lang, document.title, document.querySelector('#note').textContent].join(' | ')));
  const q = await open('lang=en', { reducedMotion: 'reduce' });
  console.log('reduced motion: furniture placed at once', await q.evaluate(() => [...flat.built.get(flat.style).props.values()].every((i) => Math.abs(i.group.position.y - i.y) < 1e-6)));
  await q.click('#styles [data-k=dark]'); await q.waitForTimeout(250);
  console.log('reduced motion: style changes at once', await q.evaluate(() => [...flat.built].every(([k, b]) => b.gone === (k === flat.style ? 0 : 1) && [...b.props.values()].every((i) => i.k === (k === flat.style ? 0 : 1)))));
  // Tab order and pressed states.
  const seen = []; await q.evaluate(() => document.activeElement.blur()); for (let i = 0; i < 12; i++) { await q.keyboard.press('Tab'); seen.push(await q.evaluate(() => (document.activeElement.id || document.activeElement.dataset.k) + (document.activeElement.getAttribute('aria-pressed') === 'true' ? '*' : ''))); }
  console.log('tab order', seen.join(' '));
  await q.focus('#rooms [data-k=study]'); await q.keyboard.press('Enter'); await q.waitForTimeout(300); console.log('Enter on Study ->', await q.evaluate(() => flat.room + ' | announced: ' + document.querySelector('#said').textContent));
} else if (which === 'build') {
  const p = await open('lang=en&style=retro&still');
  console.log(await p.evaluate(() => ['cream', 'dark', 'japan'].map((k) => { const t = performance.now(); flat.build(k); return k + ' ' + Math.round(performance.now() - t) + 'ms'; }).join(', ')));
} else if (which === 'change') {
  // Swap styles live, count problems, and time every frame of the change.
  const p = await open('lang=en&style=retro', process.argv[3] === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : {});
  await p.waitForFunction(() => flat.built.size === 4, null, { timeout: 45000 }); await calm(p);
  for (const to of ['japan', 'dark', 'cream', 'retro']) {
    const r = p.evaluate(async (to) => { document.querySelector(`#styles [data-k=${to}]`).click(); const t = []; let l = performance.now(), s = l; while (performance.now() - s < 2900) { await new Promise(requestAnimationFrame); const n = performance.now(); t.push(n - l); l = n; } t.sort((a, b) => a - b); return `median ${t[t.length >> 1].toFixed(1)}ms p95 ${t[Math.floor(t.length * .95)].toFixed(1)}ms worst ${t.at(-1).toFixed(1)}ms frames ${t.length}`; }, to);
    if (to === 'japan' && process.argv[4]) for (const [i, w] of [350, 350, 400].entries()) { await p.waitForTimeout(w); await p.screenshot({ path: `shots/change-${i}.png` }); }
    console.log(to, await r);
    console.log('  settled', await p.evaluate(() => { const o = []; for (const [k, b] of flat.built) for (const [n, q] of b.props) if (q.k !== (k === flat.style ? 0 : 1)) o.push(k + n + q.k); return o.length ? o.join() : 'all pieces in place'; }));
  }
  // Rooms: by button, by tap, and Escape.
  await p.click('#rooms [data-k=bedroom]'); await p.waitForTimeout(1600); console.log('button -> bedroom:', await p.evaluate(() => flat.room));
  await p.keyboard.press('Escape'); await p.waitForTimeout(1600); console.log('escape ->', await p.evaluate(() => flat.room));
  const pt = await p.evaluate(() => { const v = stage.camera.position.clone().set(2.35, 0.7, -1.62).project(stage.camera), c = document.querySelector('#flat').getBoundingClientRect(); return [c.left + (v.x + 1) / 2 * c.width, c.top + (1 - v.y) / 2 * c.height]; });
  await p.mouse.click(...pt); await p.waitForTimeout(1600); console.log('tap on table ->', await p.evaluate(() => flat.room));
} else {
  // Walk the whole day in 3-minute steps and look for sudden jumps in brightness.
  const p = await open('lang=en&still&style=' + (process.argv[6] ?? 'retro'), { viewport: { width: 480, height: 360 } }); await calm(p);
  console.log(await p.evaluate(([from, to, step]) => {
    const g = stage.renderer.getContext(), W = g.drawingBufferWidth, H = g.drawingBufferHeight, buf = new Uint8Array(W * H * 4); let prev, worst = [];
    for (let h = from; h <= to; h += step) {
      stage.setHour(h); stage.n = 0; stage.draw(false); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, buf);
      let s = 0, d = 0; for (let i = 0; i < buf.length; i += 16) { const v = buf[i] + buf[i + 1] + buf[i + 2]; s += v; if (prev) d += Math.abs(v - prev[i >> 4]); }
      const cur = new Float32Array(buf.length >> 4); for (let i = 0; i < cur.length; i++) cur[i] = buf[i * 16] + buf[i * 16 + 1] + buf[i * 16 + 2];
      if (prev) worst.push([+(d / cur.length / 3).toFixed(2), +h.toFixed(2)]); prev = cur;
    }
    worst.sort((a, b) => b[0] - a[0]); return 'mean change per step (0-255), largest: ' + JSON.stringify(worst.slice(0, 6)) + ' median ' + worst[worst.length >> 1][0];
  }, process.argv.slice(3, 6).length ? process.argv.slice(3, 6).map(Number) : [6.5, 24, 0.05]));
}
await b.close();
