import * as THREE from 'three';
import { Piece, block, cyl, lathe, plain, projectUV, soft, tube } from '../scene/kit';
import { drawn, flutes, herringbone, leather, marble, plaster, weave, wood } from '../scene/textures';
import { bedding, books, bottles, cloth, eulerYX, framed, glassMat, kettle, kitchenRun, row, saucepan, std, tex, vase, type Look } from './common';

/** Dark: low, square and heavy. Black steel, smoked oak, veined marble, cognac leather, thin lines of light. */
function mats() {
  const cog = leather('#82451f', '#532a10'), blk = leather('#3c3a3a', '#222122'), ch = weave('#5f6062', '#3a3b3d', 30), rust = weave('#87472b', '#5a2a15', 30), li = weave('#8d8a86', '#65625f', 34);
  return {
    cognac: tex(cog, 0.7, { roughness: 0.55, envMapIntensity: 0.8 }), blackLeather: tex(blk, 0.7, { roughness: 0.58, envMapIntensity: 0.65 }),
    charcoal: cloth(ch, 1.8, '#9aa0a6', 0.35), rust: cloth(rust, 1.8, '#d08a62', 0.35), stoneLinen: tex(li, 1.3, { roughness: 0.96 }),
    oak: tex(wood('#5a3f2c', '#2a1b12', 41), 0.6, { roughness: 0.45 }), oakBlack: tex(wood('#3a2e27', '#191310', 43), 0.6, { roughness: 0.45 }),
    slat: tex(flutes('#5e432f', '#15100d', 18, 0.72), 4, { roughness: 0.5 }),
    steel: std({ color: '#26282a', metalness: 0.7, roughness: 0.42, envMapIntensity: 1.5 }), brass: std({ color: '#b98d56', metalness: 1, roughness: 0.3, envMapIntensity: 1.7 }),
    marble: std({ map: marble('#2b2d30', '#d8d2c6').map, roughness: 0.16, envMapIntensity: 1.3 }), white: std({ map: marble('#d9d5ce', '#6f6a66', 21).map, roughness: 0.2 }),
    slab: std({ color: '#46484b', roughness: 0.7 }), matte: std({ color: '#2d2f31', roughness: 0.75 }), black: std({ color: '#151517', roughness: 0.3, envMapIntensity: 1.3 }),
    smoke: std({ color: '#4d4238', roughness: 0.1, metalness: 0.35, envMapIntensity: 1.8 }), screen: std({ color: '#101214', roughness: 0.1, envMapIntensity: 1.7 }),
    paper: std({ color: '#cfc8bb', roughness: 0.95 }), leaf: std({ color: '#3d5a40', roughness: 0.4, side: THREE.DoubleSide }), leafEdge: std({ color: '#a4a764', roughness: 0.45, side: THREE.DoubleSide }), soil: std({ color: '#1b1714', roughness: 1 }),
    glow: std({ color: '#ffe9cc', emissive: '#ffb765', emissiveIntensity: 0, roughness: 0.5 }),
  };
}
type M = ReturnType<typeof mats>;

