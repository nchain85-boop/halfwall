import * as THREE from 'three';
import { SLOTS, cat, tex, type Look, type SlotId, type StyleId } from '../furniture/common';
import { setOf, type Items } from '../catalog';
import { wood } from './textures';
import { buildBase, buildShell, type RoomId, type Shell } from './shell';
import type { Stage } from './stage';
import type { Piece, P3 } from './kit';

/** Where each piece stands: x, z and the way it faces. */
export const PLACES: Record<SlotId, [number, number, number]> = {
  rug: [-1.54, 1.56, 0], sofa: [-1.62, -0.06, 0], armchair: [0.02, 1.9, -Math.PI / 2 + 0.3], table: [-1.54, 1.52, 0], media: [-3.55, 1.6, Math.PI / 2],
  lamp: [-2.94, -0.3, 0], plant: [-3.4, -0.18, 0],
  bed: [-2.7, -2.2, Math.PI / 2], bedside: [-3.56, -1.02, Math.PI / 2], wardrobe: [-0.36, -2.99, 0],
  kitchen: [2.45, -2.99, 0], dining: [2.35, -1.62, 0],
  desk: [2.24, -0.23, 0], chair: [2.2, 0.36, Math.PI - 0.3], shelf: [3.35, -0.34, 0],
};

/** One thing standing on the floor. It leaves and arrives through the floor, as the walls do. */
class Prop {
  k = 1; private jump = 0; private high = 0.05; private from = 1; private to = 1; private t = 0; private wait = 0; private dur = 1;
  readonly depth: number;
  constructor(readonly group: THREE.Group, readonly y: number, readonly order: number, readonly light?: Piece['light']) {
    const b = new THREE.Box3().setFromObject(group);
    this.depth = b.max.y - group.position.y + y + 0.06;
    this.place();
  }
  go(to: number, wait: number, dur: number, instant: boolean) {
    if (instant) { this.k = this.from = this.to = to; this.t = 1; this.place(); return; }
    if (to === this.to) return;
    this.from = this.k; this.to = to; this.t = 0; this.wait = wait; this.dur = dur;
  }
  step(dt: number) {
    if (this.k === this.to) {
      if (!this.jump) return false;
      this.jump = Math.max(0, this.jump - dt / 0.32); this.place();
      return true;
    }
    this.wait -= dt;
    if (this.wait > 0) return true;
    this.t = Math.min(1, this.t + dt / this.dur);
    const e = this.to ? this.t ** 3 : 1 - (1 - this.t) ** 4;
    this.k = this.t >= 1 ? this.to : THREE.MathUtils.lerp(this.from, this.to, e);
    this.place();
    return true;
  }
  /** A small hop, to show which piece was picked. */
  hop(high = 0.05) { this.jump = 1; this.high = high; }
  private place() { this.group.position.y = this.y - this.k * this.depth + Math.sin(this.jump * Math.PI) * this.high; this.group.visible = this.k < 1; }
}

interface Built { look: Look; shell: Shell; props: Map<string, Prop>; gone: number; fade: number }

const LIGHTS = ['lamp', 'pendant', 'media', 'bedside', 'desk'] as const;

/** The flat, its four styles, and the changes between them. */
export class Flat {
  readonly group = new THREE.Group();
  readonly built = new Map<StyleId, Built>();
  style: StyleId | null = null;
  room: RoomId | null = null;
  /** Which style each piece comes from. Any piece can stand in any style's rooms. */
  items: Items = setOf('retro');
  private rugCat: Prop;
  /** Whose lamp each real light is standing in for. */
  private lit: (StyleId | null)[] = LIGHTS.map(() => null);
  private shellGoal = new Map<StyleId, { to: number; wait: number }>();
  private first = true;

  constructor(private stage: Stage, private makers: Record<StyleId, () => Look>) {
    this.group.add(buildBase(tex(wood('#e2c79c', '#c49f6c', 21), 0.4, { roughness: 0.55 })));
    const c = cat().build('cat');
    c.position.set(-2.4, 0.035, 2.1); c.rotation.y = 0.5; c.scale.setScalar(1.2);
    this.group.add(c); c.updateMatrixWorld(true);
    this.rugCat = new Prop(c, 0.035, 0.4);
    stage.scene.add(this.group);
    const high = stage.quality === 'high';
    for (const id of LIGHTS) {
      const spot = id === 'lamp' || id === 'pendant';
      const light = spot ? new THREE.SpotLight('#ffbe7a', 0, 7, 1.18, 0.75, 2) : new THREE.PointLight('#ff9a50', 0, 3.4, 2);
      if (light instanceof THREE.SpotLight) {
        this.group.add(light.target);
        light.castShadow = high; light.shadow.mapSize.setScalar(1024);
        light.shadow.bias = -0.0006; light.shadow.normalBias = 0.015; light.shadow.radius = 3; light.shadow.camera.near = 0.12;
      }
      stage.addLamp({ light, intensity: 0, home: new THREE.Vector3(0, 1, 0), spread: 0.06, dim: 0 });
    }
  }

