import * as THREE from 'three';
import { Piece, block, cyl, lathe, plain, projectUV, roundRect, slab, soft, tube } from '../scene/kit';
import { drawn, flutes, planks, plaster, tatami, weave, wood } from '../scene/textures';
import { bedding, books, bottles, canopy, cloth, framed, glassMat, kettle, kitchenRun, laptop, pot, row, saucepan, std, tex, vase, type Look } from './common';

/** Japanese: close to the floor. Cedar joinery with proud pegs, tatami, paper light, indigo cloth. */
function mats() {
  const ind = weave('#3f567a', '#26375a', 34), nat = weave('#ece2cd', '#cdbf9f', 32), moss = weave('#8b9070', '#676c4d', 32), t = tatami();
  const paper = std({ color: '#f7f0df', roughness: 0.95, emissive: '#fff0d0', emissiveIntensity: 0.0 });
  return {
    cedar: tex(wood('#d2a470', '#a87542', 51), 0.4, { roughness: 0.55 }), dark: tex(wood('#6e4a30', '#3c2517', 53), 0.5, { roughness: 0.5 }), pale: tex(wood('#e6cc9f', '#c9a670', 55), 0.4, { roughness: 0.55 }),
    boards: tex(flutes('#d9b680', '#8e6536', 8, 0.975), 1.5, { roughness: 0.6 }), slats: tex(flutes('#d2a470', '#5d3d22', 16, 0.68), 4, { roughness: 0.55 }),
    noren: std({ map: ind.map, roughness: 0.95, side: THREE.DoubleSide }), indigoGlaze: std({ color: '#3d5578', roughness: 0.25 }),
    indigo: cloth(ind, 1.6, '#8ea6cc', 0.3), natural: tex(nat, 1.4, { roughness: 0.96 }), moss: cloth(moss, 1.6, '#c6caa4', 0.3),
    tatami: std({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.9 }), paper, shade: std({ color: '#fbf3e0', emissive: '#ffcf8f', emissiveIntensity: 0, roughness: 0.9 }),
    iron: std({ color: '#2a2928', roughness: 0.6, metalness: 0.4 }), ink: std({ color: '#262422', roughness: 0.5 }), steel: std({ color: '#b5b5b0', metalness: 1, roughness: 0.32, envMapIntensity: 1.6 }),
    clay: std({ color: '#a3694a', roughness: 0.75 }), celadon: std({ color: '#a9bda6', roughness: 0.28 }), ash: std({ color: '#d8d0c0', roughness: 0.6 }), white: std({ color: '#f3eee2', roughness: 0.5 }), vermilion: std({ color: '#b5432c', roughness: 0.4 }),
    screen: std({ color: '#1d1f20', roughness: 0.12, envMapIntensity: 1.6 }), soil: std({ color: '#4b4a30', roughness: 1 }), bark: std({ color: '#5d4433', roughness: 0.95 }),
    maple: std({ color: '#b4502f', roughness: 0.6, side: THREE.DoubleSide }), maple2: std({ color: '#d1813f', roughness: 0.6, side: THREE.DoubleSide }), stone: std({ color: '#8b8a83', roughness: 0.9 }),
  };
}
type M = ReturnType<typeof mats>;

/** Square post with its joint pegs. */
const post = (p: Piece, m: THREE.Material, x: number, z: number, h: number, s = 0.045, y = 0) => p.add(block(s, h, s, 0.004, 0.9, 1), m, [x, y + h / 2, z]);
const yunomi = (m: THREE.Material) => new Piece().add(lathe([[0, 0], [0.026, 0], [0.033, 0.01], [0.036, 0.07], [0.032, 0.07], [0.03, 0.014], [0, 0.012]], 30), m);

function sofa(m: M) {
  const p = new Piece(), W = 2.14, D = 0.86;
  for (const s of [-1, 1]) for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) post(p, m.cedar, s * (W / 2 - 0.04), z, z < 0 ? 0.72 : 0.5, 0.055);
  p.add(block(W, 0.065, 0.045, 0.005, 0.9, 0), m.cedar, [0, 0.19, D / 2 - 0.05]).add(block(W, 0.065, 0.045, 0.005, 0.9, 0), m.cedar, [0, 0.19, -D / 2 + 0.05]).add(block(W, 0.05, 0.045, 0.005, 0.9, 0), m.cedar, [0, 0.7, -D / 2 + 0.05]);
  for (const s of [-1, 1]) p.add(block(0.085, 0.032, D + 0.05, 0.008, 0.9, 2), m.cedar, [s * (W / 2 - 0.04), 0.512, 0.0]).add(block(0.045, 0.06, D - 0.1, 0.005, 0.9, 2), m.cedar, [s * (W / 2 - 0.04), 0.19, 0]);
  for (let i = 0; i < 21; i++) p.add(block(0.022, 0.46, 0.018, 0.003, 0.9, 1), m.cedar, [(i - 10) * 0.095, 0.45, -D / 2 + 0.05]);
  for (let i = 0; i < 9; i++) p.add(block(W - 0.12, 0.018, 0.055, 0.003, 0.9, 0), m.cedar, [0, 0.226, -0.32 + i * 0.08]);
  for (const s of [-1, 1]) p.add(soft(0.98, 0.13, 0.72, { r: 0.035, seg: 12, puff: [0, 0.012, 0], scale: 0.32 }), m.natural, [s * 0.493, 0.3, 0.03]).add(soft(0.97, 0.36, 0.13, { r: 0.045, seg: 12, puff: [0, 0, 0.02], scale: 0.32 }), m.natural, [s * 0.493, 0.53, -0.26], [-0.16, 0, 0]);
  return p.add(soft(0.42, 0.42, 0.11, { r: 0.04, seg: 12, puff: [0, 0, 0.035], scale: 0.24 }), m.indigo, [-0.68, 0.53, -0.1], [-0.34, 0.2, 0]).add(soft(0.38, 0.38, 0.11, { r: 0.04, seg: 12, puff: [0, 0, 0.035], scale: 0.24 }), m.moss, [0.7, 0.51, -0.1], [-0.34, -0.2, 0]);
}

