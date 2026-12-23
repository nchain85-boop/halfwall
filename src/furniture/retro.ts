import * as THREE from 'three';
import { Piece, block, cyl, lathe, plain, projectUV, roundRect, slab, soft, tube, type P3 } from '../scene/kit';
import { bedding, books, bottles, curtain, eulerYX, framed, glassMat, kettle, kitchenRun, leaf, legs, saucepan, std, tex, type Look } from './common';
import { cane, corduroy, drawn, herringbone, plaster, rng, terrazzo, tiles, weave, wood } from '../scene/textures';


function materials() {
  const cord = corduroy('#7d2b34', '#43131b');
  const cloth = weave('#d3aa5c', '#a67c36');
  const linen = weave('#fbeccb', '#e8cf94', 32);
  return {
    walnut: tex(wood('#93562f', '#4a2412', 11), 0.6, { roughness: 0.42 }),
    walnutDark: tex(wood('#6b3a1f', '#33180c', 15), 0.6, { roughness: 0.4 }),
    cord: new THREE.MeshPhysicalMaterial({ map: cord.map, bumpMap: cord.bump, bumpScale: 3, roughness: 0.92, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color('#bd6a68') }),
    blueCord: (() => { const c = corduroy('#5b7486', '#334653'); return new THREE.MeshPhysicalMaterial({ map: c.map, bumpMap: c.bump, bumpScale: 3, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.45, sheenColor: new THREE.Color('#a9bcc6') }); })(),
    mustard: tex(cloth, 2, { roughness: 0.95 }),
    curtain: tex(linen, 1.5, { roughness: 0.95, side: THREE.DoubleSide }),
    chrome: std({ color: '#dfe3e6', metalness: 1, roughness: 0.13, envMapIntensity: 2.1 }),
    steel: std({ color: '#b9bcbd', metalness: 1, roughness: 0.34, envMapIntensity: 1.7 }),
    yellow: std({ color: '#d9b467', roughness: 0.38, envMapIntensity: 1.1 }),
    cream: std({ color: '#efe2c4', roughness: 0.35 }),
    white: std({ color: '#f5f2ea', roughness: 0.28 }),
    red: std({ color: '#a93a2a', roughness: 0.24, envMapIntensity: 1.4 }),
    blue: std({ color: '#46647a', roughness: 0.3 }),
    green: std({ color: '#2f6b4a', roughness: 0.35 }),
    black: std({ color: '#16130f', roughness: 0.32 }),
    vinyl: std({ color: '#0c0b0b', roughness: 0.5, envMapIntensity: 0.35 }),
    rubber: std({ color: '#241f1b', roughness: 0.8 }),
    paper: std({ color: '#efe6d2', roughness: 0.95 }),
    screen: std({ color: '#1d2a27', roughness: 0.08, envMapIntensity: 2 }),
    terrazzo: std({ map: terrazzo('#e6dfd0', ['#8f3f32', '#3f6a58', '#c7a154', '#4b4a48', '#b9aa98', '#a55f3c', '#ffffff']).map, roughness: 0.2, envMapIntensity: 1.2 }),
    cane: std({ map: cane('#d9ac64'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }),
    leaf: std({ color: '#1f4a2c', roughness: 0.28, side: THREE.DoubleSide, envMapIntensity: 1.2 }),
    leafNew: std({ color: '#4d7a35', roughness: 0.34, side: THREE.DoubleSide }),
    stem: std({ color: '#5b3a26', roughness: 0.8 }),
    soil: std({ color: '#2a1a12', roughness: 1 }),
    fruit: std({ color: '#e8641b', roughness: 0.34 }),
    shade: std({ color: '#cf6231', emissive: '#ff5a14', emissiveIntensity: 0, roughness: 0.22, envMapIntensity: 1.2 }),
    bulb: std({ color: '#fff4dd', emissive: '#ffc67d', emissiveIntensity: 0, roughness: 0.5 }),
  };
}
type M = Record<string, THREE.Material>;

/* ---------- furniture. Fronts face +Z, feet at y = 0. ---------- */

function sofa(m: M) {
  const p = new Piece(), W = 2.15, D = 0.9;
  p.add(block(W, 0.075, D - 0.06, 0.012, 0.9, 0), m.walnut, [0, 0.185, 0]);
  p.add(block(W, 0.2, 0.03, 0.01, 0.9, 0), m.walnut, [0, 0.32, -D / 2 + 0.03]);
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - 0.26);
    p.add(tube([[x, 0.15, -0.34], [x, 0.012, -0.34], [x, 0.012, 0.34], [x, 0.15, 0.34]], 0.012, 0.05), m.chrome);
  }
  const sw = (W - 0.4) / 3;
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * sw, j = [0.004, -0.006, 0.003][i];
    p.add(soft(sw - 0.006, 0.2, 0.7, { r: 0.065, seg: 12, puff: [0.004, 0.022, 0.018], scale: 0.2, grain: 0 }), m.cord, [x, 0.325, 0.075 + j]);
    p.add(soft(sw - 0.004, 0.44, 0.2, { r: 0.075, seg: 12, puff: [0.004, 0.012, 0.032], scale: 0.2, grain: 0 }), m.cord, [x, 0.61, -0.275 + j], [-0.17, 0, j]);
  }
  for (const s of [-1, 1])
    p.add(soft(0.2, 0.36, 0.84, { r: 0.09, seg: 12, puff: [0.014, 0.012, 0.01], scale: 0.2, grain: 1 }), m.cord, [s * (W / 2 - 0.1), 0.405, 0.01]);
  p.add(soft(0.42, 0.42, 0.12, { r: 0.055, seg: 12, puff: [0, 0, 0.045], scale: 0.2 }), m.mustard, [-0.62, 0.62, -0.06], [-0.32, 0.2, 0.06]);
  p.add(soft(0.36, 0.36, 0.11, { r: 0.05, seg: 12, puff: [0, 0, 0.045], scale: 0.2, grain: 0 }), m.blueCord, [-0.36, 0.585, 0.03], [-0.42, -0.12, -0.1]);
  return p;
}

function armchair(m: M) {
  const p = new Piece(), x = 0.29;
  p.add(tube([[x, 0.8, -0.36], [x, 0.4, -0.25], [x, 0.42, 0.3], [x, 0.016, 0.33], [x, 0.016, -0.3],
    [-x, 0.016, -0.3], [-x, 0.016, 0.33], [-x, 0.42, 0.3], [-x, 0.4, -0.25], [-x, 0.8, -0.36]], 0.0135, 0.09, true, 14), m.chrome);
  for (const s of [-1, 1]) {
    p.add(tube([[s * x, 0.615, -0.31], [s * (x + 0.035), 0.625, -0.24], [s * (x + 0.035), 0.625, 0.2], [s * x, 0.42, 0.255]], 0.0115, 0.07), m.chrome);
    p.add(soft(0.05, 0.024, 0.36, { r: 0.011, seg: 6, scale: 0.9, grain: 2 }), m.walnutDark, [s * (x + 0.035), 0.646, -0.02]);
  }
  const ring = (w: number, h: number, b: number) => {
    const s = roundRect(w, h, 0.07);
    s.holes.push(roundRect(w - 2 * b, h - 2 * b, 0.045) as unknown as THREE.Path);
    return projectUV(slab(s, 0.026, 0.006, 10), 0.9);
  };
  p.add(ring(0.55, 0.36, 0.04), m.walnutDark, [0, 0.625, -0.312], [Math.PI / 2 - 0.267, 0, 0]);
  const back = new THREE.PlaneGeometry(0.48, 0.29);
  const uv = back.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 1.33);
  p.add(back, m.cane, [0, 0.622, -0.299], [-0.267, 0, 0]);
  p.add(ring(0.55, 0.54, 0.05), m.walnutDark, [0, 0.42, 0.02], [0.03, 0, 0]);
  p.add(soft(0.5, 0.1, 0.5, { r: 0.045, seg: 12, puff: [0, 0.018, 0], scale: 0.2 }), m.mustard, [0, 0.49, 0.03], [-0.03, 0, 0]);
  return p;
}