/** Square steel bar between two axis-aligned points. */
const bar = (p: Piece, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => p.add(block(w, h, d, 0.0025), m, [x, y, z]);

function sofa(m: M) {
  const p = new Piece(), W = 2.16;
  bar(p, m.steel, W, 0.035, 0.86, 0, 0.115, 0);
  for (const x of [-0.95, 0.95]) bar(p, m.steel, 0.035, 0.1, 0.8, x, 0.05, 0);
  for (const s of [-1, 1]) {
    p.add(soft(0.83, 0.25, 0.86, { r: 0.028, seg: 12, puff: [0, 0.012, 0.006], sag: 0.012, scale: 0.5 }), m.cognac, [s * 0.418 + 0.12, 0.262, 0.0]);
    p.add(soft(0.82, 0.32, 0.2, { r: 0.035, seg: 12, puff: [0, 0.01, 0.022], scale: 0.5 }), m.cognac, [s * 0.418 + 0.12, 0.54, -0.31], [-0.1, 0, 0]);
  }
  // One arm, one low marble side slab.
  p.add(soft(0.2, 0.42, 0.86, { r: 0.028, seg: 10, puff: [0.006, 0.006, 0], scale: 0.5 }), m.cognac, [-W / 2 + 0.12, 0.345, 0]);
  p.add(block(0.09, 0.42, 0.86, 0.004), m.marble, [W / 2 - 0.02, 0.34, 0]);
  p.add(soft(0.46, 0.46, 0.13, { r: 0.045, seg: 12, puff: [0, 0, 0.04], scale: 0.25 }), m.charcoal, [-0.6, 0.6, -0.12], [-0.3, 0.25, 0]).add(soft(0.55, 0.3, 0.12, { r: 0.045, seg: 12, puff: [0, 0, 0.035], scale: 0.25 }), m.rust, [0.5, 0.52, -0.08], [-0.36, -0.12, 0]);
  p.add(soft(0.5, 0.014, 0.92, { r: 0.006, seg: 6, scale: 0.25 }), m.charcoal, [0.72, 0.398, 0.01]).add(soft(0.5, 0.2, 0.014, { r: 0.006, seg: 6, scale: 0.25 }), m.charcoal, [0.72, 0.3, 0.447]);
  return p;
}

function sling(m: M) {
  const p = new Piece(), w = 0.33;
  for (const s of [-1, 1]) {
    bar(p, m.steel, 0.014, 0.6, 0.036, s * w, 0.3, 0.32); bar(p, m.steel, 0.014, 0.6, 0.036, s * w, 0.3, -0.3);
    bar(p, m.steel, 0.014, 0.014, 0.65, s * w, 0.6, 0.01); bar(p, m.steel, 0.014, 0.014, 0.65, s * w, 0.012, 0.01);
    p.add(block(0.05, 0.014, 0.42, 0.005), m.cognac, [s * w, 0.614, 0.04]);
  }
  bar(p, m.steel, 2 * w, 0.014, 0.03, 0, 0.3, 0.32); bar(p, m.steel, 2 * w, 0.014, 0.03, 0, 0.24, -0.3);
  p.add(soft(0.6, 0.085, 0.62, { r: 0.03, seg: 12, puff: [0, 0.012, 0], scale: 0.5 }), m.cognac, [0, 0.35, 0.03], [0.09, 0, 0]);
  p.add(soft(0.6, 0.58, 0.085, { r: 0.03, seg: 12, puff: [0, 0, 0.012], scale: 0.5 }), m.cognac, [0, 0.62, -0.31], [-0.28, 0, 0]);
  p.add(soft(0.46, 0.13, 0.09, { r: 0.04, seg: 10, puff: [0, 0, 0.01], scale: 0.5 }), m.blackLeather, [0, 0.82, -0.31], [-0.28, 0, 0]);
  return p;
}

function table(m: M) {
  const p = new Piece();
  p.add(block(0.78, 0.26, 0.56, 0.005), m.marble, [-0.14, 0.14, -0.05]).add(block(0.7, 0.02, 0.48, 0.002), m.black, [-0.14, 0.01, -0.05]);
  bar(p, m.steel, 0.52, 0.018, 0.5, 0.36, 0.385, 0.14);
  for (const x of [0.115, 0.605]) for (const z of [-0.1, 0.38]) bar(p, m.steel, 0.018, 0.376, 0.018, x, 0.188, z);
  p.put(books([m.black, m.paper, m.slab], m.paper, 6, 3), [-0.28, 0.27, -0.06], 0.1);
  p.add(block(0.2, 0.018, 0.12, 0.003), m.brass, [0.0, 0.279, -0.16]).add(lathe([[0, 0], [0.03, 0], [0.032, 0.055], [0.027, 0.055], [0.026, 0.008], [0, 0.008]], 32), m.smoke, [0.0, 0.288, -0.16]);
  p.put(vase(m.black, 0.2, 0.065, 0.24), [0.42, 0.394, 0.04]).put(tumblers(m), [0.3, 0.394, 0.25]);
  return p;
}
const tumblers = (m: M) => { const p = new Piece(); for (const [x, z] of [[0, 0], [0.1, 0.03]]) p.add(lathe([[0, 0], [0.033, 0], [0.036, 0.08], [0.033, 0.08], [0.03, 0.012], [0, 0.012]], 28), m.smoke, [x, 0, z]); return p; };

function media(m: M) {
  const p = new Piece(), W = 1.9;
  p.add(block(W, 0.3, 0.4, 0.004, 0.9, 0), m.oakBlack, [0, 0.32, 0]).add(block(W + 0.03, 0.022, 0.42, 0.003), m.marble, [0, 0.482, 0]);
  p.add(plain(W * 0.62, 0.26, 0.012, 0.6, 0), m.slat, [-W * 0.18, 0.32, 0.203]).add(plain(W * 0.34, 0.26, 0.012), m.smoke, [W * 0.315, 0.32, 0.203]);
  for (const x of [-0.7, 0.7]) bar(p, m.steel, 0.03, 0.17, 0.34, x, 0.085, 0);
  p.add(block(W - 0.1, 0.008, 0.012, 0.002), m.glow, [0, 0.163, 0.17]);
  p.add(block(1.18, 0.66, 0.026, 0.004), m.black, [-0.24, 0.86, -0.08]).add(plain(1.16, 0.64, 0.002), m.screen, [-0.24, 0.86, -0.0655]);
  bar(p, m.steel, 0.3, 0.04, 0.14, -0.24, 0.51, -0.08);
  // A tall bar of light in a steel channel.
  bar(p, m.steel, 0.12, 0.018, 0.12, 0.68, 0.502, 0); bar(p, m.steel, 0.022, 0.46, 0.022, 0.68, 0.73, -0.018); p.add(block(0.018, 0.43, 0.014, 0.004), m.glow, [0.68, 0.74, 0.002]);
  p.put(row([m.black, m.paper, m.slab, m.rust], 14, 0.16, 0.18, 0.05), [-0.92, 0.493, 0.08]);
  return p.lamp([0.68, 0.8, 0.12], '#ffb974', 2.4);
}

function rug(m: M) {
  const W = 2.56, D = 1.76, map = drawn(1100, 756, (x) => {
    x.fillStyle = '#4c4a49'; x.fillRect(0, 0, 1100, 756);
    x.fillStyle = '#5d5a57'; x.fillRect(0, 0, 640, 756); x.fillStyle = '#403e3e'; x.fillRect(640, 430, 460, 326);
    x.strokeStyle = '#a8653b'; x.lineWidth = 7; x.beginPath(); x.moveTo(640, 0); x.lineTo(640, 756); x.moveTo(640, 430); x.lineTo(1100, 430); x.moveTo(0, 180); x.lineTo(640, 180); x.stroke();
    x.strokeStyle = '#c6b79e'; x.lineWidth = 3; x.strokeRect(300, 260, 520, 330);
    const im = x.getImageData(0, 0, 1100, 756); for (let i = 0; i < im.data.length; i += 4) { const n = 0.84 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.26; im.data[i] *= n; im.data[i + 1] *= n; im.data[i + 2] *= n; } x.putImageData(im, 0, 0);
  });
  const g = soft(W, 0.018, D, { r: 0.007, seg: 6 }), q = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / W + 0.5, 0.5 - q.getZ(i) / D);
  void m;
  return new Piece().add(g, std({ map, bumpMap: map, bumpScale: 1, roughness: 1 }), [0, 0.01, 0]);
}

