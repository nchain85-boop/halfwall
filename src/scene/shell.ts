import * as THREE from 'three';
import { Piece, block, plain, soft, type P3 } from './kit';
import { GROUND } from './stage';

/** Flat size in metres, measured inside the walls. */
export const FLAT = { w: 7.6, d: 6.6, h: 2.55, rail: 1.04, t: 0.15, pt: 0.12, px: 0.4, pz: -0.6 };
const STUB = 0.3;

export type RoomId = 'living' | 'bedroom' | 'kitchen' | 'study';
export const ROOMS: Record<RoomId, { x: [number, number]; z: [number, number]; frame: { w: number; h: number } }> = {
  living: { x: [-3.8, 0.6], z: [-0.6, 3.3], frame: { w: 3.25, h: 3.0 } },
  bedroom: { x: [-3.8, 0.4], z: [-3.3, -0.6], frame: { w: 2.75, h: 2.6 } },
  kitchen: { x: [0.4, 3.8], z: [-3.3, -0.6], frame: { w: 2.5, h: 2.5 } },
  study: { x: [0.6, 3.8], z: [-0.6, 3.3], frame: { w: 2.85, h: 2.75 } },
};

export interface ShellMats {
  floor: { living: THREE.Material; bedroom: THREE.Material; kitchen: THREE.Material };
  /** Metres covered by one repeat of each floor image. */
  floorScale: { living: [number, number]; bedroom: [number, number]; kitchen: [number, number] };
  paint: THREE.Material; dado: THREE.Material; rail: THREE.Material; skirt: THREE.Material;
  outside: THREE.Material; cut: THREE.Material; frame: THREE.Material; glass: THREE.Material; door: THREE.Material; metal: THREE.Material;
  window: 'transom' | 'plain' | 'steel' | 'shoji';
  paper?: THREE.Material;
}

interface Opening { at: number; w: number; from: number; to: number; kind: 'window' | 'door' | 'gap' }

/** A wall that slides away when it stands between you and the room. */
export class Wall {
  readonly group = new THREE.Group();
  readonly upper = new THREE.Group();
  readonly lower = new THREE.Group();
  /** 0 = standing, 1 = lowered. */
  k = 0;
  /** 0 = here, 1 = under the floor altogether, while the style changes. */
  gone = 0;
  private v = 0;
  private want = 0;

  /** `rooms` is set for inner walls: [the room on its front, the room behind]. */
  constructor(readonly out: THREE.Vector3, readonly rooms?: [RoomId, RoomId]) { this.group.add(this.upper, this.lower); }

  aim(camDir: THREE.Vector3, focus: RoomId | null) {
    let f = this.out.dot(camDir);
    if (this.rooms) {
      // Inner walls only stand as the backdrop of the room you have moved in to.
      const i = focus ? this.rooms.indexOf(focus) : -1;
      if (i < 0) { this.want = 1; return; }
      if (i === 1) f = -f;
    }
    // Two thresholds, so a wall never dithers when seen edge-on.
    if (f > 0.16) this.want = 1; else if (f < 0.06) this.want = 0;
  }

  /** Critically damped slide. Returns true while still moving. */
  step(dt: number, instant: boolean) {
    const to = this.want;
    if (instant) { this.k = to; this.v = 0; }
    else {
      const w = 5.2, x = this.k - to, e = Math.exp(-w * dt), c = this.v + w * x;
      this.k = to + (x + c * dt) * e;
      this.v = (this.v - w * c * dt) * e;
      if (Math.abs(this.k - to) < 4e-4 && Math.abs(this.v) < 4e-3) { this.k = to; this.v = 0; }
    }
    const { h, rail } = FLAT, up = this.k + (1 - this.k) * this.gone;
    this.upper.position.y = -up * (h + 0.1);
    this.lower.position.y = -(this.k * (rail - STUB) * (1 - this.gone) + this.gone * (rail + 0.05));
    this.upper.visible = up < 0.999;
    this.lower.visible = this.gone < 0.999;
    return this.k !== to || this.v !== 0;
  }
}

interface WallSpec { len: number; cap: number; t: number; holes: Opening[]; two?: boolean; out: THREE.Vector3; rooms?: [RoomId, RoomId] }