function coffeeTable(m: M) {
  const p = new Piece(), R = 0.43;
  p.add(lathe([[0, 0.352], [R, 0.352], [R + 0.022, 0.36], [R + 0.022, 0.402], [R + 0.012, 0.41], [R, 0.41], [R, 0.4]], 72), m.walnut);
  const top = new THREE.CircleGeometry(R + 0.001, 72);
  top.rotateX(-Math.PI / 2);
  const uv = top.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.7, uv.getY(i) * 1.7);
  p.add(top, m.terrazzo, [0, 0.4075, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    p.add(projectUV(lathe([[0, 0], [0.034, 0], [0.042, 0.012], [0.06, 0.18], [0.064, 0.27], [0.05, 0.354], [0, 0.354]], 28), 0.5, 1), m.walnut, [Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27]);
  }
  return p;
}

function mug(m: M) {
  const p = new Piece();
  p.add(lathe([[0, 0.003], [0.036, 0], [0.04, 0.004], [0.041, 0.082], [0.038, 0.082], [0.037, 0.012], [0, 0.012]], 32), m.white);
  p.add(new THREE.TorusGeometry(0.0405, 0.0024, 8, 40), m.blue, [0, 0.083, 0], [Math.PI / 2, 0, 0]);
  p.add(tube([[0.04, 0.066, 0], [0.066, 0.066, 0], [0.066, 0.024, 0], [0.04, 0.02, 0]], 0.0042, 0.018), m.blue);
  p.add(new THREE.CircleGeometry(0.0375, 24), m.walnutDark, [0, 0.07, 0], [-Math.PI / 2, 0, 0]);
  p.add(new THREE.CircleGeometry(0.017, 5), m.red, [-0.0418, 0.045, 0], [0, -Math.PI / 2, 0.31]);
  return p;
}