function lampFloor(m: M) {
  const p = new Piece(), x = 0.86, z = 0.3, H = 1.86;
  p.add(block(0.3, 0.05, 0.3, 0.004), m.marble, [0, 0.025, 0]); bar(p, m.steel, 0.022, H, 0.022, 0, H / 2, 0);
  const L = Math.hypot(x, z) + 0.34, a = -Math.atan2(z, x);
  const arm = new Piece().add(block(L, 0.026, 0.026, 0.003), m.steel, [L / 2 - 0.2, H, 0]).add(block(0.62, 0.012, 0.018, 0.003), m.glow, [L - 0.55, H - 0.018, 0]).add(cyl(0.026, 0.026, 0.07, 24), m.brass, [-0.16, H, 0], [0, 0, Math.PI / 2]);
  return p.put(arm, [0, 0, 0], a).lamp([x * 0.8, H - 0.07, z * 0.8], '#ffc182', 17);
}

function snake(m: M) {
  const p = new Piece().add(block(0.36, 0.42, 0.36, 0.005), m.slab, [0, 0.21, 0]).add(plain(0.32, 0.01, 0.32), m.soil, [0, 0.418, 0]);
  const blade = (h: number, w: number) => { const g = new THREE.PlaneGeometry(1, 1, 4, 12), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i) + 0.5, s = q.getX(i) * 2, ww = w * (0.72 + 0.5 * t) * Math.pow(1 - t ** 5, 0.8) * 0.5; q.setXYZ(i, s * ww, t * h, Math.abs(s) * ww * 0.45 + 0.05 * h * t * t + Math.sin(t * 7 + h * 9) * 0.012); } g.computeVertexNormals(); return g; };
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, r = 0.026 * Math.sqrt(i) * 1.2, h = 1.12 - i * 0.034 + (i % 3) * 0.08, e = eulerYX(a, 0.05 + r * 0.8);
    p.add(blade(h, 0.105), m.leafEdge, [Math.sin(a) * r, 0.41, Math.cos(a) * r], e).add(blade(h * 0.985, 0.08), m.leaf, [Math.sin(a) * (r + 0.003), 0.412, Math.cos(a) * (r + 0.003)], e).add(blade(h * 0.985, 0.08), m.leaf, [Math.sin(a) * (r - 0.004), 0.412, Math.cos(a) * (r - 0.004)], e);
  }
  return p;
}