/** Walls are built along X with their front on +Z, then turned into place. */
function makeWall({ len, cap, t, holes, two, out, rooms }: WallSpec, m: ShellMats) {
  const wall = new Wall(out, rooms), lo = new Piece(), up = new Piece(), { h, rail } = FLAT;
  const x0 = -len / 2 - cap, x1 = len / 2 + cap, skin = 0.02;
  const sorted = [...holes].sort((a, b) => a.at - b.at);

  const panel = (p: Piece, a: number, b: number, y0: number, y1: number, inside: THREE.Material, top: boolean, inset: number) => {
    if (b - a < 1e-3 || y1 - y0 < 1e-3) return;
    const w = b - a, H = y1 - y0, cx = (a + b) / 2, cy = (y0 + y1) / 2;
    p.add(plain(w, H, skin, 1.2, 0), inside, [cx, cy, -inset - skin / 2]);
    if (two) p.add(plain(w, H, t - 2 * inset - skin, 1.2, 0), inside, [cx, cy, -t / 2 - skin / 2]);
    else p.add(plain(w, H, t - skin - inset, 1.4), m.outside, [cx, cy, -inset - skin - (t - skin - inset) / 2]);
    if (top) p.add(plain(w, 0.012, t - inset + 0.002, 1), m.cut, [cx, y1 + 0.006, -inset - (t - inset) / 2]);
  };
  const segLow = (a: number, b: number) => {
    if (b - a < 1e-3) return;
    panel(lo, a, b, 0, rail - 0.03, m.dado, false, 0);
    lo.add(block(b - a, 0.035, t + (two ? 0.05 : 0.028), 0.008, 0.9, 0), m.rail, [(a + b) / 2, rail - 0.014, -t / 2 + (two ? 0 : 0.012)]);
    const ia = Math.max(a, -len / 2), ib = Math.min(b, len / 2);
    for (const z of two ? [0.008, -t - 0.008] : [0.008]) lo.add(block(ib - ia, 0.09, 0.016, 0.005, 0.9, 0), m.skirt, [(ia + ib) / 2, 0.045, z]);
  };
  let x = x0;
  for (const d of sorted.filter((e) => e.kind !== 'window')) { segLow(x, d.at - d.w / 2); x = d.at + d.w / 2; }
  segLow(x, x1);

  x = x0;
  for (const o of sorted) {
    const a = o.at - o.w / 2, b = o.at + o.w / 2;
    panel(up, x, a, rail, h, m.paint, true, 0.012);
    panel(up, a, b, o.to, h, m.paint, true, 0.012);
    if (o.kind === 'window') casement(up, o, m, t); else door(up, o, m, t, o.kind === 'door');
    x = b;
  }
  panel(up, x, x1, rail, h, m.paint, true, 0.012);

  // Close the outer ends, so the paint layers don't show at the corners.
  if (cap) for (const e of [x0 - 0.0015, x1 + 0.0015]) {
    lo.add(plain(0.003, rail - 0.03, t, 1.4), m.outside, [e, (rail - 0.03) / 2, -t / 2]);
    up.add(plain(0.003, h - rail, t - 0.012, 1.4), m.outside, [e, (h + rail) / 2, -t / 2 - 0.006]);
  }
  for (const d of sorted) if (d.kind !== 'window') for (const s of [-1, 1])
    lo.add(block(0.022, rail - 0.02, t + (two ? 0.03 : 0.01), 0.003), m.rail, [d.at + s * (d.w / 2 - 0.011), (rail - 0.02) / 2, -t / 2]);

  wall.upper.add(up.build('upper'));
  wall.lower.add(lo.build('lower'));
  return wall;
}