/** A legless chair, for sitting on the mats. */
function zaisu(m: M) {
  const p = new Piece(), s = roundRect(0.5, 0.52, 0.12);
  p.add(projectUV(slab(s, 0.02, 0.006, 18), 0.9, 2), m.dark, [0, 0.03, 0.02]);
  for (const x of [-0.17, 0.17]) p.add(block(0.03, 0.03, 0.48, 0.005, 0.9, 2), m.dark, [x, 0.017, 0.02]);
  const b = roundRect(0.48, 0.5, 0.17); b.holes.push(roundRect(0.13, 0.05, 0.024) as unknown as THREE.Path);
  p.add(projectUV(slab(b, 0.018, 0.006, 20), 0.9, 1), m.dark, [0, 0.29, -0.245], [Math.PI / 2 - 0.2, 0, 0]);
  p.add(soft(0.5, 0.075, 0.5, { r: 0.034, seg: 14, puff: [0, 0.018, 0], scale: 0.24 }), m.indigo, [0, 0.09, 0.03]);
  return p.add(soft(0.03, 0.02, 0.03, { r: 0.009 }), m.natural, [0, 0.146, 0.03]);
}

function table(m: M) {
  const p = new Piece(), W = 1.02, D = 0.62;
  p.add(block(W, 0.04, D, 0.012, 0.9, 0), m.dark, [0, 0.33, 0]).add(block(W - 0.16, 0.05, D - 0.16, 0.004, 0.9, 0), m.dark, [0, 0.29, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) p.add(soft(0.07, 0.32, 0.07, { r: 0.022, seg: 8, scale: 0.9, grain: 1 }), m.dark, [x * (W / 2 - 0.09), 0.16, z * (D / 2 - 0.09)]);
  // Tea for two, on a tray.
  p.add(block(0.4, 0.012, 0.27, 0.003, 0.9, 0), m.pale, [0.12, 0.358, 0.04]);
  for (const z of [-0.131, 0.131]) p.add(block(0.4, 0.026, 0.008, 0.002), m.pale, [0.12, 0.369, 0.04 + z]);
  p.put(kettle(m.iron, m.iron), [0.05, 0.364, 0.02], 0.7).put(yunomi(m.celadon), [0.2, 0.364, 0.08]).put(yunomi(m.clay), [0.25, 0.364, -0.02]);
  return p.put(vase(m.ash, 0.13, 0.05, 0.5), [-0.3, 0.35, -0.1]).add(tube([[-0.3, 0.44, -0.1], [-0.27, 0.62, -0.08], [-0.18, 0.74, -0.03]], 0.0035, 0.06), m.bark).put(blossoms(m, 6), [-0.22, 0.68, -0.05]);
}
const blossoms = (m: M, n: number) => { const p = new Piece(); for (let i = 0; i < n; i++) p.add(new THREE.SphereGeometry(0.0105, 12, 8), i % 3 ? m.white : m.vermilion, [Math.sin(i * 2.3) * 0.045, (i / n - 0.5) * 0.13, Math.cos(i * 1.9) * 0.03]); return p; };

function media(m: M) {
  const p = new Piece(), W = 1.84, H = 0.38, D = 0.4;
  p.add(block(W, H, D, 0.005, 0.9, 0), m.cedar, [0, 0.05 + H / 2, 0]).add(block(W - 0.1, 0.05, D - 0.08, 0.003, 0.9, 0), m.dark, [0, 0.025, 0]);
  const dw = W / 4;
  for (let i = 0; i < 4; i++) {
    const x = -W / 2 + dw * (i + 0.5);
    if (i < 2) p.add(plain(dw - 0.03, H - 0.05, 0.012, 0.5, 0), m.slats, [x, 0.05 + H / 2, D / 2 + 0.004]);
    else for (const j of [0, 1]) { const y = 0.05 + H * (0.27 + 0.46 * j); p.add(block(dw - 0.022, H / 2 - 0.026, 0.016, 0.003, 0.9, 0), m.pale, [x, y, D / 2 + 0.002]).add(tube([[x - 0.045, y + 0.012, D / 2 + 0.01], [x - 0.045, y - 0.012, D / 2 + 0.026], [x + 0.045, y - 0.012, D / 2 + 0.026], [x + 0.045, y + 0.012, D / 2 + 0.01]], 0.0045, 0.012), m.iron); }
  }
  p.add(block(0.92, 0.53, 0.03, 0.006), m.dark, [-0.3, 0.73, -0.06]).add(plain(0.86, 0.48, 0.003), m.screen, [-0.3, 0.735, -0.0435]).add(block(0.4, 0.035, 0.16, 0.004, 0.9, 0), m.dark, [-0.3, 0.446, -0.06]);
  // A square paper lantern and a branch in a jar.
  p.put(andon(m, 0.17, 0.3), [0.42, 0.43, 0]).put(vase(m.clay, 0.2, 0.08, 0.4), [0.76, 0.43, 0]).add(tube([[0.76, 0.58, 0], [0.74, 0.86, 0.02], [0.62, 1.08, 0.06]], 0.0055, 0.1), m.bark).add(tube([[0.745, 0.8, 0.01], [0.84, 0.95, 0.04]], 0.004), m.bark).put(blossoms(m, 11), [0.67, 1.0, 0.045]).put(blossoms(m, 7), [0.82, 0.93, 0.035]);
  return p.lamp([0.42, 0.88, 0.05], '#ffc27c', 2.4);
}

/** Paper lantern in a fine wooden frame. */
function andon(m: M, w: number, h: number) {
  const p = new Piece().add(plain(w - 0.012, h - 0.05, w - 0.012), m.shade, [0, h / 2 + 0.01, 0]), t = Math.max(0.008, w * 0.05);
  for (const x of [-1, 1]) for (const z of [-1, 1]) post(p, m.dark, x * w / 2, z * w / 2, h, t);
  for (const y of [0.035, h * 0.36, h * 0.68, h - 0.015]) for (const s of [-1, 1]) p.add(block(w, t * 0.7, t * 0.7, 0.002, 0.9, 0), m.dark, [0, y, s * w / 2]).add(block(t * 0.7, t * 0.7, w, 0.002, 0.9, 2), m.dark, [s * w / 2, y, 0]);
  for (const s of [-1, 1]) p.add(block(t * 0.6, h - 0.06, t * 0.6, 0.002), m.dark, [0, h / 2, s * w / 2]).add(block(t * 0.6, h - 0.06, t * 0.6, 0.002), m.dark, [s * w / 2, h / 2, 0]);
  return p;
}

function rug(m: M) {
  const W = 2.5, D = 1.72, map = drawn(1200, 826, (x) => {
    x.fillStyle = '#d8c89e'; x.fillRect(0, 0, 1200, 826);
    for (let j = 0; j < 826; j += 6) { x.fillStyle = `rgba(110,92,48,${0.12 + 0.08 * Math.sin(j)})`; x.fillRect(0, j, 1200, 2); }
    for (let i = 0; i < 1200; i += 8) { x.fillStyle = 'rgba(255,248,220,.12)'; x.fillRect(i, 0, 3, 826); }
    x.fillStyle = '#2f4468'; x.fillRect(0, 0, 1200, 44); x.fillRect(0, 782, 1200, 44); x.fillRect(0, 0, 44, 826); x.fillRect(1156, 0, 44, 826);
    x.strokeStyle = '#2f4468'; x.lineWidth = 3; x.strokeRect(66, 66, 1068, 694);
  });
  void m;
  const g = soft(W, 0.014, D, { r: 0.005, seg: 6 }), q = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / W + 0.5, 0.5 - q.getZ(i) / D);
  return new Piece().add(g, std({ map, bumpMap: map, bumpScale: 0.8, roughness: 0.95 }), [0, 0.008, 0]);
}