function bed(m: M) {
  const p = new Piece(), W = 1.62, L = 2.04;
  p.add(block(W + 0.12, 0.07, L + 0.06, 0.004, 0.9, 2), m.oakBlack, [0, 0.235, 0]).add(block(W - 0.3, 0.2, L - 0.4, 0.004), m.black, [0, 0.1, 0]);
  for (const s of [-1, 1]) p.add(block(0.008, 0.008, L - 0.44, 0.002), m.glow, [s * (W / 2 - 0.13), 0.19, 0]);
  // Four upholstered leather panels on a slatted back.
  p.add(plain(W + 0.44, 0.98, 0.03, 0.6, 0), m.slat, [0, 0.5, -L / 2 - 0.045]);
  for (let i = 0; i < 4; i++) p.add(soft((W + 0.06) / 4 - 0.006, 0.52, 0.07, { r: 0.018, seg: 10, puff: [0, 0, 0.016], scale: 0.5 }), m.cognac, [((i - 1.5) * (W + 0.06)) / 4, 0.7, -L / 2 + 0.005]);
  return p.put(bedding({ y: 0.27, w: W - 0.08, l: L - 0.12, mattress: m.stoneLinen, duvet: m.charcoal, fold: m.stoneLinen, pillow: m.stoneLinen, accent: m.rust }), [0, 0, 0.05]);
}

const bedside = (m: M) => {
  const p = new Piece().add(block(0.44, 0.34, 0.38, 0.004, 0.9, 0), m.oakBlack, [0, 0.27, 0]).add(block(0.46, 0.02, 0.4, 0.002), m.marble, [0, 0.45, 0]).add(plain(0.42, 0.006, 0.006), m.brass, [0, 0.28, 0.191]);
  bar(p, m.steel, 0.36, 0.1, 0.3, 0, 0.05, 0);
  p.add(cyl(0.045, 0.045, 0.02, 32), m.brass, [-0.08, 0.47, 0]).add(cyl(0.036, 0.036, 0.2, 32), m.glow, [-0.08, 0.58, 0]).add(cyl(0.045, 0.045, 0.02, 32), m.brass, [-0.08, 0.69, 0]);
  return p.put(books([m.black, m.rust], m.paper, 5, 2), [0.1, 0.46, 0.05], 1.4).lamp([-0.08, 0.76, 0.05], '#ffb068', 1.6);
};

function wardrobe(m: M) {
  const p = new Piece(), W = 1.18, H = 2.12, D = 0.56;
  p.add(block(W, H, D, 0.004, 1.1, 1), m.oakBlack, [0, H / 2, 0]);
  for (const s of [-1, 1]) {
    const x = s * W / 4;
    p.add(plain(W / 2 - 0.05, H - 0.08, 0.006), m.smoke, [x, H / 2, D / 2 + 0.01]);
    for (const k of [-1, 1]) { bar(p, m.brass, 0.012, H - 0.05, 0.02, x + k * (W / 4 - 0.012), H / 2, D / 2 + 0.01); bar(p, m.brass, W / 2 - 0.012, 0.012, 0.02, x, H / 2 + k * (H / 2 - 0.03), D / 2 + 0.01); }
    bar(p, m.brass, 0.014, 0.5, 0.026, s * 0.04, H * 0.5, D / 2 + 0.032);
  }
  return p.add(block(W - 0.12, 0.007, 0.007, 0.002), m.glow, [0, H - 0.055, D / 2 + 0.02]);
}

