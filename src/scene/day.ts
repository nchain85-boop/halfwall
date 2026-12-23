import * as THREE from 'three';

/** Light through the day. Hours run from 6.5 (early morning) to 24 (late night). */
export const DAY_START = 6.5;
export const DAY_END = 24;

interface Key {
  h: number; sun: string; sunI: number; sky: string; ground: string; hemi: number; env: number; bg: string; lamp: number; exp: number;
}

const KEYS: Key[] = [
  { h: 6.5,  sun: '#ffa468', sunI: 3.4, sky: '#d3d8e6', ground: '#a08d7c', hemi: 1.0,  env: 0.3,  bg: '#b9c6d6', lamp: 0,    exp: 1.0 },
  { h: 8.5,  sun: '#ffd7a2', sunI: 8.5, sky: '#e9ecef', ground: '#c0a98c', hemi: 1.02, env: 0.38, bg: '#b4cddb', lamp: 0,    exp: 1.0 },
  { h: 12.5, sun: '#fff1da', sunI: 8.6, sky: '#f1f3f3', ground: '#c9b598', hemi: 1.16, env: 0.42, bg: '#a9ccd3', lamp: 0,    exp: 1.0 },
  { h: 15.5, sun: '#ffdca6', sunI: 8.6, sky: '#eeece8', ground: '#c2a784', hemi: 1.04, env: 0.4,  bg: '#b3cbc6', lamp: 0,    exp: 1.0 },
  { h: 16.7, sun: '#ffbe78', sunI: 8.4, sky: '#e9d9c9', ground: '#b29372', hemi: 0.92, env: 0.36, bg: '#dcc597', lamp: 0,    exp: 1.0 },
  { h: 17.6, sun: '#ff944a', sunI: 8.0, sky: '#e0c4b8', ground: '#9f7a5e', hemi: 0.74, env: 0.3,  bg: '#e2a583', lamp: 0.12, exp: 1.0 },
  { h: 18.7, sun: '#ff6132', sunI: 2.4, sky: '#a58fb0', ground: '#63505a', hemi: 0.66, env: 0.22, bg: '#a87387', lamp: 0.6,  exp: 1.02 },
  { h: 19.3, sun: '#7d86c8', sunI: 0,   sky: '#7480b2', ground: '#443f58', hemi: 0.52, env: 0.17, bg: '#56527c', lamp: 1,    exp: 1.05 },
  { h: 21,   sun: '#8fa6e6', sunI: 0.5, sky: '#485a90', ground: '#2a2c44', hemi: 0.36, env: 0.11, bg: '#1f2c4a', lamp: 1,    exp: 1.08 },
  { h: 24,   sun: '#8fa6e6', sunI: 0.6, sky: '#34457a', ground: '#1f2238', hemi: 0.27, env: 0.08, bg: '#121b33', lamp: 0.9,  exp: 1.08 },
];

const parsed = KEYS.map((k) => ({ ...k, sun: new THREE.Color(k.sun), sky: new THREE.Color(k.sky), ground: new THREE.Color(k.ground), bg: new THREE.Color(k.bg) }));

export interface DayState {
  sun: THREE.Color; sunI: number; dir: THREE.Vector3; sky: THREE.Color; ground: THREE.Color;
  hemi: number; env: number; bg: THREE.Color; lamp: number; exp: number;
}

export const newDay = (): DayState => ({
  sun: new THREE.Color(), sunI: 0, dir: new THREE.Vector3(), sky: new THREE.Color(), ground: new THREE.Color(),
  hemi: 0, env: 0, bg: new THREE.Color(), lamp: 0, exp: 1,
});

const SUNSET = 19.3;

export function dayAt(h: number, o: DayState) {
  let i = 0;
  while (i < parsed.length - 2 && h > parsed[i + 1].h) i++;
  const a = parsed[i], b = parsed[i + 1];
  let t = THREE.MathUtils.clamp((h - a.h) / (b.h - a.h), 0, 1);
  t = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
  o.sun.lerpColors(a.sun, b.sun, t); o.sky.lerpColors(a.sky, b.sky, t);
  o.ground.lerpColors(a.ground, b.ground, t); o.bg.lerpColors(a.bg, b.bg, t);
  const L = THREE.MathUtils.lerp;
  o.sunI = L(a.sunI, b.sunI, t); o.hemi = L(a.hemi, b.hemi, t); o.env = L(a.env, b.env, t);
  o.lamp = L(a.lamp, b.lamp, t); o.exp = L(a.exp, b.exp, t);

  // The sun swings behind the two far walls: in through the big window in the
  // morning, round to the small one by evening. The moon takes over at zero light.
  let az: number, el: number;
  if (h < SUNSET) {
    const k = (h - 6) / (SUNSET - 6);
    az = L(-196, -76, k); el = 7 + 47 * Math.pow(Math.sin(Math.PI * k), 0.9);
  } else {
    const k = (h - SUNSET) / (24 - SUNSET);
    az = L(-172, -140, k); el = L(34, 46, k);
  }
  const A = THREE.MathUtils.degToRad(az), E = THREE.MathUtils.degToRad(el);
  o.dir.set(Math.cos(A) * Math.cos(E), Math.sin(E), Math.sin(A) * Math.cos(E));
  return o;
}