function sideboard(m: M) {
  const p = new Piece(), W = 1.86, D = 0.42, y0 = 0.17, H = 0.46, t = 0.024;
  p.add(block(W, t, D, 0.005, 0.9, 0), m.walnut, [0, y0 + H - t / 2, 0]);
  p.add(block(W, t, D, 0.005, 0.9, 0), m.walnut, [0, y0 + t / 2, 0]);
  for (const s of [-1, 1]) p.add(block(t, H - 2 * t, D, 0.004, 0.9, 1), m.walnut, [s * (W / 2 - t / 2), y0 + H / 2, 0]);
  p.add(plain(W - 0.03, H - 0.03, 0.01, 0.9, 0), m.walnutDark, [0, y0 + H / 2, -D / 2 + 0.01]);
  const split = W / 2 - 0.5;
  p.add(block(t, H - 2 * t, D - 0.02, 0.003, 0.9, 1), m.walnut, [split, y0 + H / 2, -0.006]);
  // Tambour doors: real slats, so the light rakes across them.
  const x0 = -W / 2 + t, x1 = split - t / 2, n = 58, sw = (x1 - x0) / n;
  p.add(plain(x1 - x0, H - 2 * t, 0.006, 0.9, 0), m.walnutDark, [(x0 + x1) / 2, y0 + H / 2, D / 2 - 0.036]);
  const slat = projectUV(new THREE.CylinderGeometry(sw * 0.5, sw * 0.5, H - 2 * t - 0.004, 8, 1, true, -Math.PI / 2, Math.PI), 0.9, 1);
  for (let i = 0; i < n; i++) p.add(slat, m.walnut, [x0 + sw * (i + 0.5), y0 + H / 2, D / 2 - 0.034]);
  for (const s of [-1, 1]) p.add(block(0.016, 0.13, 0.022, 0.006), m.walnutDark, [(x0 + x1) / 2 + s * 0.035, y0 + H / 2, D / 2 - 0.018]);
  const dw = W / 2 - t - split - t / 2, dx = split + t / 2 + dw / 2, dh = (H - 2 * t) / 3;
  for (let i = 0; i < 3; i++) {
    const y = y0 + t + dh * (i + 0.5);
    p.add(block(dw - 0.006, dh - 0.006, 0.02, 0.004, 0.9, 0), m.walnut, [dx, y, D / 2 - 0.018]);
    p.add(cyl(0.014, 0.011, 0.018, 20), m.chrome, [dx, y, D / 2 + 0.001], [Math.PI / 2, 0, 0]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    p.add(projectUV(new THREE.CylinderGeometry(0.02, 0.012, y0 + 0.01, 20), 0.5, 1), m.walnutDark, [sx * (W / 2 - 0.16), y0 / 2, sz * (D / 2 - 0.08)], [sz * 0.12, 0, -sx * -0.12]);
  return p;
}

function television(m: M) {
  const p = new Piece();
  p.add(soft(0.44, 0.33, 0.2, { r: 0.035, seg: 8 }), m.cream, [0, 0.185, 0.05]);
  p.add(soft(0.35, 0.25, 0.14, { r: 0.05, seg: 8 }), m.cream, [0, 0.172, -0.09]);
  for (let i = 0; i < 7; i++) p.add(block(0.2, 0.006, 0.004, 0.001), m.black, [0, 0.13 + i * 0.014, -0.1605]);
  p.add(soft(0.31, 0.262, 0.03, { r: 0.045, seg: 8 }), m.black, [-0.05, 0.19, 0.142]);
  p.add(soft(0.272, 0.226, 0.03, { r: 0.05, seg: 12, puff: [0, 0, 0.013] }), m.screen, [-0.05, 0.19, 0.15]);
  for (const [y, r] of [[0.275, 0.026], [0.21, 0.02]] as const) {
    p.add(cyl(r, r, 0.022, 28), m.chrome, [0.158, y, 0.158], [Math.PI / 2, 0, 0]);
    p.add(block(0.007, r * 1.8, 0.012, 0.002), m.black, [0.158, y, 0.17], [0, 0, 0.6]);
  }
  for (let i = 0; i < 6; i++) p.add(block(0.055, 0.004, 0.004, 0.001), m.black, [0.158, 0.15 - i * 0.011, 0.151]);
  for (const sx of [-1, 1]) for (const z of [-0.02, 0.11]) p.add(cyl(0.012, 0.012, 0.022, 14), m.rubber, [sx * 0.16, 0.011, z]);
  p.add(cyl(0.022, 0.028, 0.018, 20), m.black, [0, 0.358, 0]);
  for (const s of [-1, 1]) p.add(new THREE.CylinderGeometry(0.0016, 0.0026, 0.4, 8), m.chrome, [s * 0.105, 0.54, -0.02], [-0.1, 0, -s * 0.54]);
  return p;
}

function recordPlayer(m: M) {
  const p = new Piece();
  p.add(block(0.44, 0.09, 0.34, 0.008, 0.9, 0), m.walnutDark, [0, 0.06, 0]);
  p.add(block(0.42, 0.006, 0.32, 0.002), m.steel, [0, 0.107, 0]);
  p.add(cyl(0.143, 0.143, 0.014, 64), m.steel, [-0.055, 0.117, 0]);
  const groove: [number, number][] = [[0, 0.004]];
  for (let i = 0; i < 26; i++) groove.push([0.05 + i * 0.0034, i % 2 ? 0.0036 : 0.0044]);
  groove.push([0.14, 0.003], [0.14, 0]);
  p.add(lathe(groove, 72), m.vinyl, [-0.055, 0.124, 0]);
  p.add(cyl(0.046, 0.046, 0.0015, 40), m.red, [-0.055, 0.129, 0]);
  p.add(cyl(0.003, 0.003, 0.014, 10), m.chrome, [-0.055, 0.134, 0]);
  p.add(cyl(0.022, 0.024, 0.03, 24), m.black, [0.158, 0.125, -0.1]);
  p.add(tube([[0.158, 0.15, -0.13], [0.158, 0.15, -0.09], [0.15, 0.148, 0.05], [0.09, 0.136, 0.1]], 0.0036, 0.04), m.chrome);
  p.add(block(0.018, 0.012, 0.034, 0.003), m.black, [0.08, 0.133, 0.107], [0, -1.0, 0]);
  p.add(cyl(0.013, 0.013, 0.012, 20), m.chrome, [0.165, 0.116, 0.12]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.add(cyl(0.016, 0.016, 0.016, 16), m.rubber, [sx * 0.18, 0.008, sz * 0.13]);
  return p;
}

function mushroomLamp(m: M) {
  const p = new Piece();
  p.add(lathe([[0, 0], [0.075, 0], [0.08, 0.008], [0.07, 0.03], [0.036, 0.07], [0.03, 0.13], [0.036, 0.19], [0.05, 0.215], [0, 0.215]], 48), m.shade);
  p.add(lathe([[0.146, 0.196], [0.15, 0.2], [0.146, 0.24], [0.122, 0.29], [0.08, 0.325], [0.035, 0.34], [0, 0.342]], 56), m.shade);
  p.add(lathe([[0, 0.335], [0.078, 0.319], [0.118, 0.286], [0.142, 0.238], [0.146, 0.196]], 56), m.bulb);
  return p;
}

function modular(m: M) {
  const p = new Piece(), W = 0.84, D = 0.36, H = 0.72, y0 = 0.06;
  const xs = [-W / 2, 0, W / 2], ys = [y0, y0 + H / 2, y0 + H], zs = [-D / 2, D / 2], r = 0.0095;
  for (const z of zs) for (const y of ys) p.add(cyl(r, r, W, 14), m.chrome, [0, y, z], [0, 0, Math.PI / 2]);
  for (const x of xs) for (const z of zs) p.add(cyl(r, r, H, 14), m.chrome, [x, y0 + H / 2, z]);
  for (const x of xs) for (const y of ys) p.add(cyl(r, r, D, 14), m.chrome, [x, y, 0], [Math.PI / 2, 0, 0]);
  for (const x of xs) for (const y of ys) for (const z of zs) p.add(new THREE.SphereGeometry(0.0145, 16, 12), m.chrome, [x, y, z]);
  for (const x of [xs[0], xs[2]]) for (const z of zs) p.add(cyl(0.011, 0.016, y0, 14), m.chrome, [x, y0 / 2, z]);
  const pw = W / 2 - 0.022, ph = H / 2 - 0.022;
  for (const y of ys) for (const s of [-1, 1]) p.add(plain(pw, 0.004, D - 0.022), m.yellow, [s * W / 4, y, 0]);
  for (const x of xs) for (const s of [0, 1]) p.add(plain(0.004, ph, D - 0.022), m.yellow, [x, y0 + H * (0.25 + s / 2), 0]);
  for (const sx of [-1, 1]) for (const s of [0, 1]) p.add(plain(pw, ph, 0.004), m.yellow, [sx * W / 4, y0 + H * (0.25 + s / 2), -D / 2]);
  for (const [sx, s] of [[-1, 0], [1, 0], [1, 1]]) {
    p.add(block(pw, ph, 0.008, 0.003), m.yellow, [sx * W / 4, y0 + H * (0.25 + s / 2), D / 2 - 0.002]);
    p.add(cyl(0.012, 0.012, 0.014, 18), m.chrome, [sx * W / 4, y0 + H * (0.25 + s / 2) + ph * 0.32, D / 2 + 0.008], [Math.PI / 2, 0, 0]);
  }
  // Records and books in the one open bay.
  const q = rng(4), c = [m.red, m.green, m.cream, m.blue, m.walnut, m.black, m.white];
  let x = -W / 2 + 0.022;
  while (x < -0.05) {
    const w = 0.009 + q() * 0.019, h = 0.21 + q() * 0.085, d = 0.19 + q() * 0.08;
    p.add(plain(w, h, d), c[Math.floor(q() * c.length)], [x + w / 2, ys[1] + 0.003 + h / 2, D / 2 - 0.03 - d / 2]);
    x += w + 0.0012;
  }
  return p;
}

function radio(m: M) {
  const p = new Piece();
  p.add(soft(0.3, 0.16, 0.085, { r: 0.018, seg: 8 }), m.green, [0, 0.082, 0]);
  p.add(block(0.15, 0.115, 0.006, 0.003), m.steel, [-0.062, 0.08, 0.042]);
  for (let i = 0; i < 9; i++) p.add(plain(0.14, 0.004, 0.003), m.black, [-0.062, 0.035 + i * 0.0112, 0.0455]);
  p.add(block(0.095, 0.045, 0.006, 0.003), m.cream, [0.077, 0.112, 0.042]);
  p.add(plain(0.0025, 0.036, 0.002), m.red, [0.06, 0.112, 0.046]);
  p.add(cyl(0.021, 0.021, 0.016, 24), m.chrome, [0.077, 0.052, 0.046], [Math.PI / 2, 0, 0]);
  p.add(tube([[-0.13, 0.14, 0], [-0.13, 0.205, 0], [0.13, 0.205, 0], [0.13, 0.14, 0]], 0.0055, 0.025), m.chrome);
  return p;
}

function rubberPlant(m: M) {
  const p = new Piece(), r = rng(12);
  p.add(lathe([[0, 0], [0.13, 0], [0.145, 0.01], [0.185, 0.27], [0.188, 0.31], [0.168, 0.31], [0.165, 0.27], [0, 0.27]], 48), m.blue);
  p.add(lathe([[0.1655, 0.095], [0.166, 0.095], [0.1695, 0.115], [0.169, 0.116]], 48), m.white);
  p.add(new THREE.CircleGeometry(0.166, 32), m.soil, [0, 0.285, 0], [-Math.PI / 2, 0, 0]);
  const big = leaf(0.27, 0.125, 0.32), mid = leaf(0.21, 0.1, 0.25), tip = leaf(0.12, 0.045, 0.05);
  for (const [a, lean, h] of [[0.4, 0.1, 1.42], [2.6, 0.2, 1.08], [4.5, 0.23, 0.8]]) {
    const at = (t: number): P3 => [Math.cos(a) * (0.03 + lean * t * t), 0.27 + h * t, Math.sin(a) * (0.03 + lean * t * t)];
    p.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.33, 0.66, 1].map((t) => new THREE.Vector3(...at(t)))), 16, 0.0095, 8), m.stem);
    const n = Math.round(h * 13);
    for (let i = 0; i < n; i++) {
      const t = 0.26 + 0.72 * (i / (n - 1)), yaw = i * 2.4 + a + r() * 0.3;
      p.add(t > 0.85 ? mid : big, i > n - 3 ? m.leafNew : m.leaf, at(t), eulerYX(yaw, -0.25 - t * 0.55 + r() * 0.2));
    }
    p.add(tip, m.leafNew, at(1), eulerYX(a, -1.35));
  }
  return p;
}
const SHADE: P3 = [1.02, 1.66, 1.42];
function arcLamp(m: M) {
  const p = new Piece(), [sx, sy, sz] = SHADE;
  p.add(lathe([[0, 0], [0.15, 0], [0.156, 0.006], [0.156, 0.06], [0.15, 0.068], [0, 0.068]], 48), m.terrazzo);
  const pts: THREE.Vector3[] = [new THREE.Vector3(0, 0.06, 0), new THREE.Vector3(0, 0.9, 0)];
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * 2.05, k = (1 - Math.cos(a)) / (1 - Math.cos(2.05));
    pts.push(new THREE.Vector3(sx * k, 1.0 + Math.sin(a) * 1.12 - k * 0.12, sz * k));
  }
  const end = pts[pts.length - 1], dy = sy + 0.16 - end.y;
  pts.forEach((v, i) => { if (i > 1) v.y += dy * ((i - 1) / 14); });
  p.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.0105, 12), m.chrome);
  p.add(cyl(0.02, 0.026, 0.05, 24), m.chrome, [sx, sy + 0.15, sz]);
  p.add(lathe([[0.2, -0.035], [0.204, -0.03], [0.198, 0.02], [0.17, 0.08], [0.115, 0.127], [0.05, 0.146], [0, 0.148]], 56), m.chrome, [sx, sy, sz]);
  p.add(lathe([[0, 0.142], [0.048, 0.14], [0.112, 0.121], [0.166, 0.076], [0.193, 0.018], [0.2, -0.035]], 56), m.white, [sx, sy, sz]);
  p.add(new THREE.SphereGeometry(0.055, 24, 16), m.bulb, [sx, sy + 0.03, sz]);
  return p;
}