function kitchen(m: M) {
  const p = kitchenRun({ front: m.matte, front2: m.matte, body: m.black, top: m.marble, splash: m.marble, kick: m.black, metal: m.steel, dark: m.black, topH: 0.055, r: 0.002, handle: (w, h) => new Piece().add(block(w - 0.02, 0.01, 0.014, 0.002), m.brass, [0, h / 2 - 0.012, 0.004]) });
  // The worktop turns down to the floor at the open end.
  p.add(block(0.055, 0.915, 0.61, 0.004), m.marble, [1.282, 0.4575, 0]);
  const x = -1.6;
  p.add(block(0.64, 2.1, 0.58, 0.004, 0.9, 1), m.oakBlack, [x, 1.05, -0.005]).add(plain(0.62, 1.2, 0.012, 0.6, 0), m.slat, [x, 1.46, 0.288]).add(plain(0.62, 0.78, 0.012, 0.6, 0), m.slat, [x, 0.44, 0.288]);
  for (const y of [1.2, 0.62]) bar(p, m.brass, 0.014, 0.34, 0.03, x + 0.27, y, 0.302);
  p.put(kettle(m.black, m.brass), [0.42, 0.922, -0.09], 0.4).put(saucepan(m.steel, m.brass), [0.63, 0.922, 0.09]);
  p.add(block(0.16, 0.24, 0.11, 0.006), m.oak, [-0.02, 1.035, -0.16]); for (let i = 0; i < 4; i++) p.add(block(0.016, 0.09, 0.026, 0.004), m.black, [-0.075 + i * 0.036, 1.19, -0.16]);
  p.add(soft(0.24, 0.32, 0.26, { r: 0.012, seg: 6 }), m.steel, [1.06, 1.075, -0.08]).add(block(0.15, 0.03, 0.06, 0.004), m.black, [1.06, 1.09, 0.06]).put(tumblers(m), [1.02, 0.918, 0.08]);
  return p;
}

function dining(m: M) {
  const p = new Piece();
  p.add(block(1.16, 0.03, 0.72, 0.004), m.white, [0, 0.735, 0]); bar(p, m.steel, 1.1, 0.03, 0.66, 0, 0.705, 0);
  for (const s of [-1, 1]) { bar(p, m.steel, 0.04, 0.69, 0.04, s * 0.5, 0.345, -0.28); bar(p, m.steel, 0.04, 0.69, 0.04, s * 0.5, 0.345, 0.28); bar(p, m.steel, 0.04, 0.02, 0.6, s * 0.5, 0.01, 0); }
  const c = new Piece();
  for (const s of [-1, 1]) { bar(c, m.steel, 0.016, 0.44, 0.03, s * 0.2, 0.22, 0.18); bar(c, m.steel, 0.016, 0.8, 0.03, s * 0.2, 0.4, -0.2); bar(c, m.steel, 0.016, 0.016, 0.4, s * 0.2, 0.43, -0.01); }
  c.add(soft(0.42, 0.05, 0.4, { r: 0.016, seg: 8, puff: [0, 0.006, 0], scale: 0.5 }), m.blackLeather, [0, 0.462, 0]).add(soft(0.42, 0.2, 0.035, { r: 0.014, seg: 8, puff: [0, 0, 0.004], scale: 0.5 }), m.blackLeather, [0, 0.72, -0.178]);
  p.put(c, [-0.28, 0, -0.56], 0.08).put(c, [0.3, 0, -0.55], -0.05).put(c, [-0.2, 0, 0.57], Math.PI + 0.12);
  p.put(bottles([m.black, m.smoke], 7), [0.02, 0.75, -0.08]).put(tumblers(m), [-0.3, 0.75, 0.1]);
  return p.add(lathe([[0, 0], [0.05, 0], [0.13, 0.04], [0.135, 0.05], [0.12, 0.045], [0.05, 0.01], [0, 0.01]], 40), m.brass, [0.34, 0.75, 0.08]);
}

