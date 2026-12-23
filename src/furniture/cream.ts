import * as THREE from 'three';
import { Piece, block, cyl, lathe, plain, projectUV, roundRect, slab, soft, tube, type P3 } from '../scene/kit';
import { boucle, drawn, flutes, planks, plaster, rng, weave, wood } from '../scene/textures';
import { bedding, books, canopy, cloth, curtain, framed, glassMat, kettle, kitchenRun, laptop, leaf, pot, row, saucepan, std, tex, vase, type Look } from './common';

/** Cream: everything round. Looped wool, fluted fronts, pale oak, no straight edge where a curve will do. */
function mats() {
  const b = boucle('#f7efe2', '#cdbda4'), c = boucle('#b9835a', '#744a2c'), l = weave('#f8f1e4', '#e3d6c0', 34), t = weave('#cba680', '#a27c55', 30);
  return {
    wool: cloth(b, 2.6, '#fff6e6', 0.35), caramel: cloth(c, 2.6, '#f0cfa8', 0.4),
    linen: tex(l, 1.3, { roughness: 0.96 }), tan: tex(t, 1.6, { roughness: 0.96 }),
    curtain: tex(l, 1.2, { roughness: 0.95, side: THREE.DoubleSide }),
    oak: tex(wood('#d2aa76', '#a47a48', 31), 0.4, { roughness: 0.5 }), oakDeep: tex(wood('#a87a4c', '#76502c', 33), 0.4, { roughness: 0.5 }),
    lacquer: std({ color: '#f4ebdc', roughness: 0.3, envMapIntensity: 1.1 }), matte: std({ color: '#efe4d2', roughness: 0.8 }),
    flute: tex(flutes('#eddcc2', '#b0966f', 14, 0.98), 4, { roughness: 0.55 }),
    stone: std({ color: '#e9dcc8', roughness: 0.55 }), blush: std({ color: '#c98666', roughness: 0.45 }), butter: std({ color: '#e6bf68', roughness: 0.5 }),
    brass: std({ color: '#d8b476', metalness: 1, roughness: 0.28, envMapIntensity: 1.8 }), white: std({ color: '#fbf7ef', roughness: 0.35 }),
    dark: std({ color: '#4a3d33', roughness: 0.4 }), screen: std({ color: '#2b2724', roughness: 0.12, envMapIntensity: 1.6 }),
    paper: std({ color: '#f4ecdf', roughness: 0.95 }), leaf: std({ color: '#7c8f66', roughness: 0.5, side: THREE.DoubleSide }), leaf2: std({ color: '#a3b086', roughness: 0.5, side: THREE.DoubleSide }),
    bark: std({ color: '#8d765c', roughness: 0.9 }), soil: std({ color: '#5a4636', roughness: 1 }), stalk: std({ color: '#d9c199', roughness: 1 }),
    glow: std({ color: '#fff4e0', emissive: '#ffc98a', emissiveIntensity: 0, roughness: 0.5 }),
    mirror: std({ color: '#d3dcda', metalness: 0.25, roughness: 0.08, envMapIntensity: 1.6 }),
  };
}
type M = ReturnType<typeof mats>;

const drum = (r: number, h: number, e = 0.03): [number, number][] => [[0, 0], [r - e * 0.4, 0], [r, e * 0.4], [r, h - e], [r - e * 0.3, h - e * 0.3], [r - e, h], [0, h]];
/** A pebble outline. */
function pebble(rx: number, rz: number, seed: number, wob = 0.09) {
  const r = rng(seed), k = [r() * 6, r() * 6, r() * 6], pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, q = 1 + wob * Math.sin(a * 2 + k[0]) + wob * 0.6 * Math.sin(a * 3 + k[1]);
    return new THREE.Vector2(Math.cos(a) * rx * q, Math.sin(a) * rz * q);
  });
  const s = new THREE.Shape(); s.moveTo(pts[0].x, pts[0].y); s.splineThru([...pts.slice(1), pts[0]]);
  return s;
}
const ballLamp = (m: M, h: number, r: number) => new Piece().add(lathe([[0, 0], [r * 0.75, 0], [r * 0.8, 0.012], [r * 0.3, h * 0.35], [r * 0.24, h * 0.7], [0, h * 0.7]], 36), m.lacquer).add(new THREE.SphereGeometry(r, 36, 26), m.glow, [0, h * 0.7 + r * 0.86, 0]);

