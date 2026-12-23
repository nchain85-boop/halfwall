// Lay several screenshots out on one sheet: node scripts/sheet.mjs out cols name name ...
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, cols, ...names] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1600, height: 100 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px">` + names.map((n) => `<img style="width:100%;display:block" src="data:image/png;base64,${readFileSync(`shots/${n}.png`, 'base64')}">`).join(''));
await p.screenshot({ path: `shots/${out}.png`, fullPage: true });
await b.close();
