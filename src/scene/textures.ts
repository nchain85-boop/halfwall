import * as THREE from 'three';

/** Every surface is drawn in code, so there are no image files to load or license. */

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise. px, py are the lattice periods. */
function noise(seed: number, px: number, py: number) {
  const r = rng(seed);
  const g = new Float32Array(px * py);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const f = (t: number) => t * t * (3 - 2 * t);
  return (u: number, v: number) => {
    const x = (((u % 1) + 1) % 1) * px;
    const y = (((v % 1) + 1) % 1) * py;
    const x0 = Math.floor(x) % px, y0 = Math.floor(y) % py;
    const x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
    const a = f(x - Math.floor(x)), b = f(y - Math.floor(y));
    const t = g[y0 * px + x0] * (1 - a) + g[y0 * px + x1] * a;
    const w = g[y1 * px + x0] * (1 - a) + g[y1 * px + x1] * a;
    return t * (1 - b) + w * b;
  };
}

type RGB = [number, number, number];
const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
];

let maxAniso = 8;
export const setAnisotropy = (n: number) => { maxAniso = Math.min(8, n); };

function finish(canvas: HTMLCanvasElement, color: boolean) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Pair { map: THREE.Texture; bump: THREE.Texture }

/** Fill a colour map and a height map from one per-pixel function. */
function paint(size: number, fn: (u: number, v: number) => [RGB, number]): Pair {
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  };
  const a = mk(), b = mk();
  const ax = a.getContext('2d')!, bx = b.getContext('2d')!;
  const ai = ax.createImageData(size, size), bi = bx.createImageData(size, size);
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i += 4) {
      const [c, h] = fn(x / size, y / size);
      ai.data[i] = c[0]; ai.data[i + 1] = c[1]; ai.data[i + 2] = c[2]; ai.data[i + 3] = 255;
      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = h * 255; bi.data[i + 3] = 255;
    }
  }
  ax.putImageData(ai, 0, 0);
  bx.putImageData(bi, 0, 0);
  return { map: finish(a, true), bump: finish(b, false) };
}

/** Straight-grained timber, grain along U. */
export function wood(light: string, dark: string, seed = 1, size = 512): Pair {
  const L = hex(light), D = hex(dark);
  const wob = noise(seed, 3, 5), band = noise(seed + 1, 2, 26), fib = noise(seed + 2, 10, 200), pore = noise(seed + 3, 40, 256);
  return paint(size, (u, v) => {
    const w = v + (wob(u, v) - 0.5) * 0.1;
    const b = band(u, w), f = fib(u, w), p = pore(u, v);
    const t = Math.min(1, Math.max(0, b * 0.72 + f * 0.42 - 0.12));
    const pr = p > 0.8 ? (p - 0.8) * 1.6 : 0;
    return [mix(L, D, Math.min(1, t + pr)), 0.75 - f * 0.3 - pr];
  });
}

