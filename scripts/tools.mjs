// Checks for swapping, totals, links and the studio's page: node scripts/tools.mjs swap|link|send|keys
import { chromium } from 'playwright-core';
const which = process.argv[2], U = process.env.URL_BASE ?? 'http://localhost:5199/';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const DESK = { viewport: { width: 1440, height: 900 } }, PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const ctx = (o) => b.newContext({ ...DESK, permissions: ['clipboard-read', 'clipboard-write'], ...o });
const page = async (c, path) => { const p = await c.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); await p.goto(U + path); if (!path.includes('studio')) await p.waitForFunction(() => window.flat); return p; };
const ok = (n, v, x = '') => console.log(v ? 'pass' : 'FAIL', n, x);
const num = (t) => Number(t.replace(/[^\d]/g, ''));
const shot = (p, n) => p.screenshot({ path: `shots/${n}.png` });
if (which === 'swap') {
  const p = await page(await ctx(), '?still&lang=en&style=retro');
  const slots = await p.evaluate(() => Object.keys(now().items));
  let bad = [], n = 0;
  await p.evaluate(() => choose.piece('sofa'));
  for (const s of slots) {
    await p.evaluate((s) => choose.piece(s), s);
    for (const k of ['cream', 'dark', 'japan', 'retro', ['cream', 'dark', 'japan'][slots.indexOf(s) % 3]]) {
      const card = p.locator(`#picker .cards [data-k=${k}]`), before = num(await p.locator('#bill').innerText()), old = num(await p.locator('#picker [aria-pressed=true] .num').innerText()), cost = num(await card.locator('.num').innerText());
      await card.click(); await p.waitForTimeout(40); n++;
      const total = num(await p.locator('#bill').innerText());
      if (total !== before - old + cost) bad.push(`${s}/${k} total ${total} expected ${before - old + cost}`);
      const v = await p.evaluate(() => { const o = []; for (const s of Object.keys(now().items)) { const up = [...flat.built].filter(([, x]) => x.props.get(s).k === 0 && x.props.get(s).group.visible).map(([k]) => k); if (up.join() !== now().items[s]) o.push(s + ':' + up); } return o; });
      if (v.length) bad.push(`${s}/${k} in 3D: ${v}`);
    }
  }
  ok(`${n} swaps: total right and exactly one of each piece standing`, !bad.length, bad.slice(0, 5).join(' | '));
  await p.click('#bill'); const rows = (await p.locator('dialog .cost').allInnerTexts()).map(num);
  ok('list has 15 rows that add up to the total', rows.length === 15 && rows.reduce((a, c) => a + c, 0) === num(await p.locator('dialog .total b').innerText()) && num(await p.locator('#bill').innerText()) === rows.reduce((a, c) => a + c, 0));
  await p.waitForTimeout(600); await shot(p, 'u-list'); await p.keyboard.press('Escape');
  const mixed = await p.evaluate(() => JSON.stringify(now().items));
  await p.click('#picker [data-k=close]'); await p.click('#styles [data-k=japan]'); await p.waitForTimeout(100);
  ok('style replaces all', await p.evaluate(() => Object.values(now().items).every((k) => k === 'japan'))); await p.waitForTimeout(900); await shot(p, 'u-undo');
  await p.click('#toast button'); await p.waitForTimeout(100); ok('undo brings swaps back', mixed === await p.evaluate(() => JSON.stringify(now().items)));
} else if (which === 'link') {
  const c = await ctx(), p = await page(c, '?still&lang=en');
  await p.evaluate(() => { choose.style('japan'); choose.swap('sofa', 'dark'); choose.swap('lamp', 'cream'); choose.swap('rug', 'retro'); choose.place('living'); });
  await p.focus('#hour'); await p.keyboard.press('End'); for (let i = 0; i < 40; i++) await p.keyboard.press('ArrowLeft');
  await p.focus('#flat'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(300); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(700);
  await p.click('#bill'); await p.getByRole('button', { name: 'Copy link' }).click(); const url = await p.evaluate(() => navigator.clipboard.readText()); console.log(url);
  await p.getByRole('button', { name: 'Save this design' }).click(); await p.waitForTimeout(300); await shot(p, 'u-saved');
  const state = (q) => q.evaluate(() => { const n = now(), v = stage.view; return JSON.stringify([n.style, n.items, n.place, +n.goal.toFixed(2), Math.round(v.az), Math.round(v.pol), +v.zoom.toFixed(1), document.querySelector('#bill').innerText]); });
  const a = await state(p), q = await page(await ctx({ reducedMotion: 'reduce' }), url.slice(url.indexOf('#'))); await q.waitForTimeout(500);
  ok('link opens the same design in a fresh browser', a === await state(q), a === await state(q) ? '' : a + '\n' + await state(q)); await shot(q, 'u-link');
  await q.reload(); await q.waitForFunction(() => window.flat); await q.waitForTimeout(300); ok('refresh keeps it', a === await state(q));
  await p.keyboard.press('Escape'); await p.evaluate(() => { choose.style('cream'); choose.place('all'); }); await p.waitForTimeout(700);
  await p.click('#bill'); await p.locator('.mine .row').first().click(); await p.waitForTimeout(500); ok('saved design reopens', a === await state(p), a === await state(p) ? '' : a + '\n' + await state(p));
  for (const bad of ['#1r-rrr', '#hello', '#1x-rrrrrrrrrrrrrrr-900-a-45-56-100', '#1r-rrrrrrrrrrrrrrr-9999-a-999-99-999']) { const r = await page(await ctx(), '?still&lang=en' + bad); ok('broken link ' + bad.slice(0, 20), await r.evaluate(() => Object.values(now().items).length === 15 && now().goal <= 24), await r.locator('#toast').innerText()); }
} else if (which === 'send') {
  for (const [n, o, lang] of [['desk', DESK, 'en'], ['phone', PHONE, 'zh']]) {
    const c = await ctx(o), p = await page(c, `?still&lang=${lang}&style=dark`), st = await page(c, 'studio.html');
    await st.evaluate((l) => localStorage.setItem('halfwall-lang', l), lang); await st.reload(); await shot(st, `u-studio-${n}-empty`);
    await p.evaluate(() => choose.swap('bed', 'cream')); await p.click('#bill'); await p.locator('.acts .main').click(); await p.locator('form .main').click();
    ok(n + ' name is required', (await p.locator('#f-err').innerText()).length > 5); await shot(p, `u-send-${n}`);
    await p.fill('#f-name', '<b>Test</b> & 测试'); await p.fill('#f-note', 'Line one\nLine two <img src=x onerror=alert(1)>'); await p.locator('form .main').click(); await p.waitForTimeout(400); await shot(p, `u-sent-${n}`);
    await st.waitForTimeout(300); const total = await p.locator('#bill .num').innerText();
    ok(n + ' appears on the open studio page', (await st.locator('#inbox li').first().innerText()).includes(total)); await st.locator('#inbox .card').first().click();
    const cost = (await st.locator('tbody td:last-child').allInnerTexts()).map(num);
    ok(n + ' 15 pieces, sum matches', cost.length === 15 && cost.reduce((a, x) => a + x, 0) === num(total) && num(await st.locator('tfoot .num').innerText()) === num(total));
    ok(n + ' text shown as typed', (await st.locator('#detail h2').innerText()) === '<b>Test</b> & 测试'); await shot(st, `u-studio-${n}`);
    await st.locator('#detail .acts .plain').nth(1).click(); ok(n + ' answered', (await st.locator('#inbox .state').first().getAttribute('class')).includes('answered'));
    const href = await st.locator('#detail .acts .main').getAttribute('href'), r = await page(c, href.slice(href.indexOf('#'))); ok(n + ' opens in 3D', await r.evaluate(() => now().items.bed === 'cream' && now().style === 'dark'));
    await st.locator('#detail .acts .plain').nth(2).click(); const gone = await st.evaluate(() => JSON.parse(localStorage['halfwall-requests']).length); await st.locator('.undo button').click();
    ok(n + ' delete and undo', gone === 0 && await st.evaluate(() => JSON.parse(localStorage['halfwall-requests']).length === 1));
    ok(n + ' no sideways scroll', await st.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
} else {
  const p = await page(await ctx({ reducedMotion: 'reduce' }), '?lang=en'); await p.waitForTimeout(400);
  const at = () => p.evaluate(() => { const a = document.activeElement; return a.id || a.dataset.k || a.innerText; });
  await p.focus('#bill'); await p.keyboard.press('Enter'); await p.keyboard.press('Tab'); console.log('in the list, focus:', await at());
  await p.locator('dialog .row').nth(4).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('list row opens the picker', await p.evaluate(() => now().picked === 'rug'), 'focus ' + await at());
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('swap by keyboard keeps focus', (await at()) === 'dark', await p.evaluate(() => now().items.rug + ' | said: ' + document.querySelector('#said').textContent));
  await p.locator('#picker [data-k=next]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('next piece', (await p.locator('#pick-name').innerText()) === 'Floor lamp' && (await at()) === 'next');
  await p.keyboard.press('Escape'); ok('escape closes choices', await p.evaluate(() => !now().picked && now().place === 'living'), 'focus ' + await at()); await p.keyboard.press('Escape'); ok('escape again shows the whole flat', await p.evaluate(() => now().place === 'all'));
  // Tapping a real piece on a phone, with movement on.
  const q = await page(await ctx(PHONE), '?lang=zh'); await q.waitForTimeout(4500);
  const xy = await q.evaluate(() => { const v = stage.camera.position.clone().set(-1.6, 0.45, 0.1).project(stage.camera), c = document.querySelector('#flat').getBoundingClientRect(); return [(v.x + 1) / 2 * c.width, (1 - v.y) / 2 * c.height]; });
  await q.touchscreen.tap(...xy); await q.waitForTimeout(1700); ok('tap on the sofa opens it', await q.evaluate(() => now().picked === 'sofa')); await shot(q, 'u-pick-phone');
  await q.locator('#picker [data-k=cream]').tap(); await q.waitForTimeout(450); await shot(q, 'u-swap-mid'); await q.waitForTimeout(2200); await shot(q, 'u-pick-phone2'); await q.locator('#bill').tap(); await q.waitForTimeout(700); await shot(q, 'u-list-phone');
}
await b.close();
