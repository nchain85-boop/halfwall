import '@fontsource-variable/familjen-grotesk';
import '@fontsource-variable/noto-sans-sc';
import './studio.css';
import { CATALOG, ROOM_KEYS, ROOM_SLOTS, sizeText, thumb, totalOf, yuan, type SlotId, type StyleId } from './catalog';
import { decode, linkTo, requests, type Request } from './design';
import { examples } from './examples';
import { ICON, el, icon, store } from './ui/store';
import { strings, type Lang } from './ui/strings';

const T = {
  en: {
    title: 'Requests, Halfwall studio', inbox: 'Requests', demo: 'A demo of what a studio would see. Requests stay on this device. The studio, products and prices are invented.',
    fresh: 'New', answered: 'Answered', none: 'No requests on this device yet. Design the flat and send it, and it appears here.', design: 'Design the flat', examples: 'Examples',
    markDone: 'Mark as answered', markNew: 'Mark as new', copy: 'Copy the item list', copied: 'Item list copied', noCopy: 'This browser blocked copying', open: 'Open it in 3D', del: 'Delete request', deleted: 'Request deleted', undo: 'Undo',
    note: 'Their note', noNote: 'They didn’t add a note.', contact: 'Contact', noContact: 'Not given', sent: 'Sent', walls: 'Walls and floors', item: 'Item', size: 'Size (cm)', price: 'Price', total: 'Total', from: 'style', back: 'All requests', shotAlt: 'The flat as they left it',
  },
  zh: {
    title: '客户需求 半墙工作室', inbox: '客户需求', demo: '这是工作室后台的演示。需求只保存在本设备上，工作室、产品和价格均为虚构。',
    fresh: '新需求', answered: '已回复', none: '本设备上还没有需求。去设计公寓并发送，就会出现在这里。', design: '去设计公寓', examples: '示例',
    markDone: '标为已回复', markNew: '标为新需求', copy: '复制家具清单', copied: '清单已复制', noCopy: '当前浏览器无法复制', open: '打开 3D 方案', del: '删除需求', deleted: '需求已删除', undo: '撤销',
    note: '客户留言', noNote: '客户没有留言。', contact: '联系方式', noContact: '未填写', sent: '发送时间', walls: '墙面和地面', item: '家具', size: '尺寸（厘米）', price: '价格', total: '合计', from: '', back: '全部需求', shotAlt: '客户提交时的公寓',
  },
};
const $ = <E extends Element>(s: string) => document.querySelector<E>(s)!;
let lang: Lang = (store.get('halfwall-lang') ?? (navigator.language.startsWith('zh') ? 'zh' : 'en')) === 'zh' ? 'zh' : 'en';
let open: string | null = null;
let undo: { list: Request[]; id: string } | null = null;

const day = (n: number) => new Date(n).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const all = () => [...requests.all(), ...examples(lang === 'zh')];
const say = (t: string) => { $('#said').textContent = t; };
const button = (t: string, cls: string, run: () => void) => { const b = el('button', { type: 'button', className: cls, textContent: t }); b.addEventListener('click', run); return b; };
const styleName = (k: StyleId) => strings[lang].style[k] + (lang === 'en' ? ' ' + T.en.from : '');

function card(r: Request) {
  const t = T[lang], d = decode(r.code)!, b = el('button', { type: 'button', className: 'card', aria: { current: String(r.id === open) } },
    el('img', { src: r.shot, alt: '' }),
    el('span', { className: 'txt' }, el('b', { textContent: r.name }), el('span', { className: 'num', textContent: yuan(totalOf(d.items)) }), el('span', { textContent: day(r.at) })),
    el('span', { className: 'state ' + r.status, textContent: r.status === 'new' ? t.fresh : t.answered }));
  b.dataset.id = r.id;
  b.addEventListener('click', () => { open = r.id; document.body.classList.add('reading'); draw(); scrollTo(0, 0); $<HTMLElement>('#detail h2').focus({ preventScroll: true }); });
  return el('li', {}, b);
}

function drawInbox() {
  const t = T[lang], mine = requests.all(), held = (document.activeElement as HTMLElement)?.dataset?.id;
  const parts: Node[] = [el('h1', { id: 'inbox-title', textContent: t.inbox }), el('p', { className: 'demo', textContent: t.demo })];
  if (undo) {
    const u = undo;
    parts.push(el('p', { className: 'undo' }, t.deleted + ' ', button(t.undo, 'link', () => { requests.save(u.list); undo = null; open = u.id; draw(); $<HTMLElement>('#detail h2')?.focus(); })));
  }
  parts.push(mine.length ? el('ul', {}, ...mine.map(card)) : el('div', { className: 'none' }, el('p', { textContent: t.none }), el('a', { href: './', className: 'main', textContent: t.design })));
  parts.push(el('h2', { textContent: t.examples }), el('ul', {}, ...examples(lang === 'zh').map(card)));
  $('#inbox').replaceChildren(...parts);
  if (held) $<HTMLElement>(`[data-id="${held}"]`)?.focus({ preventScroll: true });
}