/** Herringbone oak floor. One tile covers a square of 2 x blockLength, drawn at `size` px. */
export function herringbone(tones: string[], gap: string, size = 1024): Pair {
  const c = document.createElement('canvas'), h = document.createElement('canvas');
  c.width = c.height = h.width = h.height = size;
  const x = c.getContext('2d')!, y = h.getContext('2d')!;
  const N = 16;                 // tile is N x N plank widths
  const w = size / N, k = 4;    // plank is k widths long
  const r = rng(7);
  x.fillStyle = gap; x.fillRect(0, 0, size, size);
  y.fillStyle = '#000'; y.fillRect(0, 0, size, size);
  const plank = (px: number, py: number, pw: number, ph: number, seed: number) => {
    const q = rng(seed);
    const base = tones[Math.floor(q() * tones.length)];
    const lift = 0.9 + q() * 0.2;
    const g = 0.7;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const X = px + ox, Y = py + oy;
      if (X > size || Y > size || X + pw < 0 || Y + ph < 0) continue;
      const s = rng(seed + 99);
      x.save(); x.beginPath(); x.rect(X + g, Y + g, pw - 2 * g, ph - 2 * g); x.clip();
      const [a, b, d] = hex(base);
      x.fillStyle = `rgb(${a * lift},${b * lift},${d * lift})`;
      x.fillRect(X, Y, pw, ph);
      const horiz = pw > ph;
      for (let i = 0; i < 26; i++) {
        x.strokeStyle = s() > 0.35 ? `rgba(62,28,8,${0.05 + s() * 0.13})` : `rgba(255,214,150,${s() * 0.1})`;
        x.lineWidth = 0.6 + s() * 1.8;
        const o = s(), b1 = (s() - 0.5) * 0.3, b2 = (s() - 0.5) * 0.3;
        x.beginPath();
        if (horiz) { x.moveTo(X, Y + o * ph); x.bezierCurveTo(X + pw / 3, Y + (o + b1) * ph, X + pw * 0.66, Y + (o + b2) * ph, X + pw, Y + o * ph); }
        else { x.moveTo(X + o * pw, Y); x.bezierCurveTo(X + (o + b1) * pw, Y + ph / 3, X + (o + b2) * pw, Y + ph * 0.66, X + o * pw, Y + ph); }
        x.stroke();
      }
      x.restore();
      const lv = 205 + Math.floor(s() * 50);
      y.fillStyle = `rgb(${lv},${lv},${lv})`;
      y.fillRect(X + g, Y + g, pw - 2 * g, ph - 2 * g);
    }
  };
  // Classic staircase: horizontal plank at (i + j*2k, i), its vertical partner past its end.
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N / (2 * k); j++) {
      const bx = (i + j * 2 * k) % N;
      plank(bx * w, i * w, k * w, w, Math.floor(r() * 1e6));
      plank(((bx + k) % N) * w, ((i - k + 1 + N) % N) * w, w, k * w, Math.floor(r() * 1e6));
    }
  }
  return { map: finish(c, true), bump: finish(h, false) };
}

/** Ribbed corduroy, ribs running along V. */
export function corduroy(base: string, deep: string, ribs = 16): Pair {
  const B = hex(base), D = hex(deep);
  const n = noise(31, 40, 60), m = noise(32, 4, 4);
  return paint(256, (u, v) => {
    const s = Math.pow(Math.abs(Math.sin(u * Math.PI * ribs)), 0.65);
    const f = n(u, v) * 0.22;
    return [mix(D, B, Math.min(1, s * 0.75 + f + m(u, v) * 0.18)), s * 0.85 + f * 0.4];
  });
}

/** Plain weave for curtains, shades and mattress cloth. */
export function weave(base: string, deep: string, count = 40): Pair {
  const B = hex(base), D = hex(deep);
  const n = noise(41, 64, 64);
  return paint(256, (u, v) => {
    const a = Math.sin(u * Math.PI * 2 * count), b = Math.sin(v * Math.PI * 2 * count);
    const h = 0.5 + 0.25 * (a * Math.sign(b) + b * Math.sign(a)) * 0.7 + (n(u, v) - 0.5) * 0.4;
    return [mix(D, B, 0.45 + h * 0.55), h];
  });
}

/** Painted plaster: almost flat, with roller texture in the height map. */
export function plaster(base: string, seed = 5): Pair {
  const B = hex(base), D = mix(B, [90, 80, 60], 0.07);
  const a = noise(seed, 5, 5), b = noise(seed + 1, 90, 90), c = noise(seed + 2, 24, 24);
  return paint(256, (u, v) => {
    const h = b(u, v) * 0.6 + c(u, v) * 0.4;
    return [mix(B, D, a(u, v) * 0.7 + h * 0.3), h];
  });
}