function sofa(m: M) {
  const p = new Piece(), W = 2.12;
  p.add(soft(W, 0.3, 0.92, { r: 0.13, seg: 16, puff: [0.02, 0, 0.02], scale: 0.3 }), m.wool, [0, 0.2, 0]);
  // One long roll wraps round the back and arms.
  const path: P3[] = [[-W / 2 + 0.15, 0.47, 0.34], [-W / 2 + 0.15, 0.55, -0.3], [W / 2 - 0.15, 0.55, -0.3], [W / 2 - 0.15, 0.47, 0.34]];
  p.add(projectUV(tube(path, 0.155, 0.36, false, 22), 0.3, 0), m.wool);
  for (const e of [path[0], path[3]]) p.add(projectUV(new THREE.SphereGeometry(0.155, 28, 20), 0.3), m.wool, e);
  for (const s of [-1, 1]) p.add(soft(0.84, 0.17, 0.66, { r: 0.075, seg: 14, puff: [0.01, 0.035, 0.02], scale: 0.3 }), m.wool, [s * 0.42, 0.415, 0.1]);
  p.add(projectUV(new THREE.SphereGeometry(0.145, 32, 24), 0.25), m.caramel, [-0.62, 0.63, 0.0]);
  p.add(soft(0.44, 0.36, 0.13, { r: 0.06, seg: 12, puff: [0, 0, 0.04], scale: 0.25 }), m.tan, [0.58, 0.67, -0.03], [-0.35, -0.2, 0.05]);
  for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) p.add(cyl(0.04, 0.04, 0.06, 20), m.oakDeep, [x, 0.03, z]);
  return p;
}

