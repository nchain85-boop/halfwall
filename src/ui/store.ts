export const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
/** Small element builder. Text is always set as text, never as HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { aria?: Record<string, string> } = {}, ...kids: (Node | string)[]) {
  const { aria, ...rest } = props as any, e = Object.assign(document.createElement(tag), rest) as HTMLElementTagNameMap[K];
  for (const [k, v] of Object.entries((aria ?? {}) as Record<string, string>)) e.setAttribute(k === 'role' ? k : 'aria-' + k, v);
  e.append(...kids);
  return e;
}
const SVG = 'http://www.w3.org/2000/svg';
export function icon(d: string) {
  const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', d); s.append(p);
  return s;
}
export const ICON = { close: 'M6 6l12 12M18 6L6 18', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7' };
