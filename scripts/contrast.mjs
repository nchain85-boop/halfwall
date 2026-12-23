// Label contrast against the table through dusk, read from real pixels: node scripts/contrast.mjs
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: 700, height: 500 } });
await p.goto('http://localhost:5199/?still&lang=en'); await p.waitForFunction(() => window.flat);
await p.addStyleTag({ content: '*{transition:none!important}' });
const o = [];
for (let h = 17.5; h <= 20; h += 0.05) {
  await p.evaluate((h) => { const s = document.querySelector('#hour'); s.value = h; s.dispatchEvent(new Event('input')); }, h);
  await p.waitForFunction((h) => Math.abs(now().goal - h) < 0.03, h); await p.waitForTimeout(330);
  const png = (await p.screenshot({ clip: { x: 4, y: 440, width: 4, height: 4 } })).toString('base64');
  o.push(await p.evaluate(async ([d, h]) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas').getContext('2d'); c.drawImage(i, 0, 0); const bg = [...c.getImageData(1, 1, 1, 1).data].slice(0, 3); const ink = getComputedStyle(document.querySelector('#note')).color.match(/[\d.]+/g).map(Number);
    const L = (v) => { const [r, g, b] = v.map((x) => (x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, a = L(bg), z = L(ink); return [+h.toFixed(2), +((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2), ink.join()]; }, [png, h]));
}
console.log('lowest:', JSON.stringify(o.sort((a, b) => a[1] - b[1]).slice(0, 6)));
await b.close();
