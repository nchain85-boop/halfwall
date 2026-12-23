import { CATALOG, ROOM_SLOTS, STYLES, roomOf, sizeText, thumb, yuan, type Items, type SlotId, type StyleId } from '../catalog';
import { strings, type Lang } from './strings';
import { ICON, el, icon } from './store';

interface Host { lang: () => Lang; items: () => Items; swap: (s: SlotId, k: StyleId) => void; move: (s: SlotId) => void; close: () => void }

/** The four choices for one piece, laid along the bottom of the screen. */
export class Picker {
  constructor(private box: HTMLElement, private host: Host) {}

  draw(slot: SlotId | null) {
    this.box.hidden = !slot;
    if (!slot) return;
    const s = strings[this.host.lang()], lang = this.host.lang(), now = this.host.items()[slot], p = CATALOG[slot][now];
    const row = ROOM_SLOTS[roomOf(slot)] as readonly SlotId[], at = row.indexOf(slot);
    // Keep the keyboard where it was when the choices are drawn again.
    const held = this.box.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.k : undefined;
    const btn = (k: string, label: string, d: string, run: () => void) => {
      const b = el('button', { type: 'button', className: 'round', aria: { label } }, icon(d));
      b.dataset.k = k; b.addEventListener('click', run);
      return b;
    };
    const cards = el('div', { className: 'cards', aria: { role: 'group', label: s.choices(s.slot[slot]) } }, ...STYLES.map((k) => {
      const c = CATALOG[slot][k];
      const b = el('button', { type: 'button', aria: { pressed: String(k === now) } },
        el('img', { src: thumb(slot, k), alt: '', width: 320, height: 240, draggable: false }),
        el('span', { className: 'name', textContent: c[lang] }), el('span', { className: 'num', textContent: yuan(c.price) }));
      b.dataset.k = k; b.addEventListener('click', () => this.host.swap(slot, k));
      return b;
    }));
    this.box.replaceChildren(
      el('div', { className: 'head' },
        btn('prev', s.before, ICON.prev, () => this.host.move(row[(at + row.length - 1) % row.length])),
        el('div', { className: 'what' }, el('h2', { id: 'pick-name', textContent: s.slot[slot] }), el('p', { className: 'num', textContent: `${sizeText(p)} ${s.cm}` })),
        btn('next', s.after, ICON.next, () => this.host.move(row[(at + 1) % row.length])),
        btn('close', s.close, ICON.close, () => this.host.close())),
      cards);
    if (held) this.box.querySelector<HTMLElement>(`[data-k="${held}"]`)?.focus({ preventScroll: true });
  }

  /** Move the keyboard in, unless it is already here. */
  focus() {
    if (!this.box.contains(document.activeElement)) this.box.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
}