function tub(m: M) {
  const p = new Piece(), g = new THREE.LatheGeometry(([[0.27, 0.1], [0.4, 0.1], [0.43, 0.16], [0.43, 0.6], [0.41, 0.68], [0.35, 0.72], [0.29, 0.68], [0.27, 0.6], [0.27, 0.1]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 40, Math.PI * 0.27, Math.PI * 1.46);
  p.add(projectUV(g, 0.28, 1), m.caramel);
  for (const a of [0.27, 1.73]) p.add(soft(0.17, 0.6, 0.1, { r: 0.05, seg: 10, puff: [0, 0.01, 0.02], scale: 0.28 }), m.caramel, [Math.sin(a * Math.PI) * 0.35, 0.41, Math.cos(a * Math.PI) * 0.35], [0, a * Math.PI + Math.PI / 2, 0]);
  p.add(projectUV(lathe([[0, 0.12], [0.3, 0.12], [0.35, 0.18], [0.35, 0.36], [0.31, 0.43], [0.2, 0.455], [0, 0.46]], 44), 0.28), m.wool, [0, 0, 0.05]);
  p.add(cyl(0.3, 0.3, 0.1, 36), m.oakDeep, [0, 0.05, 0]);
  return p;
}

function table(m: M) {
  const p = new Piece();
  p.add(slab(pebble(0.5, 0.36, 3), 0.075, 0.03, 30), m.lacquer, [-0.08, 0.3, 0]);
  for (const [x, z] of [[-0.34, 0.06], [0.16, 0.16], [0.08, -0.16]]) p.add(lathe(drum(0.085, 0.31, 0.02), 30), m.lacquer, [x, 0, z]);
  p.add(slab(pebble(0.27, 0.23, 8, 0.05), 0.06, 0.025, 28), m.oak, [0.44, 0.4, 0.17]).add(projectUV(lathe(drum(0.1, 0.41, 0.02), 32), 0.6, 1), m.oak, [0.46, 0, 0.18]);
  p.put(books([m.blush, m.white, m.butter], m.paper, 4, 2), [-0.3, 0.375, 0.03], 0.3);
  p.put(vase(m.stone, 0.16, 0.06), [0.04, 0.375, -0.1]);
  for (let i = 0; i < 5; i++) { const a = i * 1.3; p.add(tube([[0.04, 0.5, -0.1], [0.04 + Math.cos(a) * 0.05, 0.68, -0.1 + Math.sin(a) * 0.05]], 0.0022), m.stalk).add(soft(0.024, 0.075, 0.024, { r: 0.012, seg: 6 }), m.stalk, [0.04 + Math.cos(a) * 0.057, 0.71, -0.1 + Math.sin(a) * 0.057], [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]); }
  p.put(cup(m), [0.45, 0.46, 0.2]);
  return p;
}
const cup = (m: M) => new Piece().add(lathe([[0, 0], [0.026, 0], [0.038, 0.014], [0.041, 0.055], [0.037, 0.055], [0.034, 0.016], [0, 0.012]], 32), m.stone).add(new THREE.TorusGeometry(0.017, 0.005, 8, 20), m.stone, [0.05, 0.03, 0]);

function media(m: M) {
  const p = new Piece(), W = 1.84;
  p.add(slab(roundRect(W, 0.42, 0.205), 0.03, 0.008, 28), m.oak, [0, 0.47, 0]);
  p.add(projectUV(slab(roundRect(W - 0.05, 0.38, 0.185), 0.36, 0.004, 28), 0.42, 0), m.flute, [0, 0.11, 0]);
  p.add(slab(roundRect(W - 0.16, 0.3, 0.145), 0.11, 0, 20), m.oakDeep);
  for (const x of [-0.3, 0.3]) p.add(new THREE.SphereGeometry(0.017, 18, 14), m.brass, [x, 0.33, 0.196]);
  // A framed screen on an easel foot.
  p.add(soft(0.86, 0.5, 0.035, { r: 0.016, seg: 6 }), m.white, [-0.18, 0.79, -0.04]).add(block(0.81, 0.45, 0.004, 0.002), m.screen, [-0.18, 0.79, -0.0215]);
  for (const x of [-0.4, 0.04]) p.add(cyl(0.012, 0.016, 0.07, 14), m.brass, [x, 0.525, -0.04]);
  p.put(ballLamp(m, 0.22, 0.095), [0.62, 0.5, -0.02]).put(vase(m.blush, 0.2, 0.07), [-0.76, 0.5, 0.02]);
  return p.lamp([0.62, 0.86, 0], '#ffc88e', 2.2);
}

function rug(m: M) {
  const s = pebble(1.24, 0.86, 21, 0.045), p = new Piece();
  p.add(projectUV(slab(s, 0.026, 0.011, 40), 0.42), m.wool);
  const line = (k: number, seed: number) => { const pts = pebble(1.24 * k, 0.86 * k, seed, 0.06).getSpacedPoints(90).map((v) => new THREE.Vector3(v.x, 0.026, -v.y)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.012, 6, true); };
  return p.add(line(0.84, 21), m.tan).add(line(0.46, 5), m.caramel);
}

function lampFloor(m: M) {
  const p = new Piece(), x = 0.36, z = 0.34;
  p.add(lathe([[0, 0], [0.16, 0], [0.165, 0.012], [0.15, 0.03], [0, 0.034]], 44), m.lacquer);
  p.add(tube([[0, 0.02, 0], [0, 1.62, 0], [x, 1.7, z], [x, 1.55, z]], 0.012, 0.22), m.brass);
  // Pleated mushroom shade.
  const g = lathe([[0.24, 0], [0.235, 0.05], [0.19, 0.13], [0.1, 0.19], [0, 0.205]], 72), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getZ(i), pos.getX(i)), r = Math.hypot(pos.getX(i), pos.getZ(i)), q = r * (1 + 0.035 * Math.cos(a * 36)); pos.setX(i, Math.cos(a) * q); pos.setZ(i, Math.sin(a) * q); }
  g.computeVertexNormals();
  p.add(g, m.glow, [x, 1.38, z]).add(new THREE.SphereGeometry(0.05, 20, 14), m.glow, [x, 1.42, z]);
  return p.lamp([x, 1.36, z], '#ffd09a', 13);
}

const olive = (m: M) => pot(m.stone, m.soil, 0.2, 0.32, true).put(canopy({ bark: m.bark, leaf: m.leaf, leaf2: m.leaf2, geo: leaf(0.075, 0.021, 0.1), seed: 6, h: 1.3, spread: 0.3, n: 26, y: 0.28, tiers: 13 }));

