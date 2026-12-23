import * as THREE from 'three';
import { Piece, block, cyl, lathe, plain, projectUV, soft, tube, type P3 } from '../scene/kit';
import { drawn, rng, type Pair } from '../scene/textures';
import type { ShellMats, WallId } from '../scene/shell';

import type { SlotId } from '../catalog';
export { SLOTS, type SlotId, type StyleId } from '../catalog';
export type Mats = Record<string, THREE.Material>;

export interface Look {
  shell: ShellMats;
  lift: number;
  /** Soft light on the wardrobe and kitchen after dark, for a style too deep to show them otherwise. */
  wash?: number;
  items: Record<SlotId, () => Piece>;
  /** Small things that belong to the style and are not for sale. */
  decor: { id: string; make: () => Piece; at: P3; ry?: number }[];
  hung: { wall: WallId; make: () => Piece; at: P3 }[];
  /** `on` names the piece the cat sleeps on. If that is swapped, the cat moves to the rug. */
  cat: { at: P3; ry: number; on?: SlotId };
  glow: [THREE.MeshStandardMaterial, number][];
  backlit: THREE.MeshStandardMaterial[];
}

export const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
export const tex = (p: Pair, bump: number, o: THREE.MeshStandardMaterialParameters = {}) => std({ map: p.map, bumpMap: p.bump, bumpScale: bump, ...o });
export const cloth = (p: Pair, bump: number, sheen: string, amount = 0.5) => new THREE.MeshPhysicalMaterial({
  map: p.map, bumpMap: p.bump, bumpScale: bump, roughness: 0.95, sheen: amount, sheenRoughness: 0.5, sheenColor: new THREE.Color(sheen),
});
export const glassMat = () => { const g = std({ color: '#d6ebe6', transparent: true, opacity: 0.12, roughness: 0.4, depthWrite: false, envMapIntensity: 1.6 }); g.userData.noCast = true; return g; };
export const legs = (p: Piece, m: THREE.Material, w: number, d: number, h: number, rt: number, rb: number, splay = 0) => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    p.add(projectUV(new THREE.CylinderGeometry(rt, rb, h, 20), 0.5, 1), m, [sx * w / 2, h / 2, sz * d / 2], [-sz * splay, 0, sx * splay]);
  return p;
};