function casement(p: Piece, o: Opening, m: ShellMats, t: number) {
  const kind = m.window, f = kind === 'steel' ? 0.03 : 0.045, z = -t * 0.55, H = o.to - o.from, cy = (o.from + o.to) / 2;
  const bar = (w: number, h: number, x: number, y: number, d = 0.055, zz = z) => p.add(block(w, h, d, 0.004), m.frame, [x, y, zz]);
  const pane = (w: number, h: number, x: number, y: number, mat = m.glass) => p.add(new THREE.BoxGeometry(w, h, 0.004), mat, [x, y, z]);
  bar(o.w, f, o.at, o.to - f / 2, t + 0.02, -t / 2 + 0.004);
  bar(o.w, 0.02, o.at, o.from + 0.012, t, -t / 2);
  for (const s of [-1, 1]) bar(f, H, o.at + s * (o.w / 2 - f / 2), cy, t + 0.02, -t / 2 + 0.004);
  const iw = o.w - 2 * f, y0 = o.from + 0.02, y1 = o.to - f;
  if (kind === 'steel') {
    const nx = Math.max(3, Math.round(o.w / 0.36)), ny = 3;
    for (let i = 1; i < nx; i++) bar(i === Math.floor(nx / 2) ? 0.034 : 0.016, y1 - y0, o.at - iw / 2 + (iw * i) / nx, (y0 + y1) / 2, 0.03);
    for (let j = 1; j < ny; j++) bar(iw, 0.016, o.at, y0 + ((y1 - y0) * j) / ny, 0.03);
    pane(iw, y1 - y0, o.at, (y0 + y1) / 2);
    return;
  }
  if (kind === 'shoji') {
    // Paper screens slid to the sides, clear glass left open in the middle.
    const sw = iw * 0.29, H2 = y1 - y0;
    pane(iw, H2, o.at, (y0 + y1) / 2);
    for (const s of [-1, 1]) {
      const cx = o.at + s * (iw / 2 - sw / 2), zz = z + 0.034;
      p.add(new THREE.BoxGeometry(sw - 0.02, H2 - 0.02, 0.004), m.paper!, [cx, (y0 + y1) / 2, zz]);
      for (const k of [-1, 1]) { bar(0.026, H2, cx + k * (sw / 2 - 0.013), (y0 + y1) / 2, 0.024, zz); bar(sw, 0.03, cx, (y0 + y1) / 2 + k * (H2 / 2 - 0.015), 0.024, zz); }
      for (let i = 1; i < 3; i++) bar(0.008, H2, cx - sw / 2 + (sw * i) / 3, (y0 + y1) / 2, 0.014, zz);
      for (let j = 1; j < 6; j++) bar(sw, 0.008, cx, y0 + (H2 * j) / 6, 0.014, zz);
    }
    return;
  }
  const n = Math.max(2, Math.round(o.w / (kind === 'plain' ? 0.8 : 0.55))), sw = iw / n, tr = kind === 'plain' ? y1 : o.from + H * 0.7;
  if (kind === 'transom') bar(iw, 0.05, o.at, tr);
  for (let i = 0; i < n; i++) {
    const cx = o.at - iw / 2 + sw * (i + 0.5);
    for (const [a, b] of kind === 'plain' ? [[y0, y1]] : [[y0, tr - 0.025], [tr + 0.025, y1]]) {
      const ch = b - a, yy = (a + b) / 2;
      for (const s of [-1, 1]) { bar(0.032, ch, cx + s * (sw / 2 - 0.016), yy, 0.04); bar(sw, 0.034, cx, yy + s * (ch / 2 - 0.017), 0.04); }
      pane(sw - 0.05, ch - 0.05, cx, yy);
    }
    if (i) p.add(soft(0.014, 0.1, 0.022, { r: 0.006 }), m.metal, [cx - sw / 2 + 0.03, o.from + H * 0.3, z + 0.032]);
  }
}

function door(p: Piece, o: Opening, m: ShellMats, t: number, leaf: boolean) {
  const { rail } = FLAT, y0 = leaf ? 0 : rail, hh = o.to - y0;
  for (const s of [-1, 1]) p.add(block(0.05, hh, t + 0.04, 0.005), m.frame, [o.at + s * (o.w / 2 - 0.025), y0 + hh / 2, -t / 2]);
  p.add(block(o.w, 0.05, t + 0.04, 0.005, 0.9, 0), m.frame, [o.at, o.to - 0.025, -t / 2]);
  if (!leaf) return;
  const w = o.w - 0.104, h = o.to - 0.06, z = -t * 0.4;
  p.add(block(w, h, 0.036, 0.004), m.door, [o.at, h / 2 + 0.005, z]);
  for (const s of [1, -1]) {
    if (m.window !== 'steel') for (const [hh2, y] of [[0.62, 0.46], [0.92, 1.4]]) p.add(block(w - 0.2, hh2, 0.012, 0.005), m.door, [o.at, y, z + s * 0.02]);
    p.add(new THREE.SphereGeometry(0.028, 20, 14), m.metal, [o.at + w / 2 - 0.06, 0.98, z + s * 0.065]);
  }
}