function lampFloor(m: M) {
  const p = new Piece(), x = 0.4, z = 0.34;
  // A round paper shade hung from a bent cedar arm.
  p.add(block(0.3, 0.045, 0.3, 0.008, 0.9, 0), m.dark, [0, 0.0225, 0]); post(p, m.cedar, 0, 0, 1.72, 0.032);
  const L = Math.hypot(x, z), a = -Math.atan2(z, x);
  p.put(new Piece().add(block(L + 0.14, 0.028, 0.028, 0.004, 0.9, 0), m.cedar, [L / 2 - 0.02, 1.7, 0]).add(tube([[0.01, 1.42, 0], [0.24, 1.69, 0]], 0.009), m.cedar), [0, 0, 0], a);
  p.add(cyl(0.0025, 0.0025, 0.14, 6), m.ink, [x, 1.62, z]);
  const R = 0.23, g = new THREE.SphereGeometry(R, 48, 60), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const y = q.getY(i) / R, k = 1 + 0.014 * Math.cos(y * 52); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); }
  g.computeVertexNormals();
  p.add(g, m.shade, [x, 1.34, z], [0, 0, 0], [1, 0.9, 1]).add(new THREE.TorusGeometry(0.06, 0.006, 8, 28), m.ink, [x, 1.548, z], [Math.PI / 2, 0, 0]);
  return p.lamp([x, 1.1, z], '#ffca8c', 12);
}

