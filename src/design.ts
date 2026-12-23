import { ROOM_KEYS, SLOTS, STYLES, type Items, type RoomKey, type StyleId } from './catalog';

export type Place = 'all' | RoomKey;
/** Azimuth and tilt in degrees, zoom as a share of the normal distance. */
export interface View { az: number; pol: number; zoom: number }
export interface Design { style: StyleId; items: Items; hour: number; place: Place; view?: View }

const PLACE_KEYS: Place[] = ['all', ...ROOM_KEYS];
const letter = (s: string) => s[0];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** The whole design fits in its link, so it opens on any device: 1r-crrdj…-1425-a-45-56-100 */
export function encode(d: Design) {
  const v = d.view ?? { az: 45, pol: 56, zoom: 1 };
  return [`1${letter(d.style)}`, SLOTS.map((s) => letter(d.items[s])).join(''), Math.round(d.hour * 100), letter(d.place), (Math.round(v.az) + 720) % 360, Math.round(v.pol), Math.round(v.zoom * 100)].join('-');
}

/** Returns null for anything that isn't a complete, valid design. */
export function decode(code: string): Design | null {
  const m = /^1([crdj])-([crdj]+)-(\d{3,4})-([albks])-(\d{1,3})-(\d{1,2})-(\d{2,3})$/.exec(code.replace(/^#/, ''));
  if (!m || m[2].length !== SLOTS.length) return null;
  const st = (c: string) => STYLES.find((s) => s[0] === c)!;
  return {
    style: st(m[1]), items: Object.fromEntries(SLOTS.map((s, i) => [s, st(m[2][i])])) as Items,
    hour: clamp(+m[3] / 100, 6.5, 24), place: PLACE_KEYS.find((p) => p[0] === m[4])!,
    view: { az: +m[5], pol: clamp(+m[6], 29, 71), zoom: clamp(+m[7] / 100, 0.2, 1.3) },
  };
}
export const linkTo = (code: string) => new URL('./', location.href).href + '#' + code;

/* ---------- kept on this device ---------- */
export interface Saved { id: string; at: number; code: string; shot: string }
export interface Request extends Saved { name: string; contact: string; note: string; status: 'new' | 'answered'; example?: boolean }

const KEYS = { saved: 'halfwall-designs', requests: 'halfwall-requests' } as const;
const read = <T extends Saved>(k: string): T[] => {
  try { const v = JSON.parse(localStorage.getItem(k) ?? '[]'); return Array.isArray(v) ? v.filter((d) => d && typeof d.id === 'string' && typeof d.code === 'string' && decode(d.code)) : []; } catch { return []; }
};
/** False when the browser refuses, for example when storage is full or switched off. */
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const designs = { all: () => read<Saved>(KEYS.saved), save: (v: Saved[]) => write(KEYS.saved, v.slice(0, 24)) };
export const requests = { all: () => read<Request>(KEYS.requests), save: (v: Request[]) => write(KEYS.requests, v.slice(0, 40)), key: KEYS.requests };