function desk(m: M) {
  const p = new Piece(), W = 1.24;
  p.add(block(W, 0.04, 0.58, 0.003, 0.9, 0), m.oakBlack, [0, 0.725, 0]);
  for (const s of [-1, 1]) { const x = s * (W / 2 - 0.08); bar(p, m.steel, 0.03, 0.7, 0.03, x, 0.35, -0.24); bar(p, m.steel, 0.03, 0.7, 0.03, x, 0.35, 0.24); bar(p, m.steel, 0.03, 0.03, 0.5, x, 0.015, 0); }
  p.add(block(0.76, 0.01, 0.34, 0.003), m.blackLeather, [-0.06, 0.75, 0.06]);
  p.add(block(0.72, 0.34, 0.022, 0.004), m.black, [-0.08, 1.02, -0.14]).add(plain(0.7, 0.32, 0.002), m.screen, [-0.08, 1.02, -0.128]);
  bar(p, m.steel, 0.05, 0.12, 0.03, -0.08, 0.81, -0.16); bar(p, m.steel, 0.24, 0.01, 0.17, -0.08, 0.75, -0.14);
  p.add(block(0.4, 0.016, 0.13, 0.004), m.steel, [-0.08, 0.763, 0.1]).add(soft(0.055, 0.024, 0.09, { r: 0.011 }), m.steel, [0.2, 0.766, 0.1]);
  bar(p, m.steel, 0.12, 0.016, 0.12, 0.5, 0.753, -0.16); bar(p, m.steel, 0.014, 0.46, 0.014, 0.5, 0.98, -0.16); bar(p, m.steel, 0.4, 0.016, 0.02, 0.33, 1.21, -0.16); p.add(block(0.34, 0.007, 0.013, 0.002), m.glow, [0.32, 1.199, -0.16]);
  p.put(books([m.rust, m.black, m.paper], m.paper, 19, 3), [-0.48, 0.745, -0.06], 1.5);
  return p.lamp([0.3, 1.14, -0.1], '#ffc68c', 1.5);
}

function chair(m: M) {
  const p = new Piece();
  p.add(soft(0.48, 0.08, 0.46, { r: 0.03, seg: 12, puff: [0, 0.012, 0], scale: 0.5 }), m.blackLeather, [0, 0.47, 0.01]);
  for (let i = 0; i < 4; i++) p.add(soft(0.45, 0.13, 0.055, { r: 0.026, seg: 10, puff: [0, 0, 0.008], scale: 0.5 }), m.blackLeather, [0, 0.6 + i * 0.133, -0.222 - i * 0.018], [-0.13, 0, 0]);
  for (const s of [-1, 1]) p.add(tube([[s * 0.24, 0.45, 0.1], [s * 0.285, 0.66, 0.12], [s * 0.285, 0.66, -0.2], [s * 0.22, 0.68, -0.24]], 0.0115, 0.05), m.steel);
  p.add(cyl(0.025, 0.03, 0.34, 24), m.steel, [0, 0.27, 0]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.6; p.add(tube([[0, 0.1, 0], [Math.sin(a) * 0.29, 0.035, Math.cos(a) * 0.29]], 0.016), m.steel).add(cyl(0.02, 0.02, 0.02, 14), m.black, [Math.sin(a) * 0.29, 0.012, Math.cos(a) * 0.29]); }
  return p;
}

function shelf(m: M) {
  const p = new Piece(), W = 0.8, H = 1.06, D = 0.32;
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) bar(p, m.steel, 0.018, H, 0.018, x, H / 2, z);
  for (const y of [0.09, 0.42, 0.75, H - 0.01]) p.add(block(W, 0.018, D, 0.002, 0.9, 0), y > 1 ? m.marble : m.oakBlack, [0, y, 0]);
  p.add(plain(0.36, 0.3, 0.012, 0.6, 0), m.slat, [0.2, 0.258, D / 2 - 0.006]).add(plain(0.36, 0.3, D - 0.03), m.oakBlack, [0.2, 0.258, -0.008]);
  p.put(row([m.black, m.paper, m.slab, m.rust, m.oak], 3, 0.34, 0.2, 0.06), [-0.38, 0.1, 0.1]).put(row([m.paper, m.black, m.rust], 9, 0.24, 0.19, 0.06), [0.1, 0.43, 0.1]).put(vase(m.black, 0.22, 0.085, 0.3), [-0.2, 0.43, 0]).put(books([m.black, m.paper, m.rust], m.paper, 2, 4), [-0.2, 0.76, 0]).add(projectUV(new THREE.IcosahedronGeometry(0.09, 0), 1), m.brass, [0.2, 0.845, 0]);
  p.add(new THREE.TorusKnotGeometry(0.07, 0.02, 90, 14, 2, 3), m.brass, [0.18, H + 0.115, 0]).put(books([m.rust, m.black], m.paper, 23, 2), [-0.18, H, 0], 0.2);
  return p;
}

