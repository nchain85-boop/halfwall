import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './textures';

/** Geometry helpers. Units are metres throughout. */

const uvr = rng(77);

/**
 * World-scale box projection. Grain follows the longest side, so every leg, rail
 * and door gets timber running the right way at the right size.
 */
export function projectUV(g: THREE.BufferGeometry, scale = 1, grain?: 0 | 1 | 2, fixed = false) {
  if (g.index) g = g.toNonIndexed();
  if (!g.attributes.normal) g.computeVertexNormals();
  g.computeBoundingBox();
  const s = g.boundingBox!.getSize(new THREE.Vector3()).toArray();
  const a = grain ?? (s.indexOf(Math.max(...s)) as 0 | 1 | 2);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const ou = fixed ? 0 : uvr(), ov = fixed ? 0 : uvr();
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
    n.copy(B).sub(A).cross(C.clone().sub(A));
    const an = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
    const d = an.indexOf(Math.max(...an));
    const rest = [0, 1, 2].filter((k) => k !== d);
    // End faces keep upright ribs upright.
    const u = rest.includes(a) ? a : a === 0 ? rest[1] : rest[0];
    const v = rest.find((k) => k !== u)!;
    [A, B, C].forEach((q, j) => {
      const e = q.toArray();
      uv[(i + j) * 2] = e[u] / scale + ou;
      uv[(i + j) * 2 + 1] = e[v] / scale + ov;
    });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function smooth(g: THREE.BufferGeometry) {
  const p = g.attributes.position, idx = g.index!;
  const map = new Map<string, THREE.Vector3>(), keys: string[] = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
    keys.push(k);
    if (!map.has(k)) map.set(k, new THREE.Vector3());
  }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < idx.count; i += 3) {
    const [i0, i1, i2] = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2);
    const n = b.sub(a).cross(c.sub(a));
    for (const j of [i0, i1, i2]) map.get(keys[j])!.add(n);
  }
  const out = new Float32Array(p.count * 3);
  keys.forEach((k, i) => map.get(k)!.clone().normalize().toArray(out, i * 3));
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
}

export interface SoftOpts { r?: number; seg?: number; puff?: [number, number, number]; scale?: number; grain?: 0 | 1 | 2; sag?: number }

/** A rounded, optionally stuffed block: cushions, mattresses, cabinets. */
export function soft(w: number, h: number, d: number, o: SoftOpts = {}) {
  const { r = 0.02, seg = 4, puff = [0, 0, 0], scale = 0.5, grain, sag = 0 } = o;
  const g: THREE.BufferGeometry = new THREE.BoxGeometry(2, 2, 2, seg, seg, seg);
  const p = g.attributes.position;
  const half = [w / 2, h / 2, d / 2];
  const rr = Math.min(r, ...half.map((x) => x * 0.999));
  const v = [0, 0, 0];
  // Rows of vertices bunch up inside the rounded edge, where the curvature is.
  const remap = (t: number, H: number) => {
    const k = Math.min(0.5, 2 / seg), a = Math.abs(t), inner = (H - rr) / H;
    const m = a > 1 - k ? inner + (1 - inner) * ((a - (1 - k)) / k) : (a / (1 - k)) * inner;
    return Math.sign(t) * m * H;
  };
  for (let i = 0; i < p.count; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)];
    for (let k = 0; k < 3; k++) v[k] = remap(q[k], half[k]);
    const inn = v.map((x, k) => Math.max(-(half[k] - rr), Math.min(half[k] - rr, x)));
    const dl = v.map((x, k) => x - inn[k]);
    const L = Math.hypot(dl[0], dl[1], dl[2]) || 1;
    const u = inn.map((x, k) => x + (dl[k] / L) * rr);
    const nn = u.map((x, k) => x / half[k]);
    for (let k = 0; k < 3; k++) {
      if (!puff[k]) continue;
      const [m, n] = [0, 1, 2].filter((e) => e !== k);
      u[k] += nn[k] * puff[k] * (1 - nn[m] ** 2) * (1 - nn[n] ** 2);
    }
    if (sag) u[1] -= sag * (1 - nn[0] ** 2) * Math.max(0, nn[1]);
    p.setXYZ(i, u[0], u[1], u[2]);
  }
  smooth(g);
  return projectUV(g, scale, grain);
}

/** Crisp joinery with a small eased edge. */
export const block = (w: number, h: number, d: number, r = 0.004, scale = 0.9, grain?: 0 | 1 | 2) =>
  soft(w, h, d, { r, seg: 4, scale, grain });

export const plain = (w: number, h: number, d: number, scale = 1, grain?: 0 | 1 | 2) =>
  projectUV(new THREE.BoxGeometry(w, h, d), scale, grain);