  build(id: StyleId) {
    const had = this.built.get(id);
    if (had) return had;
    const look = this.makers[id](), shell = buildShell(look.shell), props = new Map<string, Prop>();
    const add = (key: string, p: Piece, at: P3, ry: number, scale = 1) => {
      const g = p.build(key);
      g.position.set(...at); g.rotation.y = ry; g.scale.setScalar(scale);
      this.group.add(g);
      g.updateMatrixWorld(true);
      // Changes sweep across the flat from the window side.
      props.set(key, new Prop(g, at[1], (at[0] + 3.8) / 7.6 * 0.6 + (at[2] + 3.3) / 6.6 * 0.4, p.light));
    };
    for (const s of SLOTS) { const [x, z, ry] = PLACES[s]; add(s, look.items[s](), [x, 0.002, z], ry); }
    for (const d of look.decor) add('decor-' + d.id, d.make(), [d.at[0], d.at[1] + 0.002, d.at[2]], d.ry ?? 0);
    add('cat', cat(), look.cat.at, look.cat.ry, 1.2);
    for (const h of look.hung) {
      const p = h.make(), g = p.build('hung');
      g.position.set(...h.at);
      shell.walls[h.wall].upper.add(g);
      if (p.light) g.userData.light = p.light;
    }
    this.group.add(shell.group);
    for (const [m, i] of look.glow) this.stage.addGlow(m, i);
    for (const m of look.backlit) this.stage.addBacklit(m);
    const b: Built = { look, shell, props, gone: 1, fade: 0 };
    this.built.set(id, b);
    this.shells(b, 0, true);
    for (const p of props.values()) p.group.visible = true;
    this.stage.prepare(this.group);
    for (const p of props.values()) p.group.visible = false;
    shell.group.visible = false;
    return b;
  }

  /** Should this piece be standing in the flat right now? */
  private wanted(k: StyleId, name: string) {
    if (name in this.items) return this.items[name as SlotId] === k;
    const on = this.built.get(k)!.look.cat.on;
    return k === this.style && !(name === 'cat' && on && this.items[on] !== k);
  }

  /** Change the walls and floors, any of the furniture, or both. */
  set(style: StyleId, items: Items, instant = false) {
    const rooms = style !== this.style;
    this.build(style);
    for (const s of SLOTS) this.build(items[s]);
    this.style = style; this.items = { ...items };
    const go = (p: Prop, here: boolean) => {
      // A whole new style sweeps across the flat; a single swap answers at once.
      if (rooms) p.go(here ? 0 : 1, here ? 0.62 + p.order * 0.75 : p.order * 0.4, here ? 1.05 : 0.5, instant);
      else p.go(here ? 0 : 1, here ? 0.22 : 0, here ? 0.85 : 0.36, instant);
    };
    for (const [k, b] of this.built) {
      if (rooms) {
        const here = k === style;
        this.shellGoal.set(k, { to: here ? 0 : 1, wait: here ? 0.55 : 0 });
        if (here) b.shell.group.visible = true;
        if (instant) { b.gone = here ? 0 : 1; b.fade = here ? 1 : 0; b.shell.group.visible = here; }
      }
      for (const [n, p] of b.props) go(p, this.wanted(k, n));
    }
    const bed = this.built.get(style)!.look.cat.on;
    go(this.rugCat, !!bed && items[bed] !== style);
    if (instant) this.lit.fill(null);
    this.light();
    this.stage.wake();
  }

  piece(slot: SlotId) { return this.built.get(this.items[slot])!.props.get(slot)!; }

  /** The piece under the pointer, if there is one. */
  pick(ray: THREE.Raycaster): SlotId | null {
    let best: SlotId | null = null, near = Infinity;
    for (const s of SLOTS) {
      const p = this.piece(s);
      if (p.k > 0.05) continue;
      const hit = ray.intersectObject(p.group, true)[0];
      if (hit && hit.distance < near) { near = hit.distance; best = s; }
    }
    return best;
  }