function bed(m: M) {
  const p = new Piece(), W = 1.66, L = 2.04, s = new THREE.Shape();
  // Three soft scallops for a headboard.
  s.moveTo(-W / 2, 0); s.lineTo(-W / 2, 0.62);
  for (let i = 0; i < 3; i++) s.absarc(-W / 2 + (W / 3) * (i + 0.5), 0.62, W / 6, Math.PI, 0, true);
  s.lineTo(W / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.028, bevelSegments: 6, curveSegments: 20 });
  p.add(projectUV(g, 0.3), m.wool, [0, 0.12, -L / 2 - 0.085]);
  p.add(soft(W + 0.08, 0.24, L + 0.05, { r: 0.09, seg: 14, scale: 0.3 }), m.wool, [0, 0.2, 0.01]);
  for (const x of [-0.65, 0.65]) for (const z of [-0.8, 0.85]) p.add(lathe(drum(0.05, 0.09, 0.01), 24), m.oakDeep, [x, 0, z]);
  p.put(bedding({ y: 0.3, w: W - 0.08, l: L - 0.06, mattress: m.linen, duvet: m.linen, fold: m.tan, pillow: m.linen, accent: m.caramel, fat: 0.14 }));
  return p;
}

const bedside = (m: M) => new Piece().add(projectUV(lathe(drum(0.21, 0.46, 0.025), 48), 0.42, 1), m.lacquer).add(projectUV(new THREE.CylinderGeometry(0.212, 0.212, 0.34, 48, 1, true), 0.42, 0), m.flute, [0, 0.21, 0])
  .put(ballLamp(m, 0.17, 0.08), [-0.05, 0.46, -0.02]).put(books([m.blush, m.white], m.paper, 3, 1), [0.06, 0.46, 0.09], 0.9).lamp([-0.03, 0.72, 0.02], '#ffc98e', 1.5);

function wardrobe(m: M) {
  const p = new Piece(), W = 1.18, H = 2.08, D = 0.55;
  p.add(soft(W, H - 0.06, D, { r: 0.06, seg: 10, scale: 1 }), m.lacquer, [0, H / 2 + 0.03, 0]);
  p.add(block(W - 0.1, 0.08, D - 0.08, 0.01), m.oakDeep, [0, 0.04, 0]);
  for (const s of [-1, 1]) {
    // Arched inset panels.
    const a = new THREE.Shape(), w = 0.2;
    a.moveTo(-w, 0); a.lineTo(-w, 1.4); a.absarc(0, 1.4, w, Math.PI, 0, true); a.lineTo(w, 0); a.closePath();
    const g = new THREE.ExtrudeGeometry(a, { depth: 0.006, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 20 });
    p.add(projectUV(g, 0.42, 0), m.flute, [s * 0.285, 0.22, D / 2]);
    p.add(new THREE.SphereGeometry(0.02, 20, 14), m.brass, [s * 0.045, 1.02, D / 2 + 0.022]);
  }
  p.add(block(0.004, H - 0.16, 0.004, 0.001), m.dark, [0, H / 2 + 0.03, D / 2 + 0.001]);
  return p;
}

