import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { SlotId, StyleId } from '../catalog';
import type { Flat } from '../scene/flat';
import type { Stage } from '../scene/stage';

/** Photographs one piece on a clear background. Used by scripts/thumbs.mjs, never shipped. */
export function shoot(_: Stage, flat: Flat, slot: SlotId, style: StyleId, r: { gl?: THREE.WebGLRenderer; env?: THREE.Texture }) {
  const W = 320, H = 240;
  const gl = (r.gl ??= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
  gl.setSize(W * 2, H * 2, false); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = style === 'dark' ? 1.35 : style === 'cream' ? 0.95 : 1.1;
  gl.shadowMap.enabled = true;
  r.env ??= new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
  const g = flat.build(style).props.get(slot)!.group.clone(true);
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true;
  if (slot === 'lamp') g.rotation.y = style === 'retro' ? 0.85 : 0.4;
  // Thin chrome vanishes against a pale card, so it is photographed darker than it stands in the flat.
  if (slot === 'lamp' && style === 'retro') g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m?.metalness > 0.5) { const d = m.clone(); d.color.set('#5b6168'); d.metalness = 0.35; (o as THREE.Mesh).material = d; } });
  const s = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff1dc', 3.2), cam = new THREE.PerspectiveCamera(16, W / H, 0.1, 100);
  const fill = new THREE.DirectionalLight('#dfe9ff', 0.8); fill.position.set(4, 3, 5);
  s.add(g, new THREE.HemisphereLight('#ffffff', '#b9a893', 1.0), sun, sun.target, fill);
  s.environment = r.env; s.environmentIntensity = 0.55;
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3());
  sun.position.set(-3, 6, 4).add(c); sun.target.position.copy(c); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 14 });
  const dir = new THREE.Vector3(0.62, slot === 'rug' ? 1.1 : 0.5, 1).normalize();
  // Fit the eight corners of the box exactly.
  cam.position.copy(c).addScaledVector(dir, 12); cam.lookAt(c); cam.updateMatrixWorld();
  const q = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse));
  const x = q.map((v) => v.x), y = q.map((v) => v.y), cx = (Math.max(...x) + Math.min(...x)) / 2, cy = (Math.max(...y) + Math.min(...y)) / 2;
  const half = Math.max((Math.max(...y) - Math.min(...y)) / 2, (Math.max(...x) - Math.min(...x)) / 2 / (W / H)) * (slot === 'lamp' && style === 'retro' ? 0.7 : 1.06);
  cam.translateX(cx); cam.translateY(cy); cam.translateZ(half / Math.tan(THREE.MathUtils.degToRad(8)) - 12 + 0.8);
  gl.render(s, cam);
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const x2 = out.getContext('2d')!; x2.imageSmoothingQuality = 'high'; x2.drawImage(gl.domElement, 0, 0, W, H);
  return out.toDataURL('image/webp', 0.84);
}
