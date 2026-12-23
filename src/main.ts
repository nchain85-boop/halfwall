import '@fontsource-variable/familjen-grotesk';
import '@fontsource-variable/noto-sans-sc';
import './style.css';
import * as THREE from 'three';
import { Stage, type Quality } from './scene/stage';
import { DAY_END, DAY_START } from './scene/day';
import { Flat, PLACES as SPOTS } from './scene/flat';
import { FLAT, ROOMS, type RoomId } from './scene/shell';
import { cream } from './furniture/cream';
import { retro } from './furniture/retro';
import { dark } from './furniture/dark';
import { japan } from './furniture/japan';
import { CATALOG, STYLES, roomOf, setOf, totalOf, yuan, type SlotId, type StyleId } from './catalog';
import { decode, encode, type Design, type Place } from './design';
import { Picker } from './ui/picker';
import { List } from './ui/list';
import { store } from './ui/store';
import { clockText, partOfDay, strings, type Lang } from './ui/strings';

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!;
const root = document.documentElement;
const canvas = $<HTMLCanvasElement>('#flat'), slider = $<HTMLInputElement>('#hour'), langBtn = $<HTMLButtonElement>('#lang');
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- language ---------- */
let lang: Lang = (query.get('lang') ?? store.get('halfwall-lang') ?? (navigator.language.startsWith('zh') ? 'zh' : 'en')) === 'zh' ? 'zh' : 'en';
const linked = decode(location.hash);
let hour = linked?.hour ?? (Number(query.get('hour')) || 8.6);

/* ---------- styles and rooms ---------- */
const PLACES = ['all', 'living', 'bedroom', 'kitchen', 'study'] as const;
const asked = query.get('style') as StyleId, askedRoom = query.get('room') as Place;
let style: StyleId = linked?.style ?? (STYLES.includes(asked) ? asked : 'retro');
let place: Place = linked?.place ?? (PLACES.includes(askedRoom) ? askedRoom : 'all');
let items = linked?.items ?? setOf(style);
/** The piece whose choices are open. */
let picked: SlotId | null = null;
/** Each style's button is a sliver of its own wall: paint, rail, panelling. */
const SWATCH: Record<StyleId, [string, string, string]> = {
  cream: ['#fbf5ea', '#dfbf92', '#e8d8be'], retro: ['#fbeecb', '#6b3a1f', '#6fa582'], dark: ['#5b5e61', '#b98d56', '#33261e'], japan: ['#efe8d9', '#8a5f36', '#cfae7c'],
};
const choose = { style: (_: StyleId) => {}, place: (_: Place) => {}, piece: (_: SlotId | null) => {}, swap: (_: SlotId, __: StyleId) => {}, design: (_: Design) => {}, now: (): Design => ({ style, items, hour, place }), shot: () => '' };
const say = (t: string) => { $('#said').textContent = t; };

/* ---------- a short message, sometimes with a way back ---------- */
let toastOff = 0;
function toast(text: string, action?: { label: string; run: () => void }) {
  const t = $<HTMLElement>('#toast');
  clearTimeout(toastOff);
  t.replaceChildren(Object.assign(document.createElement('span'), { textContent: text }));
  if (action) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: action.label });
    b.addEventListener('click', () => { t.classList.remove('on'); action.run(); });
    t.append(b);
  }
  t.classList.add('on');
  toastOff = window.setTimeout(() => t.classList.remove('on'), action ? 12000 : 3600);
}

/* ---------- picker and list ---------- */
const picker = new Picker($('#picker'), {
  lang: () => lang, items: () => items,
  swap: (s, k) => choose.swap(s, k), move: (s) => choose.piece(s), close: () => choose.piece(null),
});
const list = new List($('#list'), { lang: () => lang, now: () => choose.now(), shot: () => choose.shot(), pick: (s) => choose.piece(s), open: (d) => choose.design(d), toast });
const bill = $<HTMLButtonElement>('#bill');
bill.addEventListener('click', () => list.show());
function price() {
  const t = yuan(totalOf(items));
  bill.replaceChildren(Object.assign(document.createElement('span'), { textContent: strings[lang].list }), ' ', Object.assign(document.createElement('b'), { className: 'num', textContent: t })); bill.setAttribute('aria-label', strings[lang].bill(t));
}