/** A ginger tabby, asleep in a curl with its chin on its paws. */
export function cat() {
  const p = new Piece(), r = rng(3);
  // Poles run nose to tail, so bands across the canvas become stripes over the back.
  const tabby = (bands: number, seed: number) => std({
    roughness: 1, map: drawn(512, 512, (x) => {
      const q = rng(seed);
      x.fillStyle = '#d48a42'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < bands; i++) for (let k = 0; k < 3; k++) {
        const y = ((i + 0.5) / bands) * 512, u = (k / 3) * 512 + q() * 40, w = 110 + q() * 60;
        x.fillStyle = 'rgba(140,70,24,.82)';
        x.beginPath(); x.moveTo(u, y);
        x.quadraticCurveTo(u + w / 2, y - 15 - q() * 8, u + w, y + 4);
        x.quadraticCurveTo(u + w / 2, y + 13 + q() * 6, u, y); x.fill();
      }
      for (let i = 0; i < 5200; i++) {
        x.strokeStyle = q() > 0.5 ? 'rgba(255,214,160,.2)' : 'rgba(110,52,16,.16)';
        const u = q() * 512, y = q() * 512; x.beginPath(); x.moveTo(u, y); x.lineTo(u + (q() - 0.5) * 5, y + 8); x.stroke();
      }
    }),
  });
  const coat = tabby(9, 3), face = std({ color: '#d48a42', roughness: 1 }), dark = std({ color: '#8c4618', roughness: 1 });
  const cream = std({ color: '#f2e2c8', roughness: 1 }), pink = std({ color: '#cf8577', roughness: 0.75 }), line = std({ color: '#3d1f10', roughness: 1 });
  const ball = (q: number) => new THREE.SphereGeometry(q, 36, 26);
  const long = (q: number) => new THREE.SphereGeometry(q, 48, 32).rotateZ(Math.PI / 2);

  p.add(long(0.15), coat, [0, 0.08, 0], [0, 0, 0], [1.2, 0.62, 0.9]);
  p.add(long(0.1), coat, [-0.085, 0.082, 0.012], [0, 0.5, 0], [1.05, 0.86, 1]);
  p.add(ball(0.07), coat, [0.115, 0.066, 0.02], [0, 0.3, 0], [1, 0.9, 1.1]);

  const h = new Piece(), R = 0.074;
  h.add(ball(R), face, [0, 0, 0], [0, 0, 0], [1.1, 0.88, 0.95]);
  for (const s of [-1, 1]) {
    const ear: P3 = [s * 0.046, 0.066, -0.006];
    h.add(new THREE.ConeGeometry(0.031, 0.058, 20), face, ear, [-0.12, 0, -s * 0.34], [1, 1, 0.5]);
    h.add(new THREE.ConeGeometry(0.019, 0.04, 16), pink, [ear[0], ear[1] - 0.005, ear[2] + 0.0105], [-0.12, 0, -s * 0.34], [1, 1, 0.38]);
    h.add(ball(0.023), cream, [s * 0.0165, -0.02, 0.059], [0, 0, 0], [1.05, 0.8, 0.85]);
    // Closed eyes: a downward curve, following the head.
    h.add(new THREE.TorusGeometry(0.0145, 0.0026, 8, 20, Math.PI), line, [s * 0.034, 0.017, 0.0605], [-0.22, s * 0.46, Math.PI]);
    for (const k of [-1, 0, 1]) h.add(new THREE.CylinderGeometry(0.0005, 0.0009, 0.062, 5), cream, [s * 0.064, -0.017 + k * 0.008, 0.062], [0, s * -0.35, s * (Math.PI / 2 + k * 0.17)]);
    for (const k of [0, 1]) h.add(ball(0.01), dark, [s * (0.069 - k * 0.003), 0.004 - k * 0.018, 0.03], [0, s * 1.1, 0], [1.7, 0.36, 0.6]);
  }
  h.add(ball(0.0085), pink, [0, -0.0065, 0.0775], [0, 0, 0], [1.15, 0.75, 0.7]);
  h.add(ball(0.016), cream, [0, -0.037, 0.052], [0, 0, 0], [1.2, 0.7, 0.9]);
  for (const k of [-1, 0, 1]) h.add(ball(0.0125), dark, [k * 0.0185, 0.0475 - Math.abs(k) * 0.004, 0.0385], [-0.85, 0, -k * 0.18], [0.36, 1.35, 0.42]);
  p.put(h, [0.115, 0.092, 0.092], 0.29, -0.3);

  for (const s of [-1, 1]) p.add(ball(0.027), cream, [0.125 + s * 0.031, 0.021, 0.172 - s * 0.008], [0, 0.29, 0], [0.86, 0.68, 1.35]);
  const tail = [[-0.17, 0.05, -0.02], [-0.2, 0.034, 0.07], [-0.13, 0.03, 0.15], [-0.03, 0.03, 0.172], [0.055, 0.031, 0.168]].map((v) => new THREE.Vector3(...(v as P3)));
  const curve = new THREE.CatmullRomCurve3(tail);
  p.add(new THREE.TubeGeometry(curve, 48, 0.0215, 14), face);
  for (let i = 0; i < 6; i++) {
    const t = 0.16 + i * 0.13, c = curve.getPointAt(t), d = curve.getTangentAt(t);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
    p.add(new THREE.CylinderGeometry(0.0222, 0.0222, 0.013 + r() * 0.004, 18, 1, true), dark, [c.x, c.y, c.z], [e.x, e.y, e.z]);
  }
  p.add(ball(0.0222), cream, tail[4].toArray() as P3);
  return p;
}