function maple(m: M) {
  // Five-pointed leaf.
  const s = new THREE.Shape(), n = 5; s.moveTo(0, 0);
  for (let i = 0; i < n; i++) { const a = -1.15 + (i / (n - 1)) * 2.3, r = i === 2 ? 0.05 : 0.041, b = a + 0.28; s.lineTo(Math.sin(a) * r, Math.cos(a) * r); if (i < n - 1) s.lineTo(Math.sin(b) * 0.017, Math.cos(b) * 0.017); }
  s.closePath();
  const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2);
  const p = pot(m.celadon, m.soil, 0.21, 0.26, false);
  for (const [x, z, r] of [[0.08, 0.07, 0.035], [-0.09, 0.03, 0.026], [0.02, -0.1, 0.03]]) p.add(new THREE.SphereGeometry(r, 14, 10), m.stone, [x, 0.245, z], [0, 0, 0], [1.2, 0.6, 1]);
  return p.put(canopy({ bark: m.bark, leaf: m.maple, leaf2: m.maple2, geo: g, seed: 11, h: 1.25, spread: 0.36, n: 34, y: 0.23, tiers: 13 }));
}

function bed(m: M) {
  const p = new Piece(), W = 1.72, L = 2.1;
  // A tatami platform with a futon on it.
  p.add(block(W, 0.2, L, 0.006, 0.9, 2), m.cedar, [0, 0.13, 0]).add(block(W - 0.16, 0.05, L - 0.16, 0.003), m.dark, [0, 0.025, 0]);
  const t = new THREE.PlaneGeometry(W - 0.08, L - 0.08); t.rotateX(-Math.PI / 2);
  p.add(t, m.tatami, [0, 0.2315, 0]);
  p.add(block(W, 0.42, 0.035, 0.005, 0.9, 0), m.cedar, [0, 0.42, -L / 2 + 0.018]).add(plain(W - 0.12, 0.3, 0.012, 0.5, 0), m.slats, [0, 0.42, -L / 2 + 0.04]);
  return p.put(bedding({ y: 0.225, w: W - 0.24, l: L - 0.2, h: 0.13, fat: 0.13, mattress: m.natural, duvet: m.indigo, fold: m.natural, pillow: m.natural }), [0, 0, 0.05]);
}

const bedside = (m: M) => {
  const p = new Piece().add(block(0.4, 0.028, 0.36, 0.005, 0.9, 0), m.cedar, [0, 0.34, 0]).add(block(0.32, 0.016, 0.28, 0.003, 0.9, 0), m.cedar, [0, 0.12, 0]);
  for (const x of [-0.165, 0.165]) for (const z of [-0.145, 0.145]) post(p, m.cedar, x, z, 0.33, 0.03);
  return p.put(andon(m, 0.15, 0.25), [-0.07, 0.354, -0.02], 0.3).put(books([m.indigo, m.white], m.paper, 3, 2), [0.0, 0.13, 0.02], 0.2).put(yunomi(m.celadon), [0.12, 0.354, 0.08]).lamp([-0.07, 0.72, 0.05], '#ffc27c', 1.5);
};

function wardrobe(m: M) {
  const p = new Piece(), W = 1.18, H = 1.96, D = 0.56;
  p.add(block(W, H, D, 0.005, 1.1, 1), m.cedar, [0, H / 2, 0]);
  // Two sliding paper screens, one in front of the other.
  for (const s of [-1, 1]) {
    const w = W / 2 + 0.01, x = s * (W / 4 - 0.02), z = D / 2 + (s > 0 ? 0.026 : 0.006), h = H - 0.14;
    p.add(plain(w - 0.02, h - 0.02, 0.008), m.paper, [x, H / 2, z]);
    for (const k of [-1, 1]) p.add(block(0.034, h, 0.018, 0.003, 0.9, 1), m.dark, [x + k * (w / 2 - 0.017), H / 2, z + 0.004]).add(block(w, 0.034, 0.018, 0.003, 0.9, 0), m.dark, [x, H / 2 + k * (h / 2 - 0.017), z + 0.004]);
    p.add(block(w, 0.34, 0.012, 0.003, 0.9, 0), m.pale, [x, 0.24, z + 0.002]);
    for (let i = 1; i < 3; i++) p.add(block(0.009, h - 0.36, 0.01, 0.002), m.dark, [x - w / 2 + (w * i) / 3, H / 2 + 0.17, z + 0.006]);
    for (let j = 1; j < 7; j++) p.add(block(w - 0.03, 0.009, 0.01, 0.002), m.dark, [x, 0.42 + ((h - 0.36) * j) / 7, z + 0.006]);
    p.add(cyl(0.024, 0.024, 0.008, 24), m.iron, [x - s * (w / 2 - 0.06), 0.78, z + 0.01], [Math.PI / 2, 0, 0]);
  }
  p.add(block(W + 0.06, 0.035, D + 0.05, 0.005, 0.9, 0), m.cedar, [0, H + 0.016, 0]);
  // Lidded baskets on top.
  for (const x of [-0.28, 0.2]) p.add(soft(0.38, 0.18, 0.36, { r: 0.02, seg: 6, scale: 0.16, grain: 0 }), m.boards, [x, H + 0.125, 0]).add(block(0.4, 0.03, 0.38, 0.008), m.pale, [x, H + 0.225, 0]);
  return p;
}

