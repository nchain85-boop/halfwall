import { CATALOG, ROOM_KEYS, ROOM_SLOTS, sizeText, thumb, totalOf, yuan, type SlotId } from '../catalog';
import { decode, designs, encode, linkTo, newId, requests, type Design } from '../design';
import { strings, type Lang } from './strings';
import { ICON, el, icon } from './store';

interface Host {
  lang: () => Lang; now: () => Design; shot: () => string; pick: (s: SlotId) => void; open: (d: Design) => void;
  toast: (t: string, action?: { label: string; run: () => void }) => void;
}

/** Everything in the flat with its price, plus saving, sharing and sending. */
export class List {
  private page: 'list' | 'send' | 'sent' = 'list';
  private draft = { name: '', contact: '', note: '' };

  constructor(private box: HTMLDialogElement, private host: Host) {
    // A tap on the backdrop closes it.
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  }

  show() { this.page = 'list'; this.draw(true); this.box.showModal(); this.box.scrollTop = 0; }

  private sentShot = '';

  private go(p: typeof this.page) { this.page = p; this.draw(true); this.box.scrollTop = 0; this.box.querySelector<HTMLElement>(p === 'send' ? 'input' : 'h2')?.focus(); }

  draw(force = false) {
    if (!force && !this.box.open) return;
    const s = strings[this.host.lang()];
    const shut = el('button', { type: 'button', className: 'round', aria: { label: s.close } }, icon(ICON.close));
    shut.addEventListener('click', () => this.box.close());
    const head = (t: string) => el('div', { className: 'head' }, el('h2', { id: 'list-title', tabIndex: -1, textContent: t }), shut);
    this.box.classList.toggle('fit', this.page === 'sent');
    this.box.replaceChildren(el('div', { className: 'sheet' }, ...(this.page === 'list' ? this.listPage(head) : this.page === 'send' ? this.sendPage(head) : this.sentPage(head))));
  }

  private button(text: string, cls: string, run: () => void) {
    const b = el('button', { type: 'button', className: cls, textContent: text });
    b.addEventListener('click', run);
    return b;
  }

  private listPage(head: (t: string) => HTMLElement) {
    const lang = this.host.lang(), s = strings[lang], d = this.host.now(), total = yuan(totalOf(d.items));
    const rooms = ROOM_KEYS.map((r) => el('section', {}, el('h3', { textContent: s.room[r] }), el('ul', {}, ...(ROOM_SLOTS[r] as readonly SlotId[]).map((k) => {
      const p = CATALOG[k][d.items[k]];
      const b = el('button', { type: 'button', className: 'row' }, el('img', { src: thumb(k, d.items[k]), alt: '', width: 320, height: 240, loading: 'lazy' }),
        el('span', { className: 'txt' }, el('b', { textContent: s.slot[k] }), el('span', { textContent: p[lang] }), el('span', { className: 'num', textContent: `${sizeText(p)} ${s.cm}` })),
        el('span', { className: 'num cost', textContent: yuan(p.price) }));
      b.addEventListener('click', () => { this.box.close(); this.host.pick(k); });
      return el('li', {}, b);
    }))));
    const saved = designs.all();
    const mine = saved.length ? [el('section', { className: 'mine' }, el('h3', { textContent: s.mine }), el('ul', {}, ...saved.map((v) => {
      const dd = decode(v.code)!, when = new Date(v.at).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const name = `${s.style[dd.style]}, ${yuan(totalOf(dd.items))}`;
      const open = el('button', { type: 'button', className: 'row', aria: { label: `${s.open}: ${name}, ${when}` } }, el('img', { src: v.shot, alt: '', className: 'shot' }), el('span', { className: 'txt' }, el('b', { textContent: name }), el('span', { textContent: when })));
      open.addEventListener('click', () => { this.box.close(); this.host.open(dd); });
      const del = el('button', { type: 'button', className: 'round', aria: { label: `${s.remove}: ${name}, ${when}` } }, icon(ICON.close));
      del.addEventListener('click', () => {
        const before = designs.all();
        designs.save(before.filter((x) => x.id !== v.id)); this.draw(true);
        this.box.querySelector<HTMLElement>('h2')?.focus();
        this.message(s.removed, { label: s.undo, run: () => { designs.save(before); this.draw(true); } });
      });
      return el('li', {}, open, del);
    })))] : [];
    return [head(s.list), el('p', { className: 'total' }, el('span', { textContent: s.total }), el('b', { className: 'num', textContent: total })), el('p', { className: 'made', textContent: s.made }),
      el('div', { className: 'acts' }, this.button(s.send, 'main', () => this.go('send')), this.button(s.save, 'plain', () => this.save()), this.button(s.copy, 'plain', () => this.copy())),
      el('p', { className: 'msg', aria: { role: 'status' } }), ...mine, ...rooms, el('p', { className: 'small', textContent: s.covers })];
  }