export type WallId = 'back' | 'left' | 'front' | 'right' | 'mid' | 'midRight' | 'cross';
export interface Shell { group: THREE.Group; floors: THREE.Mesh[]; walls: Record<WallId, Wall> }

export function buildShell(m: ShellMats): Shell {
  const { w, d, t, pt, px, pz, h, rail } = FLAT, group = new THREE.Group(), V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  const win = (at: number, ww: number, to = 2.2): Opening => ({ at, w: ww, from: rail, to, kind: 'window' });
  void h;
  const put = (s: WallSpec, x: number, z: number, ry: number) => { const q = makeWall(s, m); q.group.position.set(x, 0, z); q.group.rotation.y = ry; group.add(q.group); return q; };
  const walls = {
    back: put({ len: w, cap: 0, t, holes: [win(-2.35, 1.5), win(2.5, 1.2, 2.1)], out: V(0, -1) }, 0, -d / 2, 0),
    front: put({ len: w, cap: 0, t, holes: [{ at: -2.9, w: 0.92, from: 0, to: 2.08, kind: 'door' }], out: V(0, 1) }, 0, d / 2, Math.PI),
    left: put({ len: d, cap: t, t, holes: [win(-1.6, 2.2)], out: V(-1, 0) }, -w / 2, 0, Math.PI / 2),
    right: put({ len: d, cap: t, t, holes: [win(1.35, 1.7)], out: V(1, 0) }, w / 2, 0, -Math.PI / 2),
    mid: put({ len: px + w / 2, cap: 0, t: pt, two: true, holes: [{ at: -0.12 - (px - w / 2) / 2, w: 0.86, from: 0, to: 2.08, kind: 'gap' }], out: V(0, -1), rooms: ['living', 'bedroom'] }, (px - w / 2) / 2, pz + pt / 2, 0),
    midRight: put({ len: w / 2 - px, cap: 0, t: pt, two: true, holes: [{ at: 0.98 - (px + w / 2) / 2, w: 0.96, from: 0, to: 2.08, kind: 'gap' }], out: V(0, -1), rooms: ['study', 'kitchen'] }, (px + w / 2) / 2, pz + pt / 2, 0),
    cross: put({ len: d / 2 + pz - pt / 2, cap: 0, t: pt, two: true, holes: [], out: V(-1, 0), rooms: ['kitchen', 'bedroom'] }, px + pt / 2, (-d / 2 + pz - pt / 2) / 2, Math.PI / 2),
  };

  const floor = (id: 'living' | 'bedroom' | 'kitchen', x: [number, number], z: [number, number]) => {
    const g = new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0]);
    g.rotateX(-Math.PI / 2); g.translate((x[0] + x[1]) / 2, 0.001, (z[0] + z[1]) / 2);
    const uv = g.attributes.uv, p = g.attributes.position, [sx, sz] = m.floorScale[id];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / sx, (p.getZ(i) + d / 2) / sz);
    const mat = m.floor[id];
    // Around midday the sun would bounce straight off the boards into the eye and bleach them.
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.3;'); };
    mat.customProgramCacheKey = () => 'floor';
    // Always blended, so one floor can fade into the next without a hitch.
    mat.transparent = true; mat.depthWrite = true;
    const f = new THREE.Mesh(g, mat);
    f.receiveShadow = true; f.renderOrder = -0.5; f.userData.treatAsOpaque = true;
    group.add(f);
    return f;
  };
  const W: [number, number] = [-w / 2 - t, w / 2 + t];
  const floors = [
    floor('living', W, [pz, d / 2 + t]),
    floor('bedroom', [W[0], px], [-d / 2 - t, pz]),
    floor('kitchen', [px, W[1]], [-d / 2 - t, pz]),
  ];
  return { group, floors, walls };
}

/** The timber plinth everything stands on. Shared by all four styles. */
export function buildBase(m: THREE.Material) {
  const { w, d, t } = FLAT, M = 0.08;
  return new Piece().add(block(w + 2 * t + 2 * M, -GROUND, d + 2 * t + 2 * M, 0.006, 1.2, 0), m, [0, GROUND / 2 - 0.0005, 0] as P3).build('base');
}