function kitchen(m: M) {
  const knob = () => new Piece().add(new THREE.SphereGeometry(0.0165, 18, 14), m.brass, [0, 0.0, 0.018]);
  const p = new Piece(), run = kitchenRun({ front: m.lacquer, front2: m.flute, body: m.lacquer, top: m.oak, splash: m.stone, kick: m.oakDeep, metal: m.brass, dark: m.dark, r: 0.011, topH: 0.045, grain: 0, handle: (_, h) => (h > 0.3 ? knob().put(new Piece(), [0, 0, 0]) : knob()) });
  // The run ends in a quarter-round open shelf.
  for (const y of [0.1, 0.48, 0.885]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 0.5); s.absarc(0, 0.25, 0.25, Math.PI / 2, -Math.PI / 2, true); run.add(slab(s, 0.025, 0.005, 20), m.oak, [1.255, y - 0.005, 0.25]); }
  // A little narrower than the others, so the rounded end stops inside the outer wall.
  for (const q of run.parts) p.parts.push({ g: q.g.clone().translate(1.25, 0, 0).scale(0.93, 1, 1).translate(-1.25, 0, 0), m: q.m });
  p.put(vase(m.blush, 0.17, 0.055), [1.18, 0.905, 0]).put(books([m.white, m.butter, m.blush], m.paper, 7, 3), [1.17, 0.5, 0], 1.2);
  const x = -1.6;
  p.add(soft(0.64, 1.86, 0.57, { r: 0.075, seg: 12 }), m.butter, [x, 0.95, -0.01]);
  p.add(slab(roundRect(0.643, 0.573, 0.076), 0.006, 0.001, 12), m.dark, [x, 0.72, -0.01]);
  for (const [y, h] of [[1.0, 0.36], [0.6, 0.16]]) p.add(soft(0.026, h, 0.03, { r: 0.012, seg: 6 }), m.brass, [x + 0.25, y, 0.285]);
  p.put(kettle(m.white, m.oakDeep), [0.3, 0.915, -0.09], 0.4).put(saucepan(m.blush, m.oakDeep), [0.5, 0.915, 0.09]);
  p.add(slab(roundRect(0.24, 0.34, 0.1), 0.02, 0.006, 16), m.oakDeep, [-0.1, 0.93, -0.255], [Math.PI / 2 - 0.12, 0, 0]);
  p.add(lathe([[0, 0], [0.06, 0], [0.12, 0.05], [0.125, 0.062], [0.115, 0.06], [0.06, 0.012], [0, 0.01]], 36), m.stone, [-0.18, 0.905, 0.06]);
  for (const [a, b] of [[0.03, 0.02], [-0.04, 0.02], [0, -0.04]]) p.add(new THREE.SphereGeometry(0.034, 20, 14), m.butter, [-0.18 + a, 0.95, 0.06 + b], [0, 0, 0.4], [1.2, 0.95, 0.95]);
  return p;
}

function dining(m: M) {
  const p = new Piece();
  p.add(lathe([[0, 0.7], [0.4, 0.7], [0.47, 0.715], [0.475, 0.73], [0.465, 0.745], [0, 0.745]], 72), m.lacquer);
  p.add(lathe([[0, 0], [0.24, 0], [0.245, 0.012], [0.16, 0.04], [0.07, 0.13], [0.048, 0.3], [0.055, 0.5], [0.12, 0.66], [0.2, 0.705], [0, 0.705]], 56), m.lacquer);
  const chair = new Piece();
  chair.add(projectUV(lathe([[0, 0.38], [0.17, 0.38], [0.215, 0.41], [0.215, 0.44], [0.17, 0.475], [0, 0.48]], 40), 0.28), m.caramel);
  chair.add(soft(0.38, 0.24, 0.07, { r: 0.034, seg: 14, puff: [0.015, 0.02, 0.012], scale: 0.28 }), m.caramel, [0, 0.68, -0.2], [-0.12, 0, 0]);
  for (const [x, z] of [[-0.14, 0.12], [0.14, 0.12], [-0.15, -0.17], [0.15, -0.17]]) chair.add(tube([[x, z < 0 ? 0.7 : 0.4, z < 0 ? z - 0.015 : z], [x * 1.2, 0.006, z * 1.2]], 0.0155), m.oak);
  for (const [a, d] of [[0.45, 0.66], [2.7, 0.7], [4.6, 0.65]]) p.put(chair, [Math.sin(a) * d, 0, Math.cos(a) * d], a + Math.PI);
  p.put(vase(m.stone, 0.19, 0.075), [0.02, 0.745, -0.06]).put(canopy({ bark: m.bark, leaf: m.leaf, leaf2: m.leaf2, geo: leaf(0.05, 0.02, 0.1), seed: 3, h: 0.3, spread: 0.11, n: 9, y: 0.9, tiers: 5 }), [0.02, 0, -0.06]);
  return p.put(cup(m), [-0.2, 0.745, 0.14]).put(cup(m), [0.22, 0.745, 0.12], 2);
}