const blocks = (v: number) => drawn(520, 700, (x) => {
  x.fillStyle = '#cbc2b2'; x.fillRect(0, 0, 520, 700); x.fillStyle = '#26272a';
  if (v) { x.fillRect(60, 60, 400, 250); x.fillStyle = '#a5562f'; x.fillRect(60, 330, 190, 310); x.fillStyle = '#6d6a66'; x.fillRect(270, 330, 190, 310); }
  else { x.beginPath(); x.arc(260, 270, 170, 0, 7); x.fill(); x.fillStyle = '#a5562f'; x.fillRect(60, 455, 400, 60); x.fillStyle = '#26272a'; x.fillRect(60, 540, 400, 14); x.fillRect(60, 580, 400, 6); }
});

export function dark(high: boolean): Look {
  const m = mats(), f = herringbone(['#55402f', '#4a3729', '#5d4735', '#413023', '#503b2c'], '#120d09', high ? 2048 : 1024);
  const fl = () => std({ map: f.map, bumpMap: f.bump, color: '#a99a8d', bumpScale: 0.9, roughness: 0.52, envMapIntensity: 0.6 }), st = marble('#54575a', '#8d8b86', 51);
  const blind = (w: number) => () => new Piece().add(block(w, 0.06, 0.05, 0.004), m.steel, [0, 0, 0]).add(plain(w - 0.04, 0.36, 0.006, 0.3), m.charcoal, [0, -0.2, 0.01]).add(cyl(0.012, 0.012, w - 0.04, 12), m.steel, [0, -0.385, 0.01], [0, 0, Math.PI / 2]);
  return {
    lift: 1.6, wash: 5,
    shell: {
      floor: { living: fl(), bedroom: fl(), kitchen: std({ map: st.map, roughness: 0.26, envMapIntensity: 1.1 }) }, floorScale: { living: [1.2, 1.2], bedroom: [1.2, 1.2], kitchen: [1.8, 1.8] }, window: 'steel',
      paint: tex(plaster('#75787b', 5), 0.6, { roughness: 0.92 }), dado: m.slat, outside: tex(plaster('#8b8d8f', 14), 0.2, { roughness: 0.95 }), cut: std({ color: '#b98d56', roughness: 0.5, metalness: 0.4 }),
      rail: m.oakBlack, skirt: m.black, frame: m.steel, door: m.oakBlack, metal: m.brass, glass: glassMat(),
    },
    items: {
      sofa: () => sofa(m), armchair: () => sling(m), table: () => table(m), media: () => media(m), rug: () => rug(m), lamp: () => lampFloor(m), plant: () => snake(m), bed: () => bed(m), bedside: () => bedside(m),
      wardrobe: () => wardrobe(m), kitchen: () => kitchen(m), dining: () => dining(m), desk: () => desk(m), chair: () => chair(m), shelf: () => shelf(m),
    },
    decor: [
      { id: 'cube', make: () => new Piece().add(soft(0.46, 0.38, 0.46, { r: 0.02, seg: 10, puff: [0, 0.012, 0], scale: 0.5 }), m.blackLeather, [0, 0.2, 0]).add(block(0.462, 0.012, 0.462, 0.002), m.brass, [0, 0.05, 0]), at: [0.6, 0, 2.86], ry: 0.2 },
      { id: 'mat', make: () => new Piece().add(block(0.8, 0.014, 0.46, 0.003), m.charcoal, [0, 0.007, 0]), at: [2.9, 0, 2.92] },
      { id: 'studyrug', make: () => new Piece().add(soft(1.8, 0.018, 1.3, { r: 0.006, scale: 0.4 }), m.stoneLinen, [0, 0.01, 0]).add(plain(1.8, 0.002, 0.025), m.rust, [0, 0.0205, 0.4]).add(plain(0.025, 0.002, 1.3), m.rust, [-0.6, 0.0205, 0]), at: [2.15, 0, 1.0] },
      { id: 'bench', make: () => { const p = new Piece().add(soft(1.34, 0.08, 0.4, { r: 0.018, seg: 8, puff: [0, 0.006, 0], scale: 0.5 }), m.cognac, [0, 0.4, 0]); for (const s of [-1, 1]) { bar(p, m.steel, 0.02, 0.02, 0.36, s * 0.58, 0.01, 0); for (const z of [-0.17, 0.17]) bar(p, m.steel, 0.02, 0.36, 0.02, s * 0.58, 0.18, z); } return p.put(books([m.black, m.paper, m.rust], m.paper, 41, 2), [0.4, 0.45, 0], 0.4); }, at: [3.54, 0, 1.4], ry: -Math.PI / 2 },
      { id: 'bedmat', make: () => new Piece().add(soft(0.62, 0.03, 1.2, { r: 0.012, scale: 0.3 }), m.charcoal, [0, 0.015, 0]), at: [-1.16, 0, -1.98] },
    ],
    hung: [
      { wall: 'mid', make: () => framed(m.paper, 0.6, 0.8, m.steel, blocks(0)), at: [-0.36, 1.74, -0.01] }, { wall: 'mid', make: () => framed(m.paper, 0.6, 0.8, m.steel, blocks(1)), at: [0.36, 1.74, -0.01] },
      { wall: 'left', make: () => framed(m.paper, 0.5, 0.66, m.brass, blocks(0)), at: [2.2, 1.78, -0.01] },
      { wall: 'left', make: blind(2.14), at: [-1.6, 2.2, 0.03] }, { wall: 'back', make: blind(1.44), at: [-2.35, 2.2, 0.03] },
      { wall: 'back', make: () => { const p = new Piece(); for (const y of [1.42, 1.78]) p.add(block(0.62, 0.02, 0.2, 0.002, 0.9, 0), m.oakBlack, [0, y, 0.1]); for (const s of [-1, 1]) bar(p, m.steel, 0.012, 0.52, 0.012, s * 0.29, 1.58, 0.19); return p.put(tumblers(m), [-0.2, 1.43, 0.09]).put(tumblers(m), [0.02, 1.43, 0.09]).put(bottles([m.black, m.brass, m.smoke, m.black], 4), [-0.18, 1.79, 0.1]); }, at: [3.45, 0, 0] },
      { wall: 'back', make: () => { const p = new Piece(); bar(p, m.steel, 0.024, 0.024, 1.36, 0, 2.38, 0.68); bar(p, m.steel, 0.06, 0.12, 0.02, 0, 2.36, 0.01); for (const s of [-1, 1]) p.add(cyl(0.003, 0.003, 0.46, 8), m.black, [s * 0.4, 2.15, 1.36]); bar(p, m.steel, 0.84, 0.016, 0.016, 0, 2.38, 1.36); bar(p, m.steel, 1.0, 0.035, 0.035, 0, 1.92, 1.36); return p.add(block(0.98, 0.012, 0.024, 0.003), m.glow, [0, 1.9, 1.36]).lamp([0, 1.84, 1.36], '#ffc58a', 13); }, at: [2.35, 0, 0] },
      { wall: 'right', make: () => new Piece().add(block(0.56, 1.0, 0.02, 0.003), m.brass, [0, 0, 0.01]).add(plain(0.53, 0.97, 0.004), std({ color: '#8d979a', metalness: 0.4, roughness: 0.08, envMapIntensity: 1.6 }), [0, 0, 0.021]), at: [-0.1, 1.76, -0.01] },
      { wall: 'front', make: () => { const p = new Piece().add(block(0.8, 0.05, 0.016, 0.003), m.steel, [0, 0, 0.008]); for (let i = 0; i < 5; i++) p.add(cyl(0.011, 0.011, 0.07, 16), m.brass, [(i - 2) * 0.16, 0, 0.045], [Math.PI / 2, 0, 0]); return p; }, at: [-1.9, 1.62, -0.01] },
      { wall: 'front', make: () => framed(m.paper, 0.6, 0.8, m.steel, blocks(1)), at: [0.6, 1.74, -0.01] },
    ],
    cat: { at: [-0.86, 0.405, -0.02], ry: 0.55, on: 'sofa' },
    glow: [[m.glow, 2.4]],
    backlit: [],
  };
}