export function cyl(rt: number, rb: number, h: number, seg = 32, scale = 0.6) {
  return projectUV(new THREE.CylinderGeometry(rt, rb, h, seg), scale, 1);
}

/** Turned profile, points as [radius, height]. */
export function lathe(pts: [number, number][], seg = 40) {
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

export type P3 = [number, number, number];

/** Bent tube through points, with rounded corners of radius `bend`. */
export function tube(points: P3[], radius: number, bend = 0.08, closed = false, radial = 12) {
  const v = points.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath<THREE.Vector3>();
  const n = v.length;
  const corner = (i: number) => {
    const c = v[i], a = v[(i - 1 + n) % n], b = v[(i + 1) % n];
    const da = a.clone().sub(c), db = b.clone().sub(c);
    const k = Math.min(bend, da.length() / 2.01, db.length() / 2.01);
    return { c, s: c.clone().add(da.setLength(k)), e: c.clone().add(db.setLength(k)) };
  };
  const first = closed ? 0 : 1, last = closed ? n : n - 1;
  let pen = closed ? corner(n - 1).e : v[0];
  let bends = 0;
  for (let i = first; i < last; i++) {
    const k = corner(i);
    path.add(new THREE.LineCurve3(pen, k.s));
    path.add(new THREE.QuadraticBezierCurve3(k.s, k.c, k.e));
    pen = k.e; bends++;
  }
  if (!closed) path.add(new THREE.LineCurve3(pen, v[n - 1]));
  const pts: THREE.Vector3[] = [];
  for (const c of path.curves) {
    const q = c instanceof THREE.LineCurve3 ? c.getPoints(1) : c.getPoints(8);
    for (const e of q) if (!pts.length || pts[pts.length - 1].distanceTo(e) > 1e-4) pts.push(e);
  }
  if (closed && pts[0].distanceTo(pts[pts.length - 1]) < 1e-4) pts.pop();
  class Poly extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, target = new THREE.Vector3()) {
      const m = closed ? pts.length : pts.length - 1;
      const f = Math.min(t * m, m - 1e-6), i = Math.floor(f);
      return target.copy(pts[i]).lerp(pts[(i + 1) % pts.length], f - i);
    }
    getPointAt(t: number, target?: THREE.Vector3) { return this.getPoint(t, target); }
    getTangentAt(t: number, target = new THREE.Vector3()) {
      const m = closed ? pts.length : pts.length - 1, e = 0.5 / m;
      const a = closed ? (t - e + 1) % 1 : Math.max(0, t - e), b = closed ? (t + e) % 1 : Math.min(1, t + e);
      return target.copy(this.getPoint(b)).sub(this.getPoint(a)).normalize();
    }
  }
  return new THREE.TubeGeometry(new Poly(), closed ? pts.length : pts.length - 1, radius, radial, closed);
}

/** Flat shape pulled up into a slab with an eased edge, lying in XZ, base at y = 0. */
export function slab(shape: THREE.Shape, h: number, bevel = 0.003, curve = 24) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: curve,
  });
  g.translate(0, 0, bevel);
  g.rotateX(-Math.PI / 2);
  return g;
}

export function roundRect(w: number, d: number, r: number) {
  const s = new THREE.Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Collects parts, then bakes them to one mesh per material so phones draw little. */
export class Piece {
  /** Where this piece shines from, when it is a lamp. */
  light?: { pos: P3; color: string; power: number };
  readonly parts: { g: THREE.BufferGeometry; m: THREE.Material }[] = [];

  lamp(pos: P3, color: string, power: number) { this.light = { pos, color, power }; return this; }

  add(g: THREE.BufferGeometry, m: THREE.Material, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0], scale: P3 | number = 1) {
    if (!m) throw new Error('Piece.add: missing material');
    const s = typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : new THREE.Vector3(...scale);
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), s);
    const c = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(mat);
    for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k);
    c.clearGroups();
    this.parts.push({ g: c, m });
    return this;
  }

  /** Copy another piece's parts in at a position, e.g. a lamp onto a sideboard. */
  put(p: Piece, pos: P3 = [0, 0, 0], ry = 0, rx = 0) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(...pos);
    for (const q of p.parts) this.parts.push({ g: q.g.clone().applyMatrix4(m), m: q.m });
    if (p.light) this.light = { ...p.light, pos: new THREE.Vector3(...p.light.pos).applyMatrix4(m).toArray() };
    return this;
  }

  build(name: string) {
    const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
    for (const { g, m } of this.parts) by.set(m, [...(by.get(m) ?? []), g]);
    const out = new THREE.Group();
    out.name = name;
    for (const [m, gs] of by) {
      const mesh = new THREE.Mesh(mergeGeometries(gs, false), m);
      mesh.castShadow = !m.userData.noCast;
      mesh.receiveShadow = true;
      out.add(mesh);
    }
    return out;
  }
}