for (const [id, keys] of [['styles', STYLES], ['rooms', PLACES]] as const) for (const k of keys) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.k = k;
  if (id === 'styles') { const [a, c, d] = SWATCH[k as StyleId]; b.innerHTML = `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M1 1h22v28H1z" fill="${a}"/><path d="M1 17h22v12H1z" fill="${d}"/><path d="M1 15h22v3H1z" fill="${c}"/><path class="edge" d="M1 1h22v28H1z"/></svg>`; }
  b.append(Object.assign(document.createElement('span'), { className: 'long' }), Object.assign(document.createElement('span'), { className: 'short' }));
  b.addEventListener('click', () => (id === 'styles' ? choose.style(k as StyleId) : choose.place(k as Place)));
  $('#' + id).append(b);
}
function mark() {
  for (const b of document.querySelectorAll<HTMLButtonElement>('#styles button')) b.setAttribute('aria-pressed', String(b.dataset.k === style));
  for (const b of document.querySelectorAll<HTMLButtonElement>('#rooms button')) b.setAttribute('aria-pressed', String(b.dataset.k === place));
}
function label(id: string, name: string, items: string[][]) {
  $('#' + id).setAttribute('aria-label', name);
  for (const [k, long, short] of items) {
    const b = $<HTMLButtonElement>(`#${id} [data-k=${k}]`);
    b.querySelector('.long')!.textContent = long; b.querySelector('.short')!.textContent = short;
  }
}

function speak() {
  const s = strings[lang];
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = s.title;
  langBtn.textContent = s.other;
  langBtn.setAttribute('aria-label', s.otherLabel);
  langBtn.lang = lang === 'zh' ? 'en' : 'zh-CN';
  canvas.setAttribute('aria-label', s.flat);
  slider.setAttribute('aria-label', s.hour);
  $('#note').textContent = s.note;
  label('styles', s.styles, STYLES.map((k) => [k, s.style[k], s.style[k]]));
  label('rooms', s.rooms, PLACES.map((k) => [k, s.room[k], s.roomShort[k]]));
  price(); picker.draw(picked); list.draw();
  showHour();
}

/* ---------- time slider ---------- */
const DUSK = 18.93;
const orb = $<SVGGElement>('.orb'), bite = $<SVGGElement>('.bite'), past = $<SVGPathElement>('.past');
function showHour() {
  const t = (hour - DAY_START) / (DAY_END - DAY_START), i = 1 - t;
  // Same curve as the drawn arc; x is linear in t, so the thumb tracks the finger.
  for (const g of [orb, bite]) g.setAttribute('transform', `translate(${16 + 568 * t} ${i * i * 74 + 2 * i * t * -8 + t * t * 74})`);
  past.style.strokeDasharray = `${t} 1`;
  const when = strings[lang].when[partOfDay(hour)], time = clockText(hour);
  $('#clock .when').textContent = when;
  $('#clock .time').textContent = time;
  slider.value = String(hour);
  slider.setAttribute('aria-valuetext', `${when} ${time}`);
  root.classList.toggle('night', hour > DUSK);
  // Around dusk the table is too mid-toned for soft inks, so they go to full black, then full white.
  root.classList.toggle('dusk', hour > 18.3 && hour < 19.5);
}

langBtn.addEventListener('click', () => { lang = lang === 'en' ? 'zh' : 'en'; store.set('halfwall-lang', lang); speak(); });
mark();
speak();