export function curtain(mat: THREE.Material, w: number, h: number, folds: number, seed: number) {
  const g = new THREE.PlaneGeometry(w, h, folds * 10, 14), p = g.attributes.position, uv = g.attributes.uv, r = rng(seed);
  const ph = r() * 6;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = 0.5 - p.getY(i) / h;
    const a = 0.022 + v * 0.016;
    p.setZ(i, Math.sin(u * folds * Math.PI * 2 + ph + Math.sin(v * 2 + ph) * 0.25) * a);
    p.setX(i, p.getX(i) * (1 + v * 0.1) + Math.sin(v * 3 + ph) * 0.006);
    uv.setXY(i, u * w * 3.6, v * h * 1.9);
  }
  g.computeVertexNormals();
  return new Piece().add(g, mat);
}


export function framed(paper: THREE.Material, w: number, h: number, frame: THREE.Material, art: THREE.Texture) {
  const p = new Piece(), b = 0.02;
  for (const s of [-1, 1]) {
    p.add(block(w + 2 * b, b, 0.026, 0.003), frame, [0, s * (h / 2 + b / 2), 0.013]);
    p.add(block(b, h, 0.026, 0.003), frame, [s * (w / 2 + b / 2), 0, 0.013]);
  }
  p.add(new THREE.PlaneGeometry(w, h), std({ map: art, roughness: 0.4, envMapIntensity: 1.2 }), [0, 0, 0.012]);
  p.add(plain(w, h, 0.004), paper, [0, 0, 0.004]);
  return p;
}


export function leaf(len: number, wid: number, droop: number) {
  const g = new THREE.PlaneGeometry(1, 1, 4, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, s = p.getX(i) * 2;
    const w = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.78)), 0.72) * wid * 0.5;
    p.setXYZ(i, s * w, Math.abs(s) * w * 0.34 - droop * t * t * len, t * len);
  }
  g.computeVertexNormals();
  return g;
}


/** Yaw then pitch, as the XYZ euler that Piece expects. */
export function eulerYX(yaw: number, pitch: number): P3 {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')));
  return [e.x, e.y, e.z];
}


export function books(covers: THREE.Material[], paper: THREE.Material, seed: number, n: number) {
  const p = new Piece(), r = rng(seed);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const w = 0.2 + r() * 0.06, d = 0.145 + r() * 0.03, h = 0.016 + r() * 0.018, ry = (r() - 0.5) * 0.5;
    const cov = covers[Math.floor(r() * covers.length)];
    p.add(plain(w - 0.006, h - 0.004, d - 0.008), paper, [0.002, y + h / 2, 0], [0, ry, 0]);
    for (const e of [0.0013, h - 0.0013]) p.add(plain(w, 0.0025, d), cov, [0, y + e, 0], [0, ry, 0]);
    p.put(new Piece().add(plain(0.0025, h, d), cov, [-w / 2, 0, 0]), [0, y + h / 2, 0], ry);
    y += h;
  }
  return p;
}

/** A row of upright books, left end at x = 0, spines to +Z. */
export function row(covers: THREE.Material[], seed: number, width: number, h0 = 0.2, dh = 0.07) {
  const p = new Piece(), q = rng(seed);
  for (let x = 0; x < width - 0.012;) {
    const w = Math.min(0.01 + q() * 0.022, width - x), h = h0 + q() * dh, d = 0.15 + q() * 0.05;
    p.add(plain(w - 0.001, h, d), covers[Math.floor(q() * covers.length)], [x + w / 2, h / 2, -d / 2]);
    x += w;
  }
  return p;
}

export function laptop(body: THREE.Material, screen: THREE.Material) {
  return new Piece().add(block(0.31, 0.014, 0.215, 0.005), body, [0, 0.007, 0])
    .add(block(0.27, 0.002, 0.095, 0.001), screen, [0, 0.0146, -0.03])
    .add(block(0.31, 0.205, 0.008, 0.004), body, [0, 0.112, -0.135], [-0.27, 0, 0])
    .add(plain(0.295, 0.188, 0.002), screen, [0, 0.1135, -0.1302], [-0.27, 0, 0]);
}