function kitchen(m: M) {
  const p = kitchenRun({ front: m.pale, front2: m.slats, body: m.cedar, top: m.pale, splash: m.celadon, kick: m.dark, metal: m.iron, dark: m.ink, topH: 0.045, r: 0.004, handle: (w) => new Piece().add(block(w * 0.34, 0.022, 0.024, 0.006, 0.9, 0), m.dark, [0, 0, 0.012]) });
  const x = -1.6;
  // Fridge behind a cedar surround, with a split curtain above the worktop end.
  p.add(block(0.64, 1.86, 0.57, 0.005, 0.9, 1), m.cedar, [x, 0.93, -0.01]);
  for (const [y, h] of [[1.32, 1.0], [0.42, 0.74]]) p.add(block(0.6, h, 0.018, 0.004, 0.9, 1), m.pale, [x, y, 0.283]).add(block(0.028, 0.3, 0.026, 0.007, 0.9, 1), m.dark, [x + 0.25, y > 1 ? 1.02 : 0.6, 0.305]);
  p.put(kettle(m.iron, m.iron), [0.42, 0.915, -0.09], 0.5).add(lathe([[0, 0], [0.07, 0], [0.105, 0.04], [0.11, 0.09], [0.115, 0.095], [0.09, 0.115], [0.03, 0.13], [0, 0.13]], 40), m.clay, [0.63, 0.915, 0.09]).add(cyl(0.022, 0.016, 0.025, 20), m.clay, [0.63, 1.055, 0.09]);
  for (let i = 0; i < 4; i++) p.add(lathe([[0, 0], [0.03, 0], [0.034, 0.008], [0.068, 0.045], [0.072, 0.054], [0.064, 0.05], [0, 0.016]], 36), [m.celadon, m.ash, m.indigoGlaze, m.white][i], [-0.16, 0.905 + i * 0.02, 0.04]);
  p.add(slab(roundRect(0.24, 0.34, 0.02), 0.022, 0.004, 8), m.cedar, [0.02, 0.915, -0.25], [Math.PI / 2 - 0.12, 0, 0]);
  return p.put(bottles([m.ink, m.clay, m.ash], 9), [0.96, 0.905, -0.14]).put(saucepan(m.steel, m.dark), [1.1, 0.905, 0.08]);
}