function rug() {
  const W = 2.5, D = 1.72, k = 440;
  const map = drawn(W * k, D * k, (x) => {
    const w = W * k, h = D * k;
    x.fillStyle = '#e4d6b6'; x.fillRect(0, 0, w, h);
    const pal = ['#5f7d64', '#9a5138', '#cba45c', '#3f5f4c', '#e4d6b6'];
    const u = h / 3;
    // Quarter-round tiles, turned so the arcs join into one long ribbon.
    const cols = Math.round(w / u), cw = w / cols;
    for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) {
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]][(i + j * 3 + ((i * j) % 2)) % 4];
      x.save(); x.beginPath(); x.rect(i * cw, j * u, cw, u); x.clip();
      const ox = (i + q[0]) * cw, oy = (j + q[1]) * u, s = (i * 2 + j) % 4;
      x.fillStyle = (i + j) % 2 ? '#e4d6b6' : '#e9ddc2'; x.fillRect(i * cw, j * u, cw, u);
      [1, 0.76, 0.52, 0.28].forEach((r, n) => {
        x.fillStyle = n % 2 ? (n === 1 ? '#e4d6b6' : pal[(s + 2) % 4]) : pal[(s + (n >> 1)) % 4];
        x.beginPath(); x.ellipse(ox, oy, cw * r * 0.94, u * r * 0.94, 0, 0, 7); x.fill();
      });
      x.restore();
    }
    x.strokeStyle = '#4f6d57'; x.lineWidth = 34; x.strokeRect(17, 17, w - 34, h - 34);
    const im = x.getImageData(0, 0, w, h), r = rng(8);
    for (let i = 0; i < im.data.length; i += 4) {
      const n = 0.86 + r() * 0.2;
      im.data[i] *= n; im.data[i + 1] *= n; im.data[i + 2] *= n;
    }
    x.putImageData(im, 0, 0);
  });
  const top = std({ map, bumpMap: map, bumpScale: 1.2, roughness: 1 });
  const fr = std({ color: '#ddceab', roughness: 1 });
  const p = new Piece();
  const g = soft(W, 0.016, D, { r: 0.007, seg: 6 }), pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, 0.5 - pos.getZ(i) / D);
  p.add(g, top, [0, 0.01, 0]);
  const r = rng(5);
  for (const s of [-1, 1]) for (let i = 0; i < 110; i++)
    p.add(plain(0.05, 0.004, 0.007), fr, [s * (W / 2 + 0.02), 0.005, -D / 2 + ((i + 0.5) / 110) * D], [0, (r() - 0.5) * 0.5, 0]);
  return p;
}

function stool(m: M) {
  const p = new Piece();
  p.add(lathe([[0, 0.43], [0.155, 0.43], [0.165, 0.44], [0.165, 0.458], [0.155, 0.468], [0, 0.468]], 48), m.walnut);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 6.283 + 0.4;
    p.add(tube([[Math.cos(a) * 0.09, 0.44, Math.sin(a) * 0.09], [Math.cos(a) * 0.17, 0.005, Math.sin(a) * 0.17]], 0.013), m.walnutDark);
  }
  p.add(new THREE.TorusGeometry(0.142, 0.007, 10, 48), m.walnutDark, [0, 0.17, 0], [Math.PI / 2, 0, 0]);
  return p;
}

function thermos(m: M) {
  const p = new Piece();
  p.add(lathe([[0, 0], [0.066, 0], [0.069, 0.006], [0.069, 0.03]], 40), m.steel);
  p.add(lathe([[0.068, 0.028], [0.07, 0.034], [0.07, 0.225], [0.068, 0.23]], 40), m.red);
  p.add(lathe([[0.068, 0.228], [0.069, 0.236], [0.058, 0.265], [0.036, 0.288], [0.031, 0.295], [0.031, 0.31]], 40), m.steel);
  p.add(lathe([[0.034, 0.3], [0.036, 0.305], [0.036, 0.345], [0.03, 0.354], [0, 0.356]], 32), m.steel);
  p.add(tube([[0.066, 0.21, 0], [0.108, 0.215, 0], [0.108, 0.09, 0], [0.066, 0.085, 0]], 0.006, 0.035), m.black);
  return p;
}