  private message(t: string, action?: { label: string; run: () => void }) {
    const m = this.box.querySelector<HTMLElement>('.msg');
    if (!m) return;
    m.replaceChildren(t);
    if (action) m.append(' ', this.button(action.label, 'link', action.run));
  }

  private save() {
    const s = strings[this.host.lang()], code = encode(this.host.now()), rest = designs.all().filter((v) => v.code !== code);
    const ok = designs.save([{ id: newId(), at: Date.now(), code, shot: this.host.shot() }, ...rest]);
    if (ok) { this.draw(true); this.message(s.saved); this.box.querySelectorAll<HTMLElement>('.acts button')[1].focus(); } else this.message(s.saveFull);
  }

  private async copy() {
    const s = strings[this.host.lang()], url = linkTo(encode(this.host.now()));
    try { await navigator.clipboard.writeText(url); this.message(s.copied); } catch {
      this.message(s.copyFail);
      const i = el('input', { readOnly: true, value: url, aria: { label: s.copyFail } });
      this.box.querySelector('.msg')!.append(i); i.select();
    }
  }

  private sendPage(head: (t: string) => HTMLElement) {
    const s = strings[this.host.lang()], d = this.draft;
    const field = (k: keyof typeof d, label: string, opt: boolean, tag: 'input' | 'textarea' = 'input') => {
      const i = el(tag, { id: 'f-' + k, name: k, maxLength: k === 'note' ? 600 : 80, value: d[k], autocomplete: 'off' } as any);
      i.addEventListener('input', () => { d[k] = i.value; });
      return el('div', { className: 'field' }, el('label', { htmlFor: 'f-' + k }, label, ...(opt ? [el('span', { textContent: ` (${s.optional})` })] : [])), i);
    };
    const err = el('p', { className: 'err', id: 'f-err', aria: { role: 'alert' } }), name = field('name', s.name, false);
    name.append(err);
    const form = el('form', { noValidate: true }, el('p', { textContent: s.sendIntro }), name, field('contact', s.contact, true), field('note', s.note2, true, 'textarea'),
      el('div', { className: 'acts' }, el('button', { type: 'submit', className: 'main', textContent: s.sendNow }), this.button(s.back, 'plain', () => this.go('list'))));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!d.name.trim()) {
        const i = name.querySelector('input')!;
        err.textContent = s.needName; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'f-err'); i.focus();
        return;
      }
      const shot = this.host.shot(), ok = requests.save([{ id: newId(), at: Date.now(), code: encode(this.host.now()), shot, name: d.name.trim(), contact: d.contact.trim(), note: d.note.trim(), status: 'new' }, ...requests.all()]);
      if (!ok) { err.textContent = s.sendFail; return; }
      d.note = ''; this.sentShot = shot; this.go('sent');
    });
    return [head(s.send), form];
  }

  private sentPage(head: (t: string) => HTMLElement) {
    const s = strings[this.host.lang()];
    return [head(s.sent), el('img', { className: 'sentshot', src: this.sentShot, alt: '' }),
      el('p', { className: 'total' }, el('span', { textContent: this.draft.name.trim() }), el('b', { className: 'num', textContent: yuan(totalOf(this.host.now().items)) })), el('p', { textContent: s.sentText }), el('div', { className: 'acts' }, el('a', { href: './studio.html', className: 'main', textContent: s.studio }), this.button(s.back, 'plain', () => this.go('list')))];
  }
}