/* ---------- the flat ---------- */
function start() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as any).deviceMemory ?? 8) <= 3;
  const quality = (query.get('quality') as Quality) || (coarse && weak ? 'low' : 'high');
  const stage = new Stage(canvas, quality);
  const high = quality === 'high';
  let touched = false, goal = hour;
  const flat = new Flat(stage, { cream: () => cream(high), retro: () => retro(high), dark: () => dark(high), japan: () => japan(high) });
  const still = () => calm.matches || query.has('still');
  flat.set(style, items, true);
  stage.lift = flat.built.get(style)!.look.lift; stage.wash = flat.built.get(style)!.look.wash ?? 0;

  const middle = (r: RoomId) => { const { x, z } = ROOMS[r]; return new THREE.Vector3((x[0] + x[1]) / 2, 0.45, (z[0] + z[1]) / 2); };
  const goTo = (p: Place, instant: boolean) => {
    place = p; mark();
    flat.room = p === 'all' ? null : p;
    stage.focus(p === 'all' ? null : middle(p), p === 'all' ? null : ROOMS[p].frame, instant);
  };
  /** Come up close to one piece, and keep it clear of the choices along the bottom. */
  const lookAt = (s: SlotId, instant: boolean) => {
    const [w, d, h] = CATALOG[s][items[s]].size.map((v) => v / 100), [x, z] = SPOTS[s];
    const frame = { w: Math.max(1.35, (w + d) * 0.36 + 0.5), h: Math.max(1.3, ((w + d) * 0.38 + h * 0.83) * 0.5 + 0.75) };
    stage.focus(new THREE.Vector3(x, h * 0.4 - frame.h * 0.34, z), frame, instant);
  };
  const setPicked = (s: SlotId | null) => {
    picked = s; root.classList.toggle('picking', !!s); picker.draw(s);
  };
  choose.style = (s) => {
    const mixed = Object.values(items).some((k) => k !== style);
    if (s === style && !mixed) return;
    const old = { style, items };
    const change = (k: StyleId, set: typeof items) => { style = k; items = set; mark(); flat.set(k, set, still()); price(); picker.draw(picked); keep(); };
    change(s, setOf(s));
    say(strings[lang].now(strings[lang].style[s], yuan(totalOf(items))));
    if (mixed) toast(strings[lang].replaced, { label: strings[lang].undo, run: () => { change(old.style, old.items); toast(strings[lang].restored); } });
  };
  choose.place = (p) => { setPicked(null); goTo(p, still()); say(strings[lang].room[p]); keep(); };
  choose.piece = (s) => {
    const was = picked;
    if (!s) { if (!was) return; setPicked(null); goTo(roomOf(was), still()); canvas.focus({ preventScroll: true }); keep(); return; }
    setPicked(s);
    place = roomOf(s); flat.room = place as RoomId; mark();
    lookAt(s, still());
    if (!still()) flat.piece(s).hop();
    picker.focus(); keep();
  };
  choose.swap = (s, k) => {
    if (items[s] === k) return;
    items = { ...items, [s]: k };
    flat.set(style, items, still()); price(); picker.draw(s); keep();
    say(strings[lang].now(CATALOG[s][k][lang], yuan(totalOf(items))));
  };
  choose.design = (d) => {
    setPicked(null);
    style = d.style; items = d.items; touched = true; goal = d.hour;
    flat.set(style, items, still()); price(); goTo(d.place, true);
    if (d.view) stage.view = d.view;
    keep();
  };
  choose.now = () => ({ style, items, hour: goal, place, view: picked ? undefined : stage.view });
  choose.shot = () => stage.snapshot();

  // The address always holds the current design, so a refresh or a copied address brings it back.
  let keeping = 0, code = location.hash.slice(1);
  const keep = () => {
    clearTimeout(keeping);
    keeping = window.setTimeout(() => { code = encode(choose.now()); history.replaceState(null, '', '#' + code); }, 450);
  };
  addEventListener('hashchange', () => {
    const c = location.hash.slice(1);
    if (!c || c === code) return;
    const d = decode(c);
    if (d) { code = c; choose.design(d); } else toast(strings[lang].badLink);
  });
  stage.controls.addEventListener('end', () => keep());
  if (location.hash.length > 1 && !linked) toast(strings[lang].badLink);
  if (place !== 'all') goTo(place, true);
  if (linked?.view) stage.view = linked.view;

  // Tap a piece to see its choices, a floor to move in to that room, or the table to step back.
  const ray0 = new THREE.Raycaster();
  const rayAt = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    stage.camera.updateMatrixWorld();
    ray0.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), stage.camera);
    return ray0;
  };
  let down: { x: number; y: number; t: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || e.timeStamp - down.t > 450) return;
    const ray = rayAt(e), piece = flat.pick(ray);
    if (piece) { if (piece !== picked) choose.piece(piece); return; }
    const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), new THREE.Vector3());
    if (!p) return;
    const inside = Math.abs(p.x) < FLAT.w / 2 + 0.3 && Math.abs(p.z) < FLAT.d / 2 + 0.3;
    const hit = (Object.keys(ROOMS) as RoomId[]).find((r) => { const { x, z } = ROOMS[r]; return p.x >= x[0] - 0.3 && p.x <= x[1] + 0.3 && p.z >= z[0] - 0.3 && p.z <= z[1] + 0.3; });
    if (picked) { choose.piece(null); return; }
    if (!inside) { if (place !== 'all') choose.place('all'); } else if (hit && hit !== place) choose.place(hit);
  });
  // With a mouse, a small tag names whatever is under it.
  const tip = $<HTMLElement>('#tip');
  let over: PointerEvent | null = null;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.buttons) { tip.classList.remove('on'); return; }
    if (!over) requestAnimationFrame(() => {
      const at = over!; over = null;
      const s = flat.pick(rayAt(at)), on = !!s && s !== picked;
      canvas.classList.toggle('over', on); tip.classList.toggle('on', on);
      if (!s) return;
      tip.textContent = `${strings[lang].slot[s]}  ${yuan(CATALOG[s][items[s]].price)}`;
      tip.style.translate = `${Math.min(at.clientX + 16, innerWidth - tip.offsetWidth - 10)}px ${at.clientY + 18}px`;
    });
    over = e;
  });
  canvas.addEventListener('pointerleave', () => tip.classList.remove('on'));
  if (query.has('view')) {
    const [az, pol] = query.get('view')!.split(',').map((d) => THREE.MathUtils.degToRad(Number(d)));
    const t = stage.controls.target, r = stage.camera.position.distanceTo(t) * (Number(query.get('zoom')) || 1);
    stage.camera.position.setFromSphericalCoords(r, pol || 0.98, az).add(t);
  }

  stage.onDay = (bg) => {
    const css = `#${bg.getHexString()}`;
    root.style.setProperty('--ground', css);
    $('meta[name=theme-color]').setAttribute('content', css);
  };

  // Opening: the light comes up to morning while each piece settles into place.
  let clock = calm.matches || query.has('still') ? 99 : -0.15;
  const from = Math.max(DAY_START, hour - 1.9), to = hour;
  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  const opening = [...flat.built.values()].flatMap((b) => [...b.props.values()]).filter((p) => p.k === 0);
  const settle = () => {
    for (const it of opening) {
      const t = THREE.MathUtils.clamp((clock - 0.1 - it.order * 1.1) / 1.25, 0, 1);
      if (it.k === 0) it.group.position.y = it.y + (1 - ease(t)) * 0.95;
    }
  };
  settle();

  stage.onFrame = (dt) => {
    let busy = false;
    if (clock < 3) {
      clock += dt; settle(); busy = true;
      if (!touched) { const t = THREE.MathUtils.clamp(clock / 2.7, 0, 1); hour = goal = from + (to - from) * (1 - Math.pow(1 - t, 3)); stage.setHour(hour); showHour(); }
    }
    if (Math.abs(goal - hour) > 0.003) {
      hour = calm.matches ? goal : hour + (goal - hour) * (1 - Math.exp(-dt * 11));
      if (Math.abs(goal - hour) <= 0.003) hour = goal;
      stage.setHour(hour); busy = true;
    }
    if (flat.step(dt, still())) busy = true;
    root.classList.toggle('close', stage.close);
    if (turn.x || turn.y || turn.z) { nudge(dt); busy = true; }
    return busy;
  };

  // Until something is tapped, a piece stirs now and then to show it can be. With reduced motion, a name tag does the job.
  if (!linked && !query.has('still')) {
    const tour: SlotId[] = ['sofa', 'armchair', 'plant', 'bed'];
    let n = 0;
    const cue = () => {
      if (picked || place !== 'all' || n >= tour.length) { if (calm.matches) tip.classList.remove('on'); return; }
      if (calm.matches) {
        const [x, z] = SPOTS.sofa, v = new THREE.Vector3(x, 0.95, z).project(stage.camera), c = canvas.getBoundingClientRect();
        tip.textContent = `${strings[lang].slot.sofa}  ${yuan(CATALOG.sofa[items.sofa].price)}`;
        tip.style.translate = `${((v.x + 1) / 2) * c.width - tip.offsetWidth / 2}px ${((1 - v.y) / 2) * c.height - 40}px`;
        tip.classList.add('on'); n = tour.length; setTimeout(cue, 6000);
        return;
      }
      if (stage.converged && !document.hidden && !$<HTMLDialogElement>('#list').open) { flat.piece(tour[n++]).hop(0.16); stage.wake(); }
      setTimeout(cue, 4200);
    };
    setTimeout(cue, calm.matches ? 900 : 4800);
  }

  slider.addEventListener('input', () => {
    touched = true; goal = Number(slider.value);
    const shown = hour; hour = goal; showHour(); hour = shown;
    stage.wake(); keep();
  });

  // Keyboard: arrows turn the flat, plus and minus zoom.
  const turn = new THREE.Vector3(), held = new Set<string>();
  const sph = new THREE.Spherical(), off = new THREE.Vector3();
  const nudge = (dt: number) => {
    const c = stage.controls;
    off.copy(stage.camera.position).sub(c.target); sph.setFromVector3(off);
    sph.theta += turn.x * dt * 1.5; sph.phi = THREE.MathUtils.clamp(sph.phi + turn.y * dt, c.minPolarAngle, c.maxPolarAngle);
    sph.radius = THREE.MathUtils.clamp(sph.radius * (1 + turn.z * dt * 0.9), c.minDistance, c.maxDistance);
    stage.camera.position.copy(c.target).add(off.setFromSpherical(sph));
  };
  const read = () => {
    const h = (k: string) => (held.has(k) ? 1 : 0);
    turn.set(h('ArrowRight') - h('ArrowLeft'), h('ArrowDown') - h('ArrowUp'), h('-') - h('+'));
    stage.wake();
  };
  const name = (k: string) => (k === '=' ? '+' : k === '_' ? '-' : k);
  canvas.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || !/^(Arrow|[-+=_]$)/.test(e.key)) return; e.preventDefault(); held.add(name(e.key)); read(); });
  canvas.addEventListener('keyup', (e) => { held.delete(name(e.key)); read(); keep(); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || $<HTMLDialogElement>('#list').open) return; if (picked) choose.piece(null); else if (place !== 'all') choose.place('all'); });
  canvas.addEventListener('blur', () => { held.clear(); read(); });

  stage.setHour(clock > 3 ? hour : from);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  // Make the other styles ready one at a time, in quiet moments after the opening.
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 300));
  const next = () => {
    const k = STYLES.find((s) => !flat.built.has(s));
    if (!k) return;
    if (!stage.converged) { setTimeout(next, 400); return; }
    flat.build(k); setTimeout(() => idle(next), 500);
  };
  if (!query.has('still')) setTimeout(next, 4200);
  if (query.has('test')) import('./dev/meter').then((m) => m.meter(stage));
  if (import.meta.env.DEV) Object.assign(window, { stage, flat, choose, now: () => ({ items, style, picked, place, goal }) });
}

try { start(); } catch (e) {
  console.error(e);
  root.classList.add('ready', 'failed');
  const p = document.createElement('p');
  p.className = 'failed-note'; p.setAttribute('role', 'alert'); p.textContent = strings[lang].failed;
  $('#app').append(p);
}