function pouf(m: M) {
  const p = new Piece();
  p.add(projectUV(lathe([[0, 0.012], [0.2, 0.01], [0.25, 0.03], [0.285, 0.1], [0.29, 0.18], [0.27, 0.27], [0.22, 0.318], [0.1, 0.336], [0, 0.332]], 64), 0.17, 0), m.blueCord);
  p.add(new THREE.SphereGeometry(0.02, 16, 10), m.blueCord, [0, 0.334, 0], [0, 0, 0], [1, 0.5, 1]);
  return p;
}

const posterStairs = () => drawn(560, 760, (x) => {
  x.fillStyle = '#ece0c6'; x.fillRect(0, 0, 560, 760);
  x.fillStyle = '#48667a'; x.fillRect(48, 48, 464, 664);
  x.fillStyle = '#d3a24a'; x.beginPath(); x.arc(330, 262, 132, 0, 7); x.fill();
  const c = ['#a8492f', '#ece0c6', '#2f6b4a', '#a8492f', '#ece0c6', '#7d2b34'];
  for (let i = 0; i < 6; i++) { x.fillStyle = c[i]; x.fillRect(48, 712 - 74 * (6 - i), 464 - 77 * (5 - i), 74); }
});
const posterShapes = () => drawn(480, 480, (x) => {
  x.fillStyle = '#2f6b4a'; x.fillRect(0, 0, 480, 480);
  x.fillStyle = '#ece0c6'; x.beginPath(); x.arc(240, 240, 176, Math.PI, 0); x.fill();
  x.fillStyle = '#a8492f'; x.beginPath(); x.arc(240, 240, 176, 0, Math.PI); x.fill();
  x.fillStyle = '#2f6b4a'; x.beginPath(); x.arc(240, 240, 108, Math.PI, 0); x.fill();
  x.fillStyle = '#d3a24a'; x.beginPath(); x.arc(240, 240, 108, 0, Math.PI); x.fill();
  x.fillStyle = '#48667a'; x.beginPath(); x.arc(240, 240, 46, 0, 7); x.fill();
});

function clock(m: M) {
  const p = new Piece();
  p.add(cyl(0.15, 0.15, 0.035, 56), m.red, [0, 0, 0.018], [Math.PI / 2, 0, 0]);
  p.add(new THREE.CircleGeometry(0.128, 48), m.white, [0, 0, 0.0365]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283, l = i % 3 ? 0.014 : 0.026;
    p.add(plain(0.005, l, 0.002), m.black, [Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0.0375], [0, 0, -a]);
  }
  p.add(plain(0.009, 0.066, 0.003), m.black, [-0.024, 0.02, 0.041], [0, 0, 0.87]);
  p.add(plain(0.006, 0.1, 0.003), m.black, [0.04, 0.024, 0.043], [0, 0, -1.05]);
  p.add(cyl(0.008, 0.008, 0.01, 16), m.red, [0, 0, 0.044], [Math.PI / 2, 0, 0]);
  return p;
}

function mirror(m: M) {
  const p = new Piece();
  p.add(new THREE.TorusGeometry(0.31, 0.016, 14, 72), m.walnut, [0, 0, 0.018]);
  p.add(new THREE.CircleGeometry(0.305, 64), std({ color: '#c3d6d6', metalness: 0.25, roughness: 0.08, envMapIntensity: 1.6 }), [0, 0, 0.014]);
  return p;
}

function hooks(m: M) {
  const p = new Piece();
  p.add(block(0.78, 0.075, 0.02, 0.005, 0.9, 0), m.walnut, [0, 0, 0.01]);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.16;
    p.add(tube([[x, 0.006, 0.02], [x, 0.012, 0.075], [x, 0.045, 0.08]], 0.006, 0.02), m.chrome);
    p.add(new THREE.SphereGeometry(0.012, 14, 10), [m.red, m.yellow, m.blue, m.green, m.cream][i], [x, 0.05, 0.08]);
  }
  return p;
}

function slippers(m: M) {
  const p = new Piece();
  for (const s of [-1, 1]) {
    const sole = projectUV(slab(roundRect(0.092, 0.25, 0.045), 0.018, 0.005, 10), 0.5);
    p.add(sole, m.rubber, [s * 0.062, 0, s * 0.012], [0, s * 0.08, 0]);
    const g = new THREE.SphereGeometry(0.05, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    p.add(g, m.blueCord, [s * 0.062, 0.014, -0.05 + s * 0.012], [0, s * 0.08, 0], [0.95, 0.95, 1.4]);
  }
  return p;
}

/* ---------- bedroom, kitchen, study ---------- */

function bed(m: M) {
  const p = new Piece(), W = 1.62, L = 2.04;
  const s = roundRect(W + 0.06, 0.72, 0.16), hole = roundRect(W - 0.12, 0.52, 0.1);
  s.holes.push(hole as unknown as THREE.Path);
  p.add(projectUV(slab(s, 0.04, 0.008, 14), 0.9, 0), m.walnut, [0, 0.68, -L / 2 - 0.03], [Math.PI / 2, 0, 0]);
  const g = new THREE.PlaneGeometry(W - 0.1, 0.54), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.4, uv.getY(i) * 2.3);
  p.add(g, m.cane, [0, 0.68, -L / 2 - 0.012]);
  p.add(block(W, 0.13, L, 0.012, 0.9, 2), m.walnut, [0, 0.265, 0]);
  legs(p, m.walnutDark, W - 0.2, L - 0.24, 0.21, 0.026, 0.015, 0.1);
  p.put(bedding({ y: 0.32, w: W - 0.08, l: L - 0.06, mattress: m.paper, duvet: m.check, fold: m.linen, pillow: m.linen, accent: m.mustard }));
  return p;
}

function bedside(m: M) {
  const p = new Piece();
  p.add(block(0.44, 0.17, 0.36, 0.01, 0.9, 0), m.walnut, [0, 0.42, 0]).add(block(0.39, 0.12, 0.012, 0.004, 0.9, 0), m.walnutDark, [0, 0.42, 0.18]);
  p.add(cyl(0.012, 0.01, 0.018, 18), m.chrome, [0, 0.42, 0.193], [Math.PI / 2, 0, 0]);
  legs(p, m.walnutDark, 0.34, 0.26, 0.35, 0.016, 0.01, 0.12);
  // A small chrome lamp with a ball bulb, and an alarm clock.
  p.add(lathe([[0, 0], [0.06, 0], [0.062, 0.008], [0.014, 0.02], [0.011, 0.12], [0, 0.12]], 36), m.chrome, [-0.09, 0.505, -0.02]);
  p.add(new THREE.SphereGeometry(0.078, 32, 22), m.shade, [-0.09, 0.69, -0.02]);
  p.add(cyl(0.042, 0.042, 0.032, 32), m.green, [0.12, 0.552, 0.05], [Math.PI / 2, 0, -0.2]).add(new THREE.CircleGeometry(0.036, 28), m.white, [0.12, 0.552, 0.0665]);
  p.add(plain(0.003, 0.024, 0.001), m.black, [0.12, 0.561, 0.0675]).add(plain(0.018, 0.003, 0.001), m.black, [0.127, 0.552, 0.0675]);
  return p.lamp([-0.09, 0.74, -0.02], '#ff9148', 1.5);
}