export function terrazzo(ground: string, chips: string[], seed = 3): Pair {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  x.fillStyle = ground; x.fillRect(0, 0, size, size);
  const r = rng(seed);
  for (let i = 0; i < 620; i++) {
    const s = 3 + r() * r() * 17, px = r() * size, py = r() * size, k = 5 + Math.floor(r() * 3);
    x.fillStyle = chips[Math.floor(r() * chips.length)];
    const pts = Array.from({ length: k }, (_, j) => {
      const a = (j / k) * 6.283 + r() * 0.6, q = s * (0.6 + r() * 0.5);
      return [Math.cos(a) * q, Math.sin(a) * q * 0.75];
    });
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      x.beginPath();
      pts.forEach(([a, b], j) => (j ? x.lineTo(px + a + ox, py + b + oy) : x.moveTo(px + a + ox, py + b + oy)));
      x.fill();
    }
  }
  const flat = document.createElement('canvas');
  flat.width = flat.height = 4;
  return { map: finish(c, true), bump: finish(flat, false) };
}

/** Woven cane with real holes, for alpha-tested panels. */
export function cane(color: string): THREE.Texture {
  const size = 256, n = 8, c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  const s = size / n;
  x.lineCap = 'butt';
  const line = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    x.strokeStyle = 'rgba(74,44,14,1)'; x.lineWidth = w + 1.6;
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    x.strokeStyle = color; x.lineWidth = w;
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
  };
  for (let i = -n; i <= 2 * n; i++) {
    line(i * s, 0, i * s + size, size, 3.6);
    line(i * s, size, i * s + size, 0, 3.6);
  }
  for (let i = 0; i <= n; i++) {
    line(i * s - 4, 0, i * s - 4, size, 3); line(i * s + 4, 0, i * s + 4, size, 3);
    line(0, i * s - 4, size, i * s - 4, 3); line(0, i * s + 4, size, i * s + 4, 3);
  }
  const t = finish(c, true);
  // Mipmaps would average the holes shut.
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

/** Draw directly onto a canvas: rugs, posters, book covers, screens. */
export function drawn(w: number, h: number, fn: (x: CanvasRenderingContext2D) => void): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d')!);
  const t = finish(c, true);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Straight floorboards, 8 rows to a tile, running along U. */
export function planks(tones: string[], gap: string, size = 1024, rows = 8): Pair {
  const c = document.createElement('canvas'), h = document.createElement('canvas');
  c.width = c.height = h.width = h.height = size;
  const x = c.getContext('2d')!, y = h.getContext('2d')!, r = rng(19), ph = size / rows;
  x.fillStyle = gap; x.fillRect(0, 0, size, size); y.fillStyle = '#000'; y.fillRect(0, 0, size, size);
  for (let j = 0; j < rows; j++) {
    const cut = r() * size;
    for (const [a, b] of [[cut - size, cut], [cut, cut + size]]) {
      const s = rng(j * 7 + 3), [p, q, d] = hex(tones[Math.floor(rng(j * 13 + 5)() * tones.length)]);
      x.save(); x.beginPath(); x.rect(a + 1, j * ph + 1, b - a - 2, ph - 2); x.clip();
      x.fillStyle = `rgb(${p},${q},${d})`; x.fillRect(a, j * ph, b - a, ph);
      for (let i = 0; i < 46; i++) {
        x.strokeStyle = s() > 0.35 ? `rgba(60,34,14,${0.03 + s() * 0.09})` : `rgba(255,240,214,${s() * 0.12})`;
        x.lineWidth = 0.7 + s() * 2;
        const o = j * ph + s() * ph, k = (s() - 0.5) * ph * 0.3;
        x.beginPath(); x.moveTo(a, o); x.bezierCurveTo(a + size / 3, o + k, a + size * 0.66, o - k, b, o); x.stroke();
      }
      x.restore();
      y.fillStyle = '#ddd'; y.fillRect(a + 1, j * ph + 1, b - a - 2, ph - 2);
    }
  }
  return { map: finish(c, true), bump: finish(h, false) };
}