function drawDetail() {
  const t = T[lang], r = all().find((x) => x.id === open), box = $('#detail');
  if (!r) { box.replaceChildren(); return; }
  const d = decode(r.code)!, s = strings[lang];
  const set = (list: Request[]) => { requests.save(list); draw(); };
  const acts = el('div', { className: 'acts' }, el('a', { className: 'main', href: linkTo(r.code), textContent: t.open }), button(t.copy, 'plain', async () => {
    const lines = ROOM_KEYS.flatMap((k) => ['', s.room[k], ...(ROOM_SLOTS[k] as readonly SlotId[]).map((i) => { const p = CATALOG[i][d.items[i]]; return [s.slot[i], p[lang], sizeText(p) + ' ' + s.cm, yuan(p.price)].join('\t'); })]);
    const done = $('#detail .done');
    try { await navigator.clipboard.writeText([r.name, ...lines, '', `${t.total}\t${yuan(totalOf(d.items))}`, linkTo(r.code)].join('\n')); done.textContent = t.copied; } catch { done.textContent = t.noCopy; }
  }));
  if (!r.example) acts.append(
    button(r.status === 'new' ? t.markDone : t.markNew, 'plain', () => { set(requests.all().map((x) => (x.id === r.id ? { ...x, status: x.status === 'new' ? 'answered' : 'new' } : x))); say(r.status === 'new' ? t.answered : t.fresh); }),
    button(t.del, 'plain', () => { const list = requests.all(); undo = { list, id: r.id }; open = null; document.body.classList.remove('reading'); set(list.filter((x) => x.id !== r.id)); $<HTMLElement>('.undo button').focus(); say(t.deleted); }));
  const rows = ROOM_KEYS.map((k) => el('tbody', {}, el('tr', { className: 'room' }, el('th', { colSpan: 3, scope: 'rowgroup', textContent: s.room[k] })), ...(ROOM_SLOTS[k] as readonly SlotId[]).map((i) => {
    const p = CATALOG[i][d.items[i]];
    return el('tr', {}, el('th', { scope: 'row' }, el('span', { className: 'item' }, el('img', { src: thumb(i, d.items[i]), alt: '', width: 320, height: 240, loading: 'lazy' }), el('span', {}, el('b', { textContent: s.slot[i] }), el('span', { textContent: p[lang] }), el('span', { className: 'num under', textContent: `${sizeText(p)} ${s.cm}` })))),
      el('td', { className: 'num size', textContent: sizeText(p) }), el('td', { className: 'num', textContent: yuan(p.price) }));
  })));
  const meta = el('dl', {}, ...[[t.sent, day(r.at)], [t.contact, r.contact || t.noContact], [t.walls, styleName(d.style)]].flatMap(([a, b]) => [el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))]));
  const back = button(t.back, 'link back', () => { document.body.classList.remove('reading'); $<HTMLElement>(`[data-id="${r.id}"]`)?.focus(); });
  back.prepend(icon(ICON.prev));
  box.replaceChildren(
    back,
    el('div', { className: 'top' }, el('img', { className: 'shot', src: r.shot, alt: t.shotAlt }),
      el('div', {}, el('h2', { tabIndex: -1, textContent: r.name }), el('p', { className: 'sum num', textContent: yuan(totalOf(d.items)) }), meta)),
    el('h3', { textContent: t.note }), el('p', { className: 'note', textContent: r.note || t.noNote }), acts, el('p', { className: 'done', aria: { role: 'status' } }),
    el('table', {}, el('thead', {}, el('tr', {}, ...[t.item, t.size, t.price].map((h, i) => el('th', { scope: 'col', className: i === 1 ? 'size' : '', textContent: h })))), ...rows,
      el('tfoot', {}, el('tr', {}, el('th', { scope: 'row', textContent: t.total }), el('td', { className: 'size' }), el('td', { className: 'num', textContent: yuan(totalOf(d.items)) })))));
}

function draw() {
  const list = all();
  if (!list.some((r) => r.id === open)) open = undo ? null : list[0].id;
  drawInbox(); drawDetail();
}
function speak() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = T[lang].title;
  const b = $<HTMLButtonElement>('#lang');
  b.textContent = strings[lang].other; b.lang = lang === 'zh' ? 'en' : 'zh-CN'; b.setAttribute('aria-label', strings[lang].otherLabel);
  draw();
}
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'zh' : 'en'; store.set('halfwall-lang', lang); speak(); });
// A design sent from another tab turns up without a refresh.
addEventListener('storage', (e) => { if (e.key === requests.key) { if (requests.all().length > 0) undo = null; draw(); say(T[lang].inbox); } });
speak();