function wardrobe(m: M) {
  const p = new Piece(), W = 1.16, H = 1.94, D = 0.56, y0 = 0.14;
  p.add(block(W, H - y0, D, 0.012, 1.1, 1), m.walnut, [0, (H + y0) / 2, 0]);
  for (const s of [-1, 1]) {
    p.add(block(W / 2 - 0.03, 1.28, 0.02, 0.006, 1.1, 1), m.walnutDark, [s * W / 4, H - 0.67, D / 2 + 0.005]);
    const g = new THREE.PlaneGeometry(W / 2 - 0.14, 1.12), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.9, uv.getY(i) * 5);
    p.add(g, m.caneSolid, [s * W / 4, H - 0.67, D / 2 + 0.017]);
    p.add(block(0.016, 0.16, 0.022, 0.006), m.chrome, [s * 0.036, H - 0.72, D / 2 + 0.026]);
    for (const j of [0, 1]) {
      p.add(block(W / 2 - 0.03, 0.2, 0.02, 0.006, 0.9, 0), m.walnutDark, [s * W / 4, y0 + 0.125 + j * 0.213, D / 2 + 0.005]);
      p.add(cyl(0.013, 0.011, 0.02, 18), m.chrome, [s * W / 4, y0 + 0.125 + j * 0.213, D / 2 + 0.023], [Math.PI / 2, 0, 0]);
    }
  }
  legs(p, m.walnutDark, W - 0.18, D - 0.16, y0, 0.024, 0.015);
  // A suitcase on top, waiting for the next holiday.
  p.add(soft(0.62, 0.19, 0.4, { r: 0.035, seg: 8, scale: 0.4 }), m.mustard, [-0.16, H + 0.095, 0]);
  for (const x of [-0.34, 0.02]) p.add(block(0.03, 0.196, 0.406, 0.004), m.walnutDark, [x, H + 0.095, 0]);
  p.add(tube([[-0.23, H + 0.1, 0.2], [-0.23, H + 0.1, 0.23], [-0.09, H + 0.1, 0.23], [-0.09, H + 0.1, 0.2]], 0.008, 0.02), m.walnutDark);
  return p;
}

function kitchen(m: M) {
  const p = kitchenRun({
    front: m.sage, front2: m.sage, body: m.cream, top: m.terrazzo, splash: m.white, kick: m.black, metal: m.chrome, dark: m.black, legs: true, topH: 0.045, r: 0.01,
    handle: (w) => new Piece().add(tube([[-w * 0.2, 0.0, 0], [-w * 0.2, 0, 0.026], [w * 0.2, 0, 0.026], [w * 0.2, 0, 0]], 0.0062, 0.015), m.chrome),
  });
  // Round-shouldered fridge.
  const x = -1.6;
  p.add(soft(0.62, 1.54, 0.56, { r: 0.1, seg: 14 }), m.cream, [x, 0.85, -0.01]);
  p.add(slab(roundRect(0.623, 0.563, 0.101), 0.008, 0.001, 12), m.steel, [x, 1.16, -0.01]);
  for (const [y, h] of [[1.3, 0.17], [0.96, 0.24]]) p.add(soft(0.03, h, 0.04, { r: 0.013, seg: 6 }), m.chrome, [x + 0.23, y, 0.285]);
  p.add(soft(0.15, 0.026, 0.01, { r: 0.004 }), m.chrome, [x - 0.14, 1.48, 0.272]);
  for (const s of [-1, 1]) for (const z of [-0.18, 0.18]) p.add(cyl(0.02, 0.02, 0.09, 14), m.black, [x + s * 0.22, 0.045, z]);
  p.put(kettle(m.red, m.black), [0.44, 0.92, -0.09], 0.5).put(saucepan(m.mustardEnamel, m.black), [0.63, 0.92, 0.09], 0.3);
  p.put(bottles([m.green, m.walnut, m.cream], 5), [-0.02, 0.905, -0.18]).put(mug(m), [-0.2, 0.905, 0.12], 1);
  p.add(soft(0.3, 0.19, 0.17, { r: 0.045, seg: 10 }), m.chrome, [1.06, 1.0, -0.06], [0, -0.2, 0]);
  for (const z of [-0.09, -0.03]) p.add(block(0.2, 0.004, 0.022, 0.001), m.black, [1.06, 1.095, z], [0, -0.2, 0]);
  return p;
}

function dining(m: M) {
  const p = new Piece(), R = 0.46;
  p.add(lathe([[0, 0.7], [R - 0.01, 0.7], [R, 0.705], [R, 0.735], [R - 0.01, 0.74], [0, 0.74]], 64), m.formica);
  p.add(new THREE.TorusGeometry(R, 0.0175, 10, 72), m.chrome, [0, 0.72, 0], [Math.PI / 2, 0, 0], [1, 1, 0.98]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.785; p.add(tube([[Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3], [Math.cos(a) * 0.36, 0.008, Math.sin(a) * 0.36]], 0.0145), m.chrome); }
  const chair = new Piece();
  for (const s of [-1, 1]) {
    chair.add(tube([[s * 0.17, 0.8, -0.2], [s * 0.17, 0.44, -0.16], [s * 0.19, 0.008, -0.22]], 0.011, 0.05), m.chrome);
    chair.add(tube([[s * 0.17, 0.44, -0.16], [s * 0.17, 0.44, 0.17], [s * 0.18, 0.008, 0.2]], 0.011, 0.05), m.chrome);
  }
  chair.add(soft(0.4, 0.055, 0.4, { r: 0.025, seg: 10, puff: [0, 0.014, 0] }), m.wineVinyl, [0, 0.47, 0.01]);
  chair.add(soft(0.38, 0.2, 0.045, { r: 0.02, seg: 10, puff: [0, 0, 0.01] }), m.wineVinyl, [0, 0.71, -0.188], [-0.1, 0, 0]);
  for (const [a, d] of [[0.5, 0.66], [2.75, 0.7], [4.55, 0.64]]) p.put(chair, [Math.sin(a) * d, 0, Math.cos(a) * d], a + Math.PI);
  p.put(bottles([m.green], 3), [0.08, 0.74, -0.12]).put(mug(m), [-0.14, 0.74, 0.1], 2);
  p.add(lathe([[0, 0.004], [0.06, 0], [0.1, 0.014], [0.102, 0.018], [0.06, 0.006], [0, 0.008]], 36), m.white, [0.1, 0.742, 0.16]);
  p.add(soft(0.1, 0.045, 0.07, { r: 0.02, seg: 8 }), m.bread, [0.1, 0.77, 0.16], [0, 0.5, 0]);
  return p;
}