function desk(m: M) {
  const p = new Piece(), W = 1.2;
  p.add(slab(roundRect(W, 0.56, 0.27), 0.045, 0.014, 28), m.oak, [0, 0.7, 0]);
  for (const s of [-1, 1]) p.add(projectUV(lathe(drum(0.15, 0.71, 0.01), 44), 0.42, 0), m.flute, [s * 0.4, 0, -0.02]);
  p.put(laptop(m.white, m.screen), [-0.02, 0.745, 0.02], 0.08).put(ballLamp(m, 0.2, 0.085), [0.42, 0.745, -0.08]).put(books([m.butter, m.blush, m.white], m.paper, 9, 3), [-0.4, 0.745, -0.03], 1.3);
  p.add(lathe([[0, 0], [0.034, 0], [0.036, 0.09], [0.031, 0.09], [0.03, 0.01], [0, 0.01]], 28), m.blush, [0.24, 0.745, -0.17]);
  for (let i = 0; i < 4; i++) p.add(cyl(0.0035, 0.0035, 0.15, 8), [m.oak, m.dark, m.butter, m.white][i], [0.24 + (i - 1.5) * 0.009, 0.82, -0.17], [0.1 * (i - 1), 0, 0.09 * (1.5 - i)]);
  return p.lamp([0.4, 1.1, 0], '#ffcb92', 1.3);
}

function chair(m: M) {
  const p = new Piece();
  p.add(projectUV(lathe([[0, 0.4], [0.19, 0.4], [0.235, 0.43], [0.235, 0.47], [0.19, 0.505], [0, 0.51]], 44), 0.28), m.wool);
  const g = new THREE.LatheGeometry(([[0.19, 0.6], [0.235, 0.6], [0.25, 0.63], [0.25, 0.78], [0.235, 0.81], [0.205, 0.81], [0.19, 0.78], [0.19, 0.6]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 30, Math.PI * 0.6, Math.PI * 0.8);
  p.add(projectUV(g, 0.28), m.wool);
  for (const a of [0.7, 1.35]) p.add(soft(0.07, 0.2, 0.06, { r: 0.028, seg: 8 }), m.wool, [Math.sin(a * Math.PI - 0.32) * 0.22, 0.705, Math.cos(a * Math.PI - 0.32) * 0.22]);
  for (const [x, z] of [[-0.15, 0.14], [0.15, 0.14], [-0.15, -0.15], [0.15, -0.15]]) p.add(tube([[x, z < 0 ? 0.64 : 0.42, z], [x * 1.22, 0.006, z * 1.22]], 0.015), m.oak);
  return p;
}

function shelf(m: M) {
  // A run of arches, like a tiny colonnade.
  const p = new Piece(), W = 0.8, H = 0.98, D = 0.32, s = roundRect(W, H, 0.09), r = 0.155;
  for (const x of [-0.19, 0.19]) for (const y of [-0.42, 0.04]) {
    const h = new THREE.Path(); h.moveTo(x - r, y); h.lineTo(x - r, y + 0.2); h.absarc(x, y + 0.2, r, Math.PI, 0, true); h.lineTo(x + r, y); h.closePath(); s.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: D - 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 18 });
  p.add(g, m.lacquer, [0, H / 2 + 0.01, -D / 2 + 0.01]).add(plain(W - 0.1, H - 0.1, 0.012), m.matte, [0, H / 2, -D / 2 + 0.012]);
  p.put(row([m.blush, m.white, m.butter, m.stone, m.oakDeep], 6, 0.2, 0.17, 0.05), [-0.33, 0.08, 0.1]).put(vase(m.blush, 0.17, 0.06), [0.19, 0.08, 0.04]).put(row([m.white, m.butter, m.oakDeep, m.stone], 11, 0.15, 0.17, 0.06), [0.06, 0.54, 0.1]).put(vase(m.stone, 0.2, 0.07), [-0.19, 0.54, 0.03]);
  p.put(books([m.white, m.blush], m.paper, 12, 2), [0.16, H + 0.02, 0]).add(new THREE.TorusGeometry(0.075, 0.026, 18, 40), m.stone, [-0.18, H + 0.12, 0], [0, 0.4, 0]);
  return p;
}

const arcs = (bg: string, cs: string[]) => drawn(480, 640, (x) => {
  x.fillStyle = bg; x.fillRect(0, 0, 480, 640);
  cs.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 40; x.beginPath(); x.arc(240, 420, 180 - i * 52, Math.PI, 0); x.lineTo(240 + 180 - i * 52, 560); x.moveTo(240 - 180 + i * 52, 420); x.lineTo(240 - 180 + i * 52, 560); x.stroke(); });
});
const curveArt = () => drawn(640, 480, (x) => {
  x.fillStyle = '#efe3cf'; x.fillRect(0, 0, 640, 480);
  x.fillStyle = '#d9a886'; x.beginPath(); x.ellipse(230, 270, 150, 120, 0.4, 0, 7); x.fill();
  x.fillStyle = '#e6c98b'; x.beginPath(); x.ellipse(430, 190, 100, 90, -0.3, 0, 7); x.fill();
  x.strokeStyle = '#6d5847'; x.lineWidth = 6; x.beginPath(); x.moveTo(70, 380); x.bezierCurveTo(220, 90, 340, 470, 570, 110); x.stroke();
});