  /** How bright a lamp may be while its furniture comes and goes. */
  private glowOf(id: (typeof LIGHTS)[number], k: StyleId) {
    const b = this.built.get(k)!, w = b.shell.walls.back;
    return Math.max(0, 1 - (id === 'pendant' ? w.k + (1 - w.k) * b.gone : b.props.get(id)!.k) * 2.5);
  }

  /** Hand each real light to the lamp that is standing there, once the old one has gone dark. */
  private light() {
    let changed = false;
    LIGHTS.forEach((id, i) => {
      const want = id === 'pendant' ? this.style! : this.items[id], rig = this.stage.lamps[i], now = this.lit[i];
      if (now !== want && (!now || this.glowOf(id, now) === 0)) { this.lit[i] = want; this.aim(i, want); changed = true; }
      const dim = this.glowOf(id, this.lit[i]!);
      if (Math.abs(rig.dim - dim) > 1e-4) { rig.dim = dim; changed = true; }
    });
    return changed;
  }

  private aim(i: number, k: StyleId) {
    const id = LIGHTS[i], b = this.built.get(k)!, rig = this.stage.lamps[i], at = new THREE.Vector3();
    let l: Piece['light'];
    if (id === 'pendant') {
      const g = b.shell.walls.back.upper.children.find((c) => c.userData.light);
      l = g?.userData.light;
      if (g && l) at.set(...l.pos).add(g.position).add(b.shell.walls.back.group.position);
    } else {
      l = b.props.get(id)!.light;
      const [x, z, ry] = PLACES[id];
      if (l) at.set(...l.pos).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
    }
    rig.intensity = l?.power ?? 0;
    if (!l) return;
    rig.light.color.set(l.color); rig.home.copy(at);
    if (rig.light instanceof THREE.SpotLight) rig.light.target.position.set(at.x, 0, at.z);
  }

  private shells(b: Built, dt: number, instant = false) {
    let busy = false;
    const dir = this.stage.camera.position.clone().sub(this.stage.controls.target).setY(0).normalize();
    for (const w of Object.values(b.shell.walls)) { w.gone = b.gone; w.aim(dir, this.room); if (w.step(dt, instant)) busy = true; }
    return busy;
  }

  step(dt: number, calm: boolean) {
    let busy = false;
    for (const [id, b] of this.built) {
      const g = this.shellGoal.get(id);
      if (g && (b.gone !== g.to || b.fade !== 1 - g.to)) {
        g.wait -= dt;
        if (g.wait <= 0 || calm) {
          const v = calm ? 1 : dt / 0.95;
          b.gone = g.to ? Math.min(1, b.gone + v * 1.6) : Math.max(0, b.gone - v);
          b.fade = g.to ? Math.max(0, b.fade - v * 0.5) : Math.min(1, b.fade + v);
        }
        busy = true;
      }
      for (const [n, p] of b.props) { if (calm) p.go(this.wanted(id, n) ? 0 : 1, 0, 1, true); else if (p.step(dt)) busy = true; }
      const here = id === this.style;
      b.shell.group.visible = here || b.gone < 1 || b.fade > 0;
      if (!b.shell.group.visible) continue;
      const smooth = b.gone, eased = smooth * smooth * (3 - 2 * smooth), keep = b.gone;
      b.gone = eased;
      if (this.shells(b, dt, calm || this.first)) busy = true;
      b.gone = keep;
      // The new floor fades in on top; the old one stays whole underneath until it is covered.
      b.shell.floors.forEach((f) => { (f.material as THREE.Material).opacity = here ? b.fade : b.fade > 0 ? 1 : 0; f.position.y = here ? 0.0012 : 0; f.renderOrder = here ? -0.4 : -0.5; f.castShadow = false; });
    }
    if (this.rugCat.step(dt)) busy = true;
    this.first = false;
    // Lamps come on with the furniture that carries them.
    const b = this.style && this.built.get(this.style);
    if (b) {
      let changed = this.light();
      const lift = this.stage.lift + (b.look.lift - this.stage.lift) * (calm || dt === 0 ? 1 : 1 - Math.exp(-dt * 3));
      const w = b.look.wash ?? 0, wash = this.stage.wash + (w - this.stage.wash) * (calm || dt === 0 ? 1 : 1 - Math.exp(-dt * 3));
      if (Math.abs(wash - this.stage.wash) > 1e-3) { this.stage.wash = wash; changed = true; busy = true; }
      if (Math.abs(lift - this.stage.lift) > 1e-3) { this.stage.lift = lift; changed = true; busy = true; }
      if (changed) this.stage.refresh();
    }
    return busy;
  }
}