function desk(m: M) {
  const p = new Piece(), W = 1.2, D = 0.56;
  p.add(block(W, 0.03, D, 0.006, 0.9, 0), m.walnut, [0, 0.735, 0]);
  p.add(block(0.36, 0.3, D - 0.06, 0.006, 0.9, 0), m.walnut, [W / 2 - 0.2, 0.57, 0]);
  for (const j of [0, 1]) p.add(block(0.33, 0.135, 0.014, 0.004, 0.9, 0), m.walnutDark, [W / 2 - 0.2, 0.5 + j * 0.143, D / 2 - 0.028]).add(cyl(0.012, 0.01, 0.018, 18), m.chrome, [W / 2 - 0.2, 0.5 + j * 0.143, D / 2 - 0.012], [Math.PI / 2, 0, 0]);
  legs(p, m.walnutDark, W - 0.12, D - 0.12, 0.72, 0.021, 0.013, 0.06);
  p.add(block(W, 0.1, 0.02, 0.005, 0.9, 0), m.walnut, [0, 0.8, -D / 2 + 0.01]);
  // Typewriter, paper, and a jointed lamp.
  p.add(soft(0.33, 0.085, 0.29, { r: 0.03, seg: 8 }), m.sage, [-0.12, 0.795, 0.02]);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) p.add(cyl(0.0085, 0.0085, 0.01, 10), m.cream, [-0.12 + (i - 4) * 0.028 + j * 0.006, 0.842 - j * 0.007, 0.05 + j * 0.026]);
  p.add(cyl(0.022, 0.022, 0.37, 24), m.black, [-0.12, 0.865, -0.075], [0, 0, Math.PI / 2]);
  p.add(plain(0.21, 0.17, 0.002), m.paper, [-0.12, 0.94, -0.095], [-0.2, 0, 0]);
  p.put(books([m.green, m.red, m.cream], m.paper, 8, 3), [0.42, 0.75, 0.03], 0.25);
  p.add(lathe([[0, 0], [0.07, 0], [0.072, 0.008], [0.05, 0.022], [0, 0.024]], 36), m.yellow, [0.46, 0.75, -0.17]);
  p.add(tube([[0.46, 0.77, -0.17], [0.53, 0.98, -0.17], [0.34, 1.13, -0.11]], 0.0065, 0.01), m.chrome);
  p.add(lathe([[0.075, 0], [0.076, 0.006], [0.05, 0.07], [0.022, 0.1], [0, 0.102]], 36), m.yellow, [0.32, 1.055, -0.1], [0.12, 0, -0.35]);
  p.add(new THREE.SphereGeometry(0.03, 18, 14), m.bulb, [0.315, 1.07, -0.1]);
  return p.lamp([0.3, 1.02, -0.08], '#ffbf80', 1.3);
}