/** Square tiles, two colours, 4 x 4 to a tile image. */
export function tiles(a: string, b: string, grout: string, n = 4, size = 512): Pair {
  const A = hex(a), B = hex(b), G = hex(grout), s = noise(61, 7, 7), f = noise(62, 60, 60);
  return paint(size, (u, v) => {
    const i = Math.floor(u * n), j = Math.floor(v * n), fu = (u * n) % 1, fv = (v * n) % 1;
    const e = Math.min(fu, 1 - fu, fv, 1 - fv);
    if (e < 0.014) return [G, 0.2];
    const c = (i + j) % 2 ? A : B;
    return [mix(c, G, s(u, v) * 0.12 + f(u, v) * 0.05), 0.85];
  });
}

/** Fluted panelling, or slats when `gap` is dark. Ribs run along V. */
export function flutes(base: string, gap: string, n = 24, duty = 0.86): Pair {
  const B = hex(base), D = hex(gap), g = noise(71, 90, 4), k = noise(72, n, 2);
  return paint(512, (u, v) => {
    const t = (u * n) % 1;
    if (t > duty) return [D, 0];
    const q = Math.sin((t / duty) * Math.PI), w = g(u, v) * 0.22 + k(u, 0.1) * 0.2;
    return [mix(D, B, Math.min(1, 0.62 + 0.42 * Math.sqrt(q) - w * 0.5)), 0.25 + 0.75 * Math.sqrt(q)];
  });
}

export function marble(base: string, vein: string, seed = 9): Pair {
  const B = hex(base), V = hex(vein), a = noise(seed, 3, 3), b = noise(seed + 1, 7, 7), c = noise(seed + 2, 22, 22), d = noise(seed + 3, 4, 3);
  return paint(512, (u, v) => {
    const w = a(u, v) * 0.6 + b(u, v) * 0.28 + c(u, v) * 0.12;
    const l = Math.pow(1 - Math.min(1, Math.abs(w - 0.5) * 9), 3), m = Math.pow(1 - Math.min(1, Math.abs(d(u, v) * 0.75 + c(u, v) * 0.25 - 0.5) * 16), 2) * 0.45;
    return [mix(B, V, Math.min(1, l * 0.85 + m + (w - 0.5) * 0.12)), 0.5];
  });
}

/** Looped boucle wool. */
export function boucle(base: string, deep: string): Pair {
  const B = hex(base), D = hex(deep), a = noise(81, 34, 34), b = noise(82, 58, 58);
  return paint(256, (u, v) => {
    const h = Math.pow(1 - Math.abs(a(u, v) * 2 - 1), 1.5) * 0.6 + b(u, v) * 0.4;
    return [mix(D, B, 0.42 + h * 0.72 > 1 ? 1 : 0.42 + h * 0.72), h];
  });
}

export function leather(base: string, deep: string): Pair {
  const B = hex(base), D = hex(deep), a = noise(91, 6, 6), b = noise(92, 70, 70), c = noise(93, 40, 40);
  return paint(256, (u, v) => {
    const g = Math.abs(b(u, v) - c(u, v));
    return [mix(D, B, Math.min(1, 0.45 + a(u, v) * 0.55)), 0.4 + g];
  });
}

/** One tatami mat, 2:1, with cloth borders on the long sides. */
export function tatami(): THREE.Texture {
  const t = drawn(1024, 512, (x) => {
    x.fillStyle = '#c3bb84'; x.fillRect(0, 0, 1024, 512);
    const r = rng(23);
    for (let i = 0; i < 1024; i += 4) { x.fillStyle = `rgba(${r() > 0.5 ? '240,232,180' : '110,112,58'},${r() * 0.2})`; x.fillRect(i, 0, 3, 512); }
    for (let j = 0; j < 512; j += 5) { x.fillStyle = 'rgba(92,92,44,.16)'; x.fillRect(0, j, 1024, 1.4); }
    x.fillStyle = '#3d4a3c'; x.fillRect(0, 0, 1024, 19); x.fillRect(0, 493, 1024, 19);
    x.fillStyle = 'rgba(40,36,20,.55)'; x.fillRect(0, 0, 3, 512); x.fillRect(1021, 0, 3, 512);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