/** Mattress, duvet and pillows. Head at -Z, foot at +Z, top of the frame at y. */
export function bedding(o: { y: number; w: number; l: number; mattress: THREE.Material; duvet: THREE.Material; fold: THREE.Material; pillow: THREE.Material; accent?: THREE.Material; h?: number; fat?: number }) {
  const { y, w, l, h = 0.2, fat = 0.11 } = o, p = new Piece(), top = y + h;
  p.add(soft(w, h, l, { r: 0.055, seg: 10, scale: 0.4 }), o.mattress, [0, y + h / 2, 0]);
  const dl = l * 0.66;
  p.add(soft(w + 0.11, fat, dl, { r: fat / 2.1, seg: 16, puff: [0.01, 0.028, 0.012], scale: 0.34 }), o.duvet, [0, top + 0.012, l / 2 - dl / 2 + 0.025]);
  for (const s of [-1, 1]) p.add(soft(0.035, 0.24, dl - 0.05, { r: 0.017, seg: 8, puff: [0.012, 0, 0], scale: 0.34 }), o.duvet, [s * (w / 2 + 0.04), top - 0.08, l / 2 - dl / 2 + 0.02]);
  p.add(soft(w + 0.12, fat * 0.9, 0.3, { r: fat / 2.4, seg: 12, puff: [0.008, 0.02, 0.01], scale: 0.34 }), o.fold, [0, top + 0.035, l / 2 - dl + 0.12], [0.05, 0, 0]);
  const pw = w / 2 - 0.09;
  for (const s of [-1, 1]) p.add(soft(pw, 0.15, 0.42, { r: 0.062, seg: 12, puff: [0, 0.03, 0], scale: 0.34 }), o.pillow, [s * (pw / 2 + 0.035), top + 0.085, -l / 2 + 0.27], [0.24, s * 0.04, 0]);
  if (o.accent) p.add(soft(0.44, 0.28, 0.12, { r: 0.05, seg: 12, puff: [0, 0, 0.035], scale: 0.22 }), o.accent, [0.02, top + 0.17, -l / 2 + 0.5], [-0.62, 0.05, 0]);
  return p;
}

/** Stems with leaves scattered round them, for olive trees and maples. */
export function canopy(o: { bark: THREE.Material; leaf: THREE.Material; leaf2: THREE.Material; geo: THREE.BufferGeometry; seed: number; h: number; spread: number; n: number; y: number; tiers?: number }) {
  const p = new Piece(), r = rng(o.seed), b = o.tiers ?? 9;
  const trunk = [0, 0.3, 0.62, 1].map((t) => new THREE.Vector3(Math.sin(t * 4 + o.seed) * 0.05 * t, o.y + o.h * 0.72 * t, Math.cos(t * 5) * 0.035 * t));
  const tc = new THREE.CatmullRomCurve3(trunk);
  p.add(new THREE.TubeGeometry(tc, 18, 0.0165, 10), o.bark);
  for (let i = 0; i < b; i++) {
    const t0 = 0.42 + 0.58 * (i / (b - 1)), base = tc.getPoint(t0), a = i * 2.4 + r(), len = o.spread * (1.12 - t0 * 0.55) * (0.8 + r() * 0.4);
    const end = base.clone().add(new THREE.Vector3(Math.cos(a) * len, o.h * (0.13 + r() * 0.16), Math.sin(a) * len));
    const c = new THREE.QuadraticBezierCurve3(base, base.clone().lerp(end, 0.5).setY(end.y - 0.02), end);
    p.add(new THREE.TubeGeometry(c, 8, 0.0058, 6), o.bark);
    for (let k = 0; k < o.n; k++) {
      const q = c.getPoint(0.3 + 0.7 * (k / o.n)), j = 0.055;
      p.add(o.geo, k % 4 ? o.leaf : o.leaf2, [q.x + (r() - 0.5) * j, q.y + (r() - 0.35) * j * 1.5, q.z + (r() - 0.5) * j], eulerYX(r() * 6.28, -0.7 + r() * 1.1));
    }
  }
  return p;
}