function dining(m: M) {
  const p = new Piece(), W = 0.96;
  p.add(block(W, 0.042, 0.8, 0.008, 0.9, 0), m.cedar, [0, 0.7, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) post(p, m.cedar, x * (W / 2 - 0.08), z * 0.31, 0.68, 0.055);
  p.add(block(W - 0.2, 0.07, 0.024, 0.004, 0.9, 0), m.cedar, [0, 0.635, 0.31]).add(block(W - 0.2, 0.07, 0.024, 0.004, 0.9, 0), m.cedar, [0, 0.635, -0.31]);
  // Stools with a curved, woven seat, and one bench.
  const s = new Piece().add(soft(0.4, 0.045, 0.32, { r: 0.016, seg: 12, sag: 0.02, scale: 0.12 }), m.natural, [0, 0.42, 0]);
  for (const x of [-1, 1]) { for (const z of [-1, 1]) post(s, m.dark, x * 0.185, z * 0.14, 0.45, 0.032); s.add(block(0.028, 0.028, 0.28, 0.004), m.dark, [x * 0.185, 0.18, 0]); }
  s.add(block(0.37, 0.028, 0.028, 0.004), m.dark, [0, 0.18, 0]);
  p.put(s, [-0.24, 0, 0.6], 0.1).put(s, [0.72, 0, 0.05], Math.PI / 2 + 0.1);
  const b = new Piece().add(block(0.94, 0.04, 0.29, 0.008, 0.9, 0), m.cedar, [0, 0.42, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) post(b, m.cedar, x * 0.4, z * 0.1, 0.4, 0.04);
  p.put(b, [0, 0, -0.56]);
  const t = m.indigo; p.add(soft(0.3, 0.006, 0.82, { r: 0.002, scale: 0.24 }), t, [0, 0.725, 0]);
  p.put(vase(m.ink, 0.15, 0.065, 0.3), [0, 0.728, -0.12]).add(tube([[0, 0.85, -0.12], [0.03, 1.02, -0.1], [0.11, 1.12, -0.06]], 0.0035, 0.05), m.bark).put(blossoms(m, 8), [0.07, 1.06, -0.08]);
  for (const [x, z] of [[-0.29, 0.18], [0.3, 0.1]]) p.add(lathe([[0, 0], [0.03, 0], [0.066, 0.042], [0.07, 0.05], [0.062, 0.046], [0, 0.014]], 34), m.celadon, [x, 0.722, z]).add(block(0.006, 0.005, 0.21, 0.002), m.dark, [x + 0.1, 0.727, z]).add(block(0.006, 0.005, 0.21, 0.002), m.dark, [x + 0.113, 0.727, z]);
  return p;
}

function desk(m: M) {
  const p = new Piece(), W = 1.22;
  p.add(block(W, 0.035, 0.56, 0.006, 0.9, 0), m.cedar, [0, 0.72, 0]);
  // Trestles, tied by one long rail that passes through and is pegged.
  for (const s of [-1, 1]) { const x = s * (W / 2 - 0.16); p.add(block(0.045, 0.7, 0.05, 0.004, 0.9, 1), m.cedar, [x, 0.35, -0.19], [-0.08, 0, 0]).add(block(0.045, 0.7, 0.05, 0.004, 0.9, 1), m.cedar, [x, 0.35, 0.19], [0.08, 0, 0]).add(block(0.05, 0.045, 0.52, 0.004, 0.9, 2), m.cedar, [x, 0.68, 0]).add(block(0.03, 0.05, 0.42, 0.004, 0.9, 2), m.cedar, [x, 0.24, 0]).add(block(0.018, 0.11, 0.024, 0.003), m.dark, [x + s * 0.045, 0.24, 0]); }
  p.add(block(W - 0.16, 0.055, 0.028, 0.004, 0.9, 0), m.cedar, [0, 0.24, 0]);
  p.put(laptop(m.ash, m.screen), [-0.05, 0.738, 0.02], -0.06).put(andon(m, 0.15, 0.27), [0.44, 0.738, -0.1], 0.2).put(books([m.indigo, m.white, m.moss], m.paper, 13, 4), [-0.44, 0.738, -0.05], 1.4).put(yunomi(m.clay), [0.24, 0.738, 0.06]);
  p.add(cyl(0.032, 0.032, 0.1, 24), m.pale, [0.25, 0.788, -0.17]); for (let i = 0; i < 3; i++) p.add(cyl(0.004, 0.004, 0.17, 8), [m.dark, m.ink, m.vermilion][i], [0.25 + (i - 1) * 0.013, 0.86, -0.17], [0.05, 0, (1 - i) * 0.1]);
  return p.lamp([0.42, 1.08, 0], '#ffc680', 1.4);
}

function chair(m: M) {
  const p = new Piece();
  // Steam-bent back rail on turned posts, with a woven seat.
  p.add(soft(0.46, 0.04, 0.42, { r: 0.018, seg: 12, sag: 0.018, scale: 0.12 }), m.natural, [0, 0.43, 0]);
  for (const s of [-1, 1]) p.add(tube([[s * 0.2, 0.0, 0.18], [s * 0.2, 0.44, 0.17]], 0.0155), m.cedar).add(tube([[s * 0.19, 0.0, -0.2], [s * 0.17, 0.44, -0.16], [s * 0.2, 0.7, -0.17]], 0.0155, 0.1), m.cedar);
  p.add(tube([[-0.27, 0.68, 0.1], [-0.27, 0.71, -0.24], [0.27, 0.71, -0.24], [0.27, 0.68, 0.1]], 0.0165, 0.22), m.cedar).add(soft(0.05, 0.27, 0.014, { r: 0.006 }), m.cedar, [0, 0.57, -0.215], [-0.13, 0, 0]);
  for (const z of [0.17, -0.17]) p.add(tube([[-0.19, 0.2, z], [0.19, 0.2, z]], 0.009), m.cedar);
  return p;
}

function shelf(m: M) {
  // Staggered shelves: each one half a step from the last.
  const p = new Piece(), W = 0.8, D = 0.3, H = 1.08;
  for (const s of [-1, 1]) p.add(block(0.026, H, D, 0.004, 0.9, 1), m.cedar, [s * (W / 2 - 0.013), H / 2, 0]);
  p.add(block(W + 0.06, 0.03, D + 0.04, 0.005, 0.9, 0), m.cedar, [0, H + 0.014, 0]).add(block(W, 0.026, D, 0.004, 0.9, 0), m.cedar, [0, 0.08, 0]);
  p.add(block(0.5, 0.022, D, 0.003, 0.9, 0), m.cedar, [-0.14, 0.74, 0]).add(block(0.5, 0.022, D, 0.003, 0.9, 0), m.cedar, [0.14, 0.5, 0]).add(block(0.022, 0.24, D, 0.003, 0.9, 1), m.cedar, [0.1, 0.62, 0]);
  for (const s of [-1, 1]) p.add(plain(0.36, 0.3, 0.014, 0.5, 0), m.slats, [s * 0.187, 0.245, D / 2 - 0.012]);
  p.add(block(W - 0.04, 0.02, D - 0.01, 0.003, 0.9, 0), m.cedar, [0, 0.4, 0]);
  p.put(vase(m.celadon, 0.19, 0.075, 0.4), [-0.2, 0.752, 0]).put(row([m.indigo, m.white, m.moss, m.ink], 5, 0.2, 0.19, 0.05), [0.14, 0.512, 0.09]).put(yunomi(m.clay), [-0.28, 0.412, 0.04]).put(yunomi(m.ash), [-0.19, 0.412, 0.05]).add(new THREE.SphereGeometry(0.05, 20, 14), m.stone, [0.24, 0.81 - 0.27 + 0.24, 0.02], [0, 0, 0], [1.2, 0.01, 1]);
  // A small pine in a tray.
  p.add(block(0.3, 0.05, 0.19, 0.008), m.clay, [0.12, H + 0.055, 0]).add(tube([[0.1, H + 0.08, 0], [0.05, H + 0.17, 0], [0.17, H + 0.25, 0.01], [0.13, H + 0.33, 0]], 0.011, 0.05), m.bark);
  for (const [x, y, z, r] of [[0.02, 0.21, 0.02, 0.07], [0.21, 0.28, 0, 0.08], [0.12, 0.37, -0.01, 0.075]]) p.add(new THREE.IcosahedronGeometry(r, 3), m.moss, [x, H + y, z], [0, 0, 0], [1.2, 0.45, 0.95]);
  return p;
}

/** Ink paintings, on hanging scrolls. */
const scroll = (m: M, kind: number) => {
  const art = drawn(360, 900, (x) => {
    x.fillStyle = '#f0e6cf'; x.fillRect(0, 0, 360, 900);
    x.lineCap = 'round';
    if (kind) { x.strokeStyle = 'rgba(30,28,26,.88)'; x.lineWidth = 34; x.beginPath(); x.arc(180, 430, 112, -1.2, 4.5); x.stroke(); x.lineWidth = 12; x.beginPath(); x.arc(180, 430, 128, 0.3, 3.4); x.stroke(); }
    else for (const [y, a, c] of [[520, 0.2, 70], [600, 0.4, 95], [700, 0.75, 120]]) { x.fillStyle = `rgba(38,46,62,${a})`; x.beginPath(); x.moveTo(0, 900); x.lineTo(0, y + 40); x.bezierCurveTo(80, y - c, 120, y - c * 1.3, 180, y - 20); x.bezierCurveTo(230, y - c * 0.7, 290, y - c, 360, y); x.lineTo(360, 900); x.fill(); }
    if (!kind) { x.fillStyle = '#b5432c'; x.beginPath(); x.arc(246, 250, 44, 0, 7); x.fill(); }
    x.fillStyle = '#b5432c'; x.fillRect(300, 830, 26, 26);
  });
  const p = new Piece().add(plain(0.46, 1.24, 0.006, 0.3), m.indigo, [0, 0, 0.012]).add(new THREE.PlaneGeometry(0.36, 0.9), std({ map: art, roughness: 0.95 }), [0, 0.02, 0.0165]);
  for (const y of [-0.63, 0.63]) p.add(cyl(0.014, 0.014, 0.52, 16), m.dark, [0, y, 0.02], [0, 0, Math.PI / 2]);
  return p;
};

export function japan(high: boolean): Look {
  const m = mats();
  const f = planks(['#d6ae7a', '#cba06a', '#ddb988', '#c4975f'], '#7d5a34', high ? 1024 : 512), fl = () => std({ map: f.map, bumpMap: f.bump, bumpScale: 0.8, roughness: 0.4 });
  const noren = (w: number, h: number) => () => {
    // Split door curtain: three panels with a gap between.
    const p = new Piece().add(cyl(0.012, 0.012, w + 0.14, 16), m.dark, [0, 0, 0], [0, 0, Math.PI / 2]), n = 3, pw = w / n;
    for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(pw - 0.012, h, 14, 6), q = g.attributes.position; for (let k = 0; k < q.count; k++) q.setZ(k, Math.sin(q.getX(k) * 34 + i * 2) * 0.008 * (0.6 - q.getY(k) / h)); g.computeVertexNormals(); p.add(projectUV(g, 0.24), m.noren, [(i - 1) * pw, -h / 2, 0]); }
    return p.add(new THREE.CircleGeometry(h * 0.24, 40), m.white, [0, -h * 0.5, 0.016]);
  };
  return {
    lift: 1,
    shell: {
      floor: { living: fl(), bedroom: m.tatami.clone(), kitchen: fl() }, floorScale: { living: [1.9, 1.05], bedroom: [1.8, 1.8], kitchen: [1.9, 1.05] }, window: 'shoji', paper: m.paper,
      paint: tex(plaster('#f1e9d8', 25), 1, { roughness: 0.97 }), dado: m.boards, outside: tex(plaster('#f4eee1', 14), 0.2, { roughness: 0.95 }), cut: std({ color: '#3a4f73', roughness: 0.8 }),
      rail: m.dark, skirt: m.dark, frame: m.dark, door: m.cedar, metal: m.iron, glass: glassMat(),
    },
    items: {
      sofa: () => sofa(m), armchair: () => zaisu(m), table: () => table(m), media: () => media(m), rug: () => rug(m), lamp: () => lampFloor(m), plant: () => maple(m), bed: () => bed(m), bedside: () => bedside(m),
      wardrobe: () => wardrobe(m), kitchen: () => kitchen(m), dining: () => dining(m), desk: () => desk(m), chair: () => chair(m), shelf: () => shelf(m),
    },
    decor: [
      { id: 'zabuton', make: () => new Piece().add(soft(0.54, 0.09, 0.54, { r: 0.04, seg: 14, puff: [0, 0.02, 0], scale: 0.24 }), m.moss, [0, 0.05, 0]).add(soft(0.54, 0.09, 0.54, { r: 0.04, seg: 14, puff: [0, 0.02, 0], scale: 0.24 }), m.indigo, [0.01, 0.15, 0.01], [0, 0.12, 0]), at: [0.52, 0, 2.8], ry: 0.3 },
      { id: 'mat', make: () => { const p = new Piece(); for (let i = 0; i < 7; i++) p.add(block(0.8, 0.028, 0.055, 0.004, 0.9, 0), m.dark, [0, 0.024, (i - 3) * 0.066]); return p.add(slab(roundRect(0.085, 0.23, 0.035), 0.02, 0.004, 10), m.pale, [-0.06, 0.04, 0]).add(slab(roundRect(0.085, 0.23, 0.035), 0.02, 0.004, 10), m.pale, [0.06, 0.04, 0.012]).add(tube([[-0.09, 0.062, 0.03], [-0.06, 0.082, -0.05], [-0.03, 0.062, 0.03]], 0.006, 0.02), m.vermilion).add(tube([[0.03, 0.062, 0.042], [0.06, 0.082, -0.038], [0.09, 0.062, 0.042]], 0.006, 0.02), m.vermilion); }, at: [2.88, 0, 2.95] },
      { id: 'studyrug', make: () => new Piece().add(block(1.8, 0.04, 0.9, 0.004), m.pale, [0, 0.02, 0]).add((() => { const g = new THREE.PlaneGeometry(1.79, 0.89); g.rotateX(-Math.PI / 2); return g; })(), m.tatami, [0, 0.041, 0]).add(soft(0.5, 0.08, 0.5, { r: 0.036, seg: 14, puff: [0, 0.018, 0], scale: 0.24 }), m.moss, [0.1, 0.085, 0.02], [0, 0.1, 0]), at: [2.1, 0, 1.72] },
      { id: 'bench', make: () => { const p = new Piece().add(block(1.34, 0.04, 0.36, 0.007, 0.9, 0), m.cedar, [0, 0.36, 0]).add(block(1.2, 0.016, 0.28, 0.003, 0.9, 0), m.cedar, [0, 0.13, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) post(p, m.cedar, x * 0.6, z * 0.13, 0.35, 0.04); return p.put(vase(m.clay, 0.24, 0.1, 0.45), [0.42, 0.38, 0]).put(books([m.indigo, m.white], m.paper, 27, 2), [-0.4, 0.138, 0]); }, at: [3.55, 0, 1.4], ry: -Math.PI / 2 },
    ],
    hung: [
      { wall: 'mid', make: () => scroll(m, 1), at: [-0.2, 1.74, -0.01] }, { wall: 'left', make: () => scroll(m, 0), at: [2.2, 1.74, -0.01] },
      { wall: 'midRight', make: noren(0.92, 0.5), at: [-1.12, 2.04, 0.03] },
      { wall: 'back', make: () => new Piece().add(block(0.64, 0.028, 0.2, 0.004, 0.9, 0), m.cedar, [0, 1.5, 0.1]).add(block(0.03, 0.12, 0.16, 0.004), m.dark, [-0.24, 1.43, 0.08]).add(block(0.03, 0.12, 0.16, 0.004), m.dark, [0.24, 1.43, 0.08]).put(yunomi(m.celadon), [-0.2, 1.514, 0.1]).put(yunomi(m.ash), [-0.1, 1.514, 0.1]).put(yunomi(m.clay), [0, 1.514, 0.1]).put(vase(m.ink, 0.17, 0.06), [0.17, 1.514, 0.1]), at: [3.44, 0, 0] },
      { wall: 'back', make: () => { const p = new Piece().add(block(0.035, 0.05, 1.56, 0.004, 0.9, 2), m.cedar, [0, 2.38, 0.78]).add(tube([[0, 2.12, 0.01], [0, 2.37, 0.34]], 0.01), m.cedar).add(cyl(0.003, 0.003, 0.36, 6), m.ink, [0, 2.18, 1.48]); const g = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 48, 40, true), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = (1 - 0.5 * (y / 0.12) ** 4) * (1 + 0.012 * Math.cos(y * 210)); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } g.computeVertexNormals(); return p.add(g, m.shade, [0, 1.92, 1.48]).add(new THREE.TorusGeometry(0.1, 0.007, 8, 32), m.ink, [0, 2.04, 1.48], [Math.PI / 2, 0, 0]).add(new THREE.TorusGeometry(0.1, 0.007, 8, 32), m.ink, [0, 1.8, 1.48], [Math.PI / 2, 0, 0]).lamp([0, 1.75, 1.48], '#ffcf96', 12); }, at: [2.35, 0, 0] },
      { wall: 'right', make: () => framed(m.paper, 0.5, 0.5, m.dark, drawn(300, 300, (x) => { x.fillStyle = '#2f4468'; x.fillRect(0, 0, 300, 300); x.strokeStyle = '#e9dfc8'; x.lineWidth = 3; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) for (const r of [24, 16, 8]) { x.beginPath(); x.arc(i * 50 + (j % 2) * 25, j * 50 + 14, r, Math.PI, 0); x.stroke(); } })), at: [-0.1, 1.7, -0.01] },
      { wall: 'front', make: () => { const p = new Piece().add(block(0.84, 0.06, 0.02, 0.004, 0.9, 0), m.cedar, [0, 0, 0.01]); for (let i = 0; i < 5; i++) p.add(cyl(0.012, 0.014, 0.09, 14), m.dark, [(i - 2) * 0.17, 0, 0.055], [Math.PI / 2 - 0.2, 0, 0]); return p; }, at: [-1.9, 1.62, -0.01] },
      { wall: 'front', make: () => scroll(m, 1), at: [0.6, 1.74, -0.01] },
    ],
    cat: { at: [2.2, 0.142, 1.74], ry: 0.4 },
    glow: [[m.shade, 1.5]],
    backlit: [m.paper],
  };
}