export function cream(high: boolean): Look {
  const m = mats();
  const f = planks(['#d3b080', '#c8a271', '#dabb8e', '#be9765', '#cfaa78'], '#80603a', high ? 1024 : 512), floor = () => std({ map: f.map, bumpMap: f.bump, bumpScale: 0.8, roughness: 0.42 });
  const wavy = () => {
    const pts = Array.from({ length: 100 }, (_, i) => { const a = (i / 100) * 6.2832, q = 1 + 0.05 * Math.cos(a * 12); return new THREE.Vector2(Math.cos(a) * 0.27 * q, Math.sin(a) * 0.42 * q); });
    const s = new THREE.Shape(pts), o = new THREE.Shape(pts.map((v) => v.clone().multiplyScalar(1.13)));
    return new Piece().add(new THREE.ExtrudeGeometry(o, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3 }), m.lacquer).add(new THREE.ShapeGeometry(s), m.mirror, [0, 0, 0.0275]);
  };
  const drapes = (w: number, h: number, s: number) => () => curtain(m.curtain, w, h, 5, s);
  const pole = (w: number) => () => { const p = new Piece().add(cyl(0.012, 0.012, w, 16), m.brass, [0, 0, 0], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) p.add(new THREE.SphereGeometry(0.026, 20, 14), m.brass, [s * w / 2, 0, 0]).add(cyl(0.007, 0.007, 0.09, 10), m.brass, [s * (w / 2 - 0.05), 0, -0.045], [Math.PI / 2, 0, 0]); return p; };
  return {
    lift: 0.86,
    shell: {
      floor: { living: floor(), bedroom: floor(), kitchen: floor() }, floorScale: { living: [1.9, 1.05], bedroom: [1.9, 1.05], kitchen: [1.9, 1.05] }, window: 'plain',
      paint: tex(plaster('#f2e6d3', 15), 0.6, { roughness: 0.95 }), dado: tex(flutes('#e6d3b6', '#a98f69', 24, 0.99), 3, { roughness: 0.7 }), outside: tex(plaster('#faf6ee', 14), 0.2, { roughness: 0.95 }),
      cut: std({ color: '#cf8f6e', roughness: 0.8 }), rail: m.oak, skirt: m.lacquer, frame: m.white, door: m.lacquer, metal: m.brass, glass: glassMat(),
    },
    items: {
      sofa: () => sofa(m), armchair: () => tub(m), table: () => table(m), media: () => media(m), rug: () => rug(m), lamp: () => lampFloor(m), plant: () => olive(m), bed: () => bed(m), bedside: () => bedside(m),
      wardrobe: () => wardrobe(m), kitchen: () => kitchen(m), dining: () => dining(m), desk: () => desk(m), chair: () => chair(m), shelf: () => shelf(m),
    },
    decor: [
      { id: 'pouf', make: () => new Piece().add(projectUV(new THREE.SphereGeometry(0.27, 44, 30), 0.3), m.wool, [0, 0.19, 0], [0, 0, 0], [1, 0.7, 1]), at: [0.6, 0, 2.82] },
      { id: 'studyrug', make: () => new Piece().add(projectUV(slab(pebble(0.95, 0.72, 33, 0.05), 0.022, 0.009, 36), 0.4), m.tan), at: [2.15, 0, 1.0] },
      { id: 'bench', make: () => { const p = new Piece().add(soft(1.3, 0.16, 0.42, { r: 0.075, seg: 14, puff: [0.01, 0.02, 0.01], scale: 0.3 }), m.wool, [0, 0.36, 0]); for (const s of [-1, 1]) p.add(projectUV(lathe(drum(0.15, 0.29, 0.02), 40), 0.42, 0), m.flute, [s * 0.42, 0, 0]); return p.put(books([m.blush, m.butter, m.white], m.paper, 15, 2), [0.42, 0.455, 0], 0.4); }, at: [3.5, 0, 1.4], ry: -Math.PI / 2 },
      { id: 'mat', make: () => new Piece().add(slab((() => { const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.absarc(0, 0, 0.4, Math.PI, 0, true); return s; })(), 0.016, 0.005, 24), m.tan), at: [2.9, 0, 3.2] },
      { id: 'bedmat', make: () => new Piece().add(projectUV(slab(pebble(0.36, 0.58, 14, 0.04), 0.026, 0.01, 30), 0.4), m.wool), at: [-1.18, 0, -2.0] },
    ],
    hung: [
      { wall: 'mid', make: () => framed(m.paper, 0.86, 0.6, m.oak, curveArt()), at: [0.0, 1.72, -0.01] },
      { wall: 'left', make: () => framed(m.paper, 0.44, 0.58, m.oak, arcs('#f1e4cf', ['#d09b7a', '#e6c98b', '#a7b08c'])), at: [2.2, 1.78, -0.01] },
      { wall: 'left', make: drapes(0.42, 2.22, 2), at: [-2.86, 1.2, 0.09] }, { wall: 'left', make: drapes(0.42, 2.22, 5), at: [-0.34, 1.2, 0.09] }, { wall: 'left', make: pole(3.02), at: [-1.6, 2.33, 0.09] },
      { wall: 'back', make: drapes(0.32, 1.34, 8), at: [-3.22, 1.64, 0.08] }, { wall: 'back', make: drapes(0.32, 1.34, 9), at: [-1.48, 1.64, 0.08] }, { wall: 'back', make: pole(2.14), at: [-2.35, 2.33, 0.08] },
      { wall: 'back', make: () => new Piece().add(slab(roundRect(0.62, 0.2, 0.095), 0.03, 0.01, 18), m.oak, [0, 1.48, 0.1]).put(vase(m.stone, 0.18, 0.06), [-0.18, 1.51, 0.1]).put(cup(m), [0, 1.51, 0.1]).put(cup(m), [0.13, 1.51, 0.1], 0.6), at: [3.42, 0, 0] },
      { wall: 'back', make: () => new Piece().add(tube([[0, 2.3, 0], [0, 2.42, 0.08], [0, 2.42, 1.6], [0, 2.02, 1.64]], 0.009, 0.1), m.brass).add(lathe([[0.17, 0], [0.225, 0.06], [0.225, 0.12], [0.16, 0.19], [0.05, 0.215], [0, 0.216]], 48), m.glow, [0, 1.83, 1.64]).lamp([0, 1.82, 1.64], '#ffd3a0', 12), at: [2.35, 0, 0] },
      { wall: 'right', make: wavy, at: [-0.1, 1.68, -0.01] },
      { wall: 'front', make: () => { const p = new Piece(); for (let i = 0; i < 5; i++) p.add(new THREE.SphereGeometry(0.035, 22, 16), [m.blush, m.oak, m.butter, m.stone, m.oakDeep][i], [(i - 2) * 0.17, (i % 2) * 0.09, 0.035]); return p; }, at: [-1.9, 1.62, 0] },
      { wall: 'front', make: () => framed(m.paper, 0.5, 0.66, m.oak, arcs('#e9d7bd', ['#fbf5ea', '#d09b7a', '#fbf5ea'])), at: [0.6, 1.7, -0.01] },
    ],
    cat: { at: [-2.34, 0.545, -1.93], ry: 1.05, on: 'bed' },
    glow: [[m.glow, 1.5]],
    backlit: [m.curtain as THREE.MeshStandardMaterial],
  };
}