export function pot(m: THREE.Material, soil: THREE.Material, r: number, h: number, round = false) {
  return new Piece().add(lathe(round
    ? [[0, 0], [r * 0.5, 0], [r * 0.82, h * 0.14], [r, h * 0.45], [r * 0.93, h * 0.78], [r * 0.74, h], [r * 0.68, h], [r * 0.68, h * 0.9], [0, h * 0.9]]
    : [[0, 0], [r * 0.86, 0], [r * 0.9, 0.008], [r, h - 0.01], [r * 0.985, h], [r * 0.9, h], [r * 0.9, h * 0.9], [0, h * 0.9]], 48), m)
    .add(new THREE.CircleGeometry(r * (round ? 0.7 : 0.9), 32), soil, [0, h * 0.92, 0], [-Math.PI / 2, 0, 0]);
}

export interface RunOpts {
  front: THREE.Material; body: THREE.Material; top: THREE.Material; splash?: THREE.Material; kick: THREE.Material; metal: THREE.Material; dark: THREE.Material;
  handle: (w: number, h: number) => Piece | null; r?: number; topH?: number; legs?: boolean; front2?: THREE.Material;
  /** Doors run their grain or ribs upright. */
  grain?: 0 | 1 | 2;
}
/** Base cabinets 2.5 m long with a sink and hob. Back at z = -0.3, left end at x = -1.25. */
export function kitchenRun(o: RunOpts) {
  const p = new Piece(), W = 2.5, D = 0.58, H = 0.86, k = 0.1, tH = o.topH ?? 0.035, n = 5, w = W / n, r = o.r ?? 0.004;
  p.add(block(W, H - k, D - 0.04, 0.004), o.body, [0, k + (H - k) / 2, -0.02]);
  if (o.legs) for (const x of [-W / 2 + 0.07, -0.42, 0.42, W / 2 - 0.07]) for (const z of [-0.22, 0.2]) p.add(cyl(0.016, 0.013, k, 16), o.metal, [x, k / 2, z]);
  else p.add(plain(W - 0.02, k, D - 0.1), o.kick, [0, k / 2, -0.03]);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + w * (i + 0.5), drawers = i === 1 ? 3 : 1, dh = (H - k) / drawers;
    for (let j = 0; j < drawers; j++) {
      if (i === 3) continue;
      const y = k + dh * (j + 0.5);
      p.add(block(w - 0.008, dh - 0.008, 0.022, r, 0.9, o.grain ?? (drawers > 1 ? 0 : 1)), i % 2 && o.front2 ? o.front2 : o.front, [x, y, D / 2 - 0.022]);
      const hd = o.handle(w, dh);
      if (hd) p.put(hd, [x, y, D / 2 - 0.011]);
    }
  }
  // Oven under the hob.
  const ox = -W / 2 + w * 3.5;
  p.add(block(w - 0.008, 0.6, 0.022, 0.004), o.metal, [ox, k + 0.42, D / 2 - 0.022]).add(block(w - 0.09, 0.36, 0.012, 0.012), o.dark, [ox, k + 0.35, D / 2 - 0.012]);
  p.add(cyl(0.008, 0.008, w - 0.12, 14), o.metal, [ox, k + 0.6, D / 2 + 0.024], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 4; i++) p.add(cyl(0.014, 0.014, 0.018, 18), o.dark, [ox - 0.12 + i * 0.08, k + 0.675, D / 2 - 0.004], [Math.PI / 2, 0, 0]);
  p.add(block(w - 0.008, 0.115, 0.022, 0.004, 0.9, 0), o.front, [ox, k + 0.062, D / 2 - 0.022]);
  p.add(block(W + 0.02, tH, D + 0.03, Math.min(0.012, tH / 3), 0.9, 0), o.top, [0, H + tH / 2, 0]);
  const T = H + tH;
  p.add(block(0.44, 0.005, 0.4, 0.002), o.dark, [ox, T + 0.002, 0]);
  for (const [x, z, q] of [[-0.1, 0.09, 0.07], [0.1, 0.09, 0.055], [-0.1, -0.09, 0.055], [0.1, -0.09, 0.07]] as const)
    p.add(new THREE.TorusGeometry(q, 0.005, 8, 32), o.metal, [ox + x, T + 0.012, z], [Math.PI / 2, 0, 0]);
  const sx = -W / 2 + w * 0.9;
  p.add(block(0.46, 0.006, 0.38, 0.003), o.metal, [sx, T + 0.002, 0.01]).add(block(0.4, 0.004, 0.32, 0.002), o.dark, [sx, T + 0.0045, 0.01]);
  p.add(tube([[sx, T, -0.2], [sx, T + 0.27, -0.2], [sx, T + 0.27, -0.03], [sx, T + 0.2, -0.03]], 0.0095, 0.07), o.metal);
  if (o.splash) p.add(plain(W, 0.13, 0.012, 0.9, 0), o.splash, [0, T + 0.065, -0.283]);
  return p;
}