function deskChair(m: M) {
  const p = new Piece();
  p.add(soft(0.44, 0.07, 0.43, { r: 0.032, seg: 12, puff: [0, 0.018, 0], sag: 0.012, scale: 0.2, grain: 0 }), m.cord, [0, 0.47, 0.01]);
  p.add(soft(0.42, 0.22, 0.06, { r: 0.028, seg: 12, puff: [0, 0, 0.016], scale: 0.2, grain: 0 }), m.cord, [0, 0.78, -0.215], [-0.14, 0, 0]);
  p.add(tube([[0, 0.43, -0.05], [0, 0.42, -0.25], [0, 0.78, -0.255]], 0.013, 0.07), m.chrome);
  p.add(cyl(0.022, 0.026, 0.33, 24), m.chrome, [0, 0.27, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 0.3, x = Math.sin(a), z = Math.cos(a);
    p.add(tube([[0, 0.12, 0], [x * 0.25, 0.065, z * 0.25]], 0.013), m.chrome).add(cyl(0.025, 0.025, 0.022, 18), m.black, [x * 0.255, 0.026, z * 0.255], [Math.PI / 2, 0, a]);
  }
  return p;
}

const checkCloth = () => {
  const t = drawn(256, 256, (x) => {
    x.fillStyle = '#e9dfc6'; x.fillRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(88,122,98,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 30, 256); x.fillRect(0, i * 64, 256, 30); }
    x.fillStyle = 'rgba(150,76,52,.6)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 44, 0, 4, 256); x.fillRect(0, i * 64 + 44, 256, 4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export function retro(high: boolean): Look {
  const base = materials();
  const caneSolid = std({ map: cane('#d9ac64'), roughness: 0.7 });
  const m = {
    ...base, check: std({ map: checkCloth(), roughness: 0.95 }), linen: tex(weave('#f1e8d4', '#d8cbb0', 32), 1.4, { roughness: 0.96 }), caneSolid,
    sage: std({ color: '#6f9a7d', roughness: 0.34, envMapIntensity: 1.1 }), wineVinyl: std({ color: '#7f2f37', roughness: 0.36, envMapIntensity: 1.1 }),
    formica: std({ color: '#ead9ae', roughness: 0.25, envMapIntensity: 1.2 }), mustardEnamel: std({ color: '#d9a441', roughness: 0.25 }), bread: std({ color: '#c98a45', roughness: 0.9 }),
  };
  const floor = herringbone(['#b87a42', '#a96a35', '#c48a50', '#9c5f2e', '#b57440', '#c9935c'], '#3a1f0e', high ? 2048 : 1024);
  const lino = tiles('#e6dcc0', '#7f9f86', '#cfc4a6');
  const wood1 = std({ map: floor.map, bumpMap: floor.bump, bumpScale: 1.4, roughness: 0.36, envMapIntensity: 0.9 });
  const oranges = () => {
    const o = new Piece().add(lathe([[0, 0.004], [0.05, 0], [0.115, 0.03], [0.118, 0.034], [0.05, 0.008], [0, 0.01]], 40), m.white);
    for (const [x, y, z] of [[-0.035, 0.044, 0.02], [0.04, 0.044, 0.022], [0.002, 0.044, -0.045], [0.004, 0.1, 0]]) {
      o.add(new THREE.SphereGeometry(0.037, 28, 18), m.fruit, [x, y, z], [0, 0, 0], [1, 0.86, 1]);
      o.add(new THREE.CircleGeometry(0.014, 5), m.green, [x, y + 0.0325, z], [-Math.PI / 2, 0, 0]);
    }
    return o;
  };
  const covers = [m.green, m.red, m.cream, m.blue, m.yellow, m.black];
  const shelf = (y: number, w: number) => {
    const p = new Piece().add(block(w, 0.024, 0.2, 0.004, 0.9, 0), m.walnut, [0, y, 0.1]);
    for (const s of [-1, 1]) p.add(tube([[s * (w / 2 - 0.06), y - 0.012, 0.17], [s * (w / 2 - 0.06), y - 0.13, 0.004]], 0.006), m.chrome);
    return p;
  };
  return {
    lift: 1,
    shell: {
      floor: { living: wood1, bedroom: wood1.clone(), kitchen: std({ map: lino.map, bumpMap: lino.bump, bumpScale: 0.6, roughness: 0.3 }) },
      floorScale: { living: [1.2, 1.2], bedroom: [1.2, 1.2], kitchen: [1.2, 1.2] }, window: 'transom',
      paint: tex(plaster('#fbeecb', 5), 0.7, { roughness: 0.95 }), dado: tex(plaster('#7fb593', 9), 0.5, { roughness: 0.34, envMapIntensity: 1.1 }),
      outside: tex(plaster('#f7f3ea', 14), 0.2, { roughness: 0.95 }), cut: std({ color: '#2f6b4a', roughness: 0.8 }),
      rail: m.walnut, skirt: m.walnutDark, frame: m.walnut, door: std({ color: '#4c8664', roughness: 0.36 }), metal: m.chrome, glass: glassMat(),
    },
    items: {
      sofa: () => sofa(m), armchair: () => armchair(m), rug: () => rug(), lamp: () => arcLamp(m).lamp([SHADE[0], SHADE[1] - 0.05, SHADE[2]], '#ffbe7a', 17), plant: () => rubberPlant(m),
      table: () => coffeeTable(m).put(books(covers, m.paper, 21, 3), [-0.17, 0.411, 0.1], 0.5).put(oranges(), [0.14, 0.411, -0.1]).put(mug(m), [0.1, 0.411, 0.2], 0.7),
      media: () => sideboard(m).put(television(m), [-0.02, 0.63, -0.02], -0.12).put(recordPlayer(m), [-0.6, 0.63, 0]).put(mushroomLamp(m), [0.64, 0.63, -0.02]).lamp([0.64, 0.95, 0.02], '#ff8a3c', 2.4),
      bed: () => bed(m), bedside: () => bedside(m), wardrobe: () => wardrobe(m), kitchen: () => kitchen(m), dining: () => dining(m), desk: () => desk(m), chair: () => deskChair(m),
      shelf: () => modular(m).put(radio(m), [0.12, 0.785, 0.02], -0.15).put(books(covers, m.paper, 5, 4), [-0.24, 0.785, 0], 0.2),
    },
    decor: [
      { id: 'stool', make: () => stool(m).put(thermos(m), [0, 0.468, 0], -0.6), at: [-0.36, 0, -0.18] },
      { id: 'pouf', make: () => pouf(m), at: [0.62, 0, 2.86] },
      { id: 'slippers', make: () => slippers(m), at: [2.75, 0, 2.86], ry: 0.25 },
      { id: 'mat', make: () => new Piece().add(soft(0.72, 0.014, 0.44, { r: 0.006, scale: 0.3 }), m.cord), at: [2.86, 0.007, 2.9] },
      { id: 'studyrug', make: () => new Piece().add(projectUV(slab(roundRect(1.7, 1.25, 0.6), 0.016, 0.005, 24), 0.2, 0), m.blueCord).add(projectUV(slab(roundRect(1.42, 0.97, 0.47), 0.004, 0.001, 24), 0.4, 0), m.linen, [0, 0.0155, 0]), at: [2.15, 0, 1.0] },
      { id: 'bench', make: () => { const p = new Piece().add(block(1.3, 0.035, 0.38, 0.008, 0.9, 0), m.walnut, [0, 0.36, 0]).add(soft(0.78, 0.07, 0.36, { r: 0.03, seg: 10, puff: [0, 0.012, 0], scale: 0.2, grain: 0 }), m.mustard, [-0.24, 0.41, 0]); legs(p, m.walnutDark, 1.14, 0.26, 0.35, 0.017, 0.011, 0.12); return p.put(books(covers, m.paper, 31, 4), [0.42, 0.378, 0], 0.5); }, at: [3.54, 0, 1.4], ry: -Math.PI / 2 },
      { id: 'bedmat', make: () => new Piece().add(soft(0.62, 0.02, 1.2, { r: 0.009, scale: 0.4 }), m.check), at: [-1.18, 0.01, -1.98] },
    ],
    hung: [
      { wall: 'mid', make: () => framed(m.paper, 0.56, 0.76, m.chrome, posterStairs()), at: [-0.35, 1.72, -0.01] },
      { wall: 'mid', make: () => framed(m.paper, 0.46, 0.46, m.walnutDark, posterShapes()), at: [0.33, 1.6, -0.01] },
      { wall: 'left', make: () => framed(m.paper, 0.5, 0.5, m.walnutDark, posterShapes()), at: [2.2, 1.72, -0.01] },
      { wall: 'back', make: () => clock(m), at: [1.2, 1.86, -0.01] },
      { wall: 'left', make: () => curtain(m.curtain, 0.4, 2.2, 5, 2), at: [-2.83, 1.2, 0.085] },
      { wall: 'left', make: () => curtain(m.curtain, 0.4, 2.2, 5, 4), at: [-0.37, 1.2, 0.085] },
      { wall: 'left', make: () => rail(m, 3.0), at: [-1.6, 2.32, 0.085] },
      { wall: 'back', make: () => curtain(m.curtain, 0.34, 1.34, 4, 6), at: [-3.2, 1.62, 0.075] },
      { wall: 'back', make: () => curtain(m.curtain, 0.34, 1.34, 4, 7), at: [-1.5, 1.62, 0.075] },
      { wall: 'back', make: () => rail(m, 2.15), at: [-2.35, 2.32, 0.075] },
      { wall: 'back', make: () => shelf(1.5, 0.62).put(bottles([m.red, m.cream, m.green, m.walnut], 8), [-0.2, 1.512, 0.1]), at: [3.45, 0, 0] },
      { wall: 'back', make: () => pendant(m), at: [2.35, 0, 0] },
      { wall: 'right', make: () => mirror(m), at: [-0.1, 1.62, -0.01] },
      { wall: 'front', make: () => hooks(m), at: [-1.9, 1.62, -0.01] },
      { wall: 'front', make: () => framed(m.paper, 0.5, 0.66, m.walnutDark, posterStairs()), at: [0.6, 1.68, -0.01] },
    ],
    cat: { at: [-2.4, 0.03, 2.1], ry: 0.5 },
    glow: [[base.shade, 1.15], [base.bulb, 3.2]],
    backlit: [base.curtain as THREE.MeshStandardMaterial],
  };
}

function rail(m: M, w: number) {
  const p = new Piece().add(cyl(0.011, 0.011, w, 16), m.walnutDark, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) p.add(new THREE.SphereGeometry(0.024, 20, 14), m.walnutDark, [s * (w / 2 + 0.01), 0, 0]).add(block(0.018, 0.018, 0.1, 0.003), m.walnutDark, [s * (w / 2 - 0.06), 0, -0.045]);
  return p;
}

/** A swing-arm lamp from the kitchen wall, reaching over the dining table. */
function pendant(m: M) {
  const p = new Piece();
  p.add(cyl(0.045, 0.045, 0.02, 28), m.chrome, [0, 2.3, 0.01], [Math.PI / 2, 0, 0]);
  p.add(tube([[0, 2.3, 0.01], [0, 2.42, 0.1], [0, 2.42, 1.62], [0, 2.05, 1.66]], 0.009, 0.08), m.chrome);
  p.add(lathe([[0.2, -0.03], [0.203, -0.024], [0.17, 0.05], [0.08, 0.1], [0.03, 0.15], [0, 0.152]], 48), m.sage, [0, 1.92, 1.66]);
  p.add(new THREE.SphereGeometry(0.05, 22, 16), m.bulb, [0, 1.93, 1.66]);
  return p.lamp([0, 1.87, 1.66], '#ffc488', 13);
}