export function saucepan(m: THREE.Material, knob: THREE.Material) {
  return new Piece().add(lathe([[0, 0], [0.088, 0], [0.096, 0.01], [0.098, 0.1], [0.101, 0.104], [0.09, 0.116], [0.03, 0.13], [0, 0.131]], 40), m)
    .add(new THREE.SphereGeometry(0.014, 16, 12), knob, [0, 0.141, 0])
    .add(block(0.055, 0.012, 0.03, 0.005), m, [-0.118, 0.084, 0]).add(block(0.055, 0.012, 0.03, 0.005), m, [0.118, 0.084, 0]);
}

export function kettle(m: THREE.Material, grip: THREE.Material) {
  return new Piece().add(lathe([[0, 0], [0.085, 0], [0.093, 0.012], [0.085, 0.075], [0.055, 0.118], [0.03, 0.126], [0, 0.128]], 40), m)
    .add(new THREE.SphereGeometry(0.012, 14, 10), grip, [0, 0.137, 0])
    .add(tube([[0.07, 0.06, 0], [0.115, 0.08, 0], [0.135, 0.125, 0]], 0.0115, 0.03), m)
    .add(tube([[-0.066, 0.1, 0], [-0.075, 0.205, 0], [0.06, 0.205, 0], [0.05, 0.11, 0]], 0.0075, 0.05), grip);
}

export function bottles(ms: THREE.Material[], seed = 2) {
  const p = new Piece(), r = rng(seed);
  ms.forEach((m, i) => { const h = 0.13 + r() * 0.11, q = 0.024 + r() * 0.012;
    p.add(lathe([[0, 0], [q, 0], [q * 1.04, 0.006], [q, h * 0.62], [q * 0.42, h * 0.8], [q * 0.42, h], [0, h]], 28), m, [i * 0.082, 0, (r() - 0.5) * 0.04]); });
  return p;
}

export function vase(m: THREE.Material, h: number, r: number, neck = 0.35) {
  return new Piece().add(lathe([[0, 0], [r * 0.55, 0], [r * 0.92, h * 0.16], [r, h * 0.42], [r * 0.7, h * 0.72], [r * neck, h * 0.86], [r * neck * 1.15, h], [r * neck * 0.9, h], [r * neck * 0.8, h * 0.85], [0, h * 0.8]], 44), m);
}

/** An abstract print, drawn from a list of shapes. */
export const print = (w: number, h: number, fn: (x: CanvasRenderingContext2D) => void) => drawn(w, h, fn);
