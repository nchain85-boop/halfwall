import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { N8AOPass } from 'n8ao';
import { dayAt, newDay } from './day';
import { setAnisotropy } from './textures';

export type Quality = 'high' | 'low';

export const GROUND = -0.2;

/** Low-discrepancy sequence, so soft shadows and depth of field converge fast. */
const halton = (i: number, b: number) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); }
  return r;
};

const FULL = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/** `dim` fades a lamp out while its furniture is away. */
export interface LampRig { light: THREE.SpotLight | THREE.PointLight; intensity: number; home: THREE.Vector3; spread: number; dim: number }

/** Half the width and height the whole flat takes up in view, in metres. */
const WHOLE = { w: 5.45, h: 4.95 };

/**
 * Renderer, camera and light. While anything moves it draws one clean frame at a
 * time; once still, it averages many slightly shifted frames, which turns hard
 * shadows into soft ones and gives the shallow focus of a photographed model.
 * Then it stops drawing until something changes.
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(24, 1, 3, 40);
  readonly controls: OrbitControls;
  readonly day = newDay();
  readonly samples: number;
  hour = 8.5;
  /** Dark rooms soak up light, so they ask for a little more of it. */
  lift = 1;
  wash = 0;
  /** Pixels the menus above and below take on an upright screen. The whole flat keeps clear of them. */
  reserve = 335;
  private washes = [[-0.36, 1.75, -1.95], [0.95, 1.7, -1.95], [2.7, 1.6, -2.1]].map(([x, y, z]) => { const l = new THREE.PointLight('#ffc894', 0, 3.2, 1.6); l.position.set(x, y, z); return l; });
  /** Called every active frame; return true to keep moving. */
  onFrame: (dt: number) => boolean = () => false;
  onDay: (bg: THREE.Color) => void = () => {};
  converged = false;

  private sun = new THREE.DirectionalLight(0xffffff, 1);
  private hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  private bounce = new THREE.PointLight(0xffffff, 0, 10, 1.1);
  /** A photographer's reflector: soft light from behind the camera, by day only. */
  private fill = new THREE.DirectionalLight(0xffffff, 0);
  readonly lamps: LampRig[] = [];
  private backlit: THREE.MeshStandardMaterial[] = [];
  private glow: { m: THREE.MeshStandardMaterial; i: number }[] = [];
  private ao: any;
  private aoFrame = 0;
  private frameRT: THREE.WebGLRenderTarget;
  private accRT: THREE.WebGLRenderTarget;
  private quad: THREE.Mesh;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private blend: THREE.ShaderMaterial;
  private out: THREE.ShaderMaterial;
  private tableShade!: THREE.ShadowMaterial;
  private n = 0;
  private last = 0;
  private dirty = true;
  private raf = 0;
  private inTick = false;
  private slow = 0;
  private ratio: number;
  private fit = 1;
  private whole = 1;
  private low = 0;
  private frame: { w: number; h: number } = { ...WHOLE };
  private glide: { t: number; a: THREE.Vector3; b: THREE.Vector3; d0: number; d1: number } | null = null;

  constructor(private host: HTMLCanvasElement, readonly quality: Quality) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: host, antialias: false, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    // The walls slide down through the floor. Below the table top, nothing is drawn.
    r.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -(GROUND - 0.004))];
    setAnisotropy(r.capabilities.getMaxAnisotropy());
    this.ratio = Math.min(devicePixelRatio, quality === 'high' ? 2 : 1.25);
    this.samples = quality === 'high' ? 72 : 24;

    this.scene.background = new THREE.Color();
    this.scene.environment = this.studioEnv();

    const s = this.sun;
    s.castShadow = true;
    s.shadow.mapSize.setScalar(quality === 'high' ? 3072 : 1536);
    Object.assign(s.shadow.camera, { left: -6.4, right: 6.4, top: 5.6, bottom: -5.6, near: 2, far: 32 });
    s.shadow.bias = -0.0004; s.shadow.normalBias = 0.012; s.shadow.radius = 2.2;
    this.bounce.position.set(0, 2.1, 0.2);
    this.scene.add(s, s.target, this.hemi, this.bounce, this.fill, this.fill.target, ...this.washes);

    const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), this.tableShade = new THREE.ShadowMaterial({ opacity: 0.3, color: 0x0b1024 }));
    table.rotation.x = -Math.PI / 2;
    table.position.y = GROUND;
    table.receiveShadow = true;
    table.material.depthWrite = true;
    // Three.js counts every lamp's shadow here, even at zero brightness. The table should only see the sky.
    table.material.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', /* glsl */ `
        float getShadowMask() {
          DirectionalLightShadow d = directionalLightShadows[0];
          return receiveShadow ? getShadow(directionalShadowMap[0], d.shadowMapSize, d.shadowIntensity, d.shadowBias, d.shadowRadius, vDirectionalShadowCoord[0]) : 1.0;
        }`);
    };
    table.userData.treatAsOpaque = true;
    table.renderOrder = -1;
    this.scene.add(table);

    const c = (this.controls = new OrbitControls(this.camera, host));
    c.enableDamping = true; c.dampingFactor = 0.07; c.enablePan = false;
    c.rotateSpeed = 0.55; c.zoomSpeed = 0.6;
    c.minPolarAngle = 0.5; c.maxPolarAngle = 1.24;
    c.target.set(0, 0.4, 0);
    c.addEventListener('start', () => { this.glide = null; });
    this.camera.position.setFromSphericalCoords(1, innerWidth < innerHeight ? 0.86 : 0.98, Math.PI / 4).add(c.target);
    c.addEventListener('change', () => this.wake());

    const rt = { type: THREE.HalfFloatType, depthBuffer: false } as const;
    this.frameRT = new THREE.WebGLRenderTarget(1, 1, rt);
    this.accRT = new THREE.WebGLRenderTarget(1, 1, { ...rt, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

    this.ao = new N8AOPass(this.scene, this.camera, 1, 1);
    Object.assign(this.ao.configuration, { aoRadius: 0.55, distanceFalloff: 0.7, intensity: 2.6, gammaCorrection: false, halfRes: quality === 'low', transparencyAware: false });
    this.ao.configuration.color = new THREE.Color('#1c0f0c');
    this.ao.setQualityMode(quality === 'high' ? 'Medium' : 'Performance');
    this.ao.beautyRenderTarget.samples = 4;
    // The noise pattern has to change per frame for the average to be smooth.
    Object.defineProperty(this.ao, 'frame', { get: () => this.aoFrame % 32, set: () => {} });

    this.blend = new THREE.ShaderMaterial({
      uniforms: { t: { value: this.frameRT.texture }, a: { value: 1 } }, vertexShader: FULL,
      fragmentShader: `uniform sampler2D t; uniform float a; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(8.)), a); }`,
      transparent: true, depthTest: false, depthWrite: false, clipping: false,
    });
    this.out = new THREE.ShaderMaterial({
      uniforms: { t: { value: this.accRT.texture }, e: { value: 1 } }, vertexShader: FULL,
      // A filmic shoulder on luminance keeps saturated paint and velvet saturated.
      fragmentShader: /* glsl */ `
        uniform sampler2D t; uniform float e; varying vec2 vUv;
        float curve(float x){ x *= .78; return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); }
        void main(){
          vec3 c = texture2D(t, vUv).rgb * e;
          float l = max(max(c.r, c.g), c.b) + 1e-5;
          vec3 hue = c / l * curve(l);
          vec3 chan = vec3(curve(c.r), curve(c.g), curve(c.b));
          c = clamp(mix(hue, chan, .55), 0., 1.);
          c = mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c));
          float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          gl_FragColor = vec4(c + (n - .5) / 255., 1.);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.out);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);

    new ResizeObserver(() => this.resize()).observe(host.parentElement!);
    this.resize();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); });
  }

  /** Softboxes and a sky, only ever seen as reflections in chrome, glass and lacquer. */
  private studioEnv() {
    const s = new THREE.Scene();
    const add = (c: string, i: number, w: number, h: number, p: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
    };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, vertexShader: `varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec3 p; void main(){ float t = smoothstep(-.35,.5,p.y); gl_FragColor = vec4(mix(vec3(.16,.12,.09), vec3(.62,.7,.78), t), 1.); }`,
    })));
    add('#ffffff', 9, 7, 5, [-9, 6, -3]); add('#fff0dc', 5, 4, 6, [2, 5, -10]); add('#ffffff', 3, 9, 3, [4, 11, 4]); add('#cfe0ff', 1.6, 5, 5, [10, 3, 6]);
    const g = new THREE.PMREMGenerator(this.renderer);
    const t = g.fromScene(s, 0.02).texture;
    g.dispose();
    return t;
  }

  addLamp(rig: LampRig) {
    // Draw each shadow map once up front, so nothing changes when the lamp first comes on.
    rig.light.shadow.needsUpdate = true;
    this.lamps.push(rig); this.scene.add(rig.light);
  }
  addGlow(m: THREE.MeshStandardMaterial, i: number) { this.glow.push({ m, i }); }

  /** Cloth that light shines through, like a drawn curtain. */
  addBacklit(m: THREE.MeshStandardMaterial) { this.backlit.push(m); }

  refresh() { this.applyDay(); }

  setHour(h: number) { this.hour = h; this.applyDay(); this.wake(); }

  private applyDay() {
    const d = dayAt(this.hour, this.day);
    this.sun.color.copy(d.sun); this.sun.intensity = d.sunI;
    this.hemi.color.copy(d.sky); this.hemi.groundColor.copy(d.ground); this.hemi.intensity = d.hemi;
    this.scene.environmentIntensity = d.env;
    (this.scene.background as THREE.Color).copy(d.bg);
    // Sunlight and lamplight both warm the room once they have hit something in it.
    this.bounce.color.set('#ffb877').lerp(d.sun, 0.35);
    this.bounce.intensity = (d.sunI * 0.2 + d.lamp * 1.5) * this.lift;
    for (const l of this.washes) l.intensity = this.wash * d.lamp;
    for (const l of this.lamps) {
      l.light.intensity = l.intensity * d.lamp * l.dim;
      l.light.shadow.autoUpdate = d.lamp > 0.001;
    }
    this.fill.color.copy(d.sky).lerp(d.sun, 0.25);
    this.fill.intensity = 0.12 + Math.min(1.5, d.sunI * 0.19);
    for (const m of this.backlit) { m.emissive.copy(d.sun); m.emissiveIntensity = d.sunI * 0.036; }
    for (const g of this.glow) g.m.emissiveIntensity = g.i * d.lamp;
    this.tableShade.opacity = 0.05 + 0.27 * Math.min(1, d.sunI / 4);
    this.out.uniforms.e.value = d.exp;
    this.onDay(d.bg);
  }

  /** How far back the eye must stand for something this size to fit. */
  private fitOf(f: { w: number; h: number }) {
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), a = this.camera.aspect, h = this.host.clientHeight || 1;
    const tall = f.w === WHOLE.w && a < 1 && this.reserve ? (0.83 * h) / Math.max(150, h - this.reserve) : 1;
    return Math.max((f.h * Math.max(1 + this.low * 1.6, tall)) / t, f.w / (t * a));
  }

  private resize() {
    const p = this.host.parentElement!, w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    const W = Math.floor(w * this.ratio), H = Math.floor(h * this.ratio);
    this.frameRT.setSize(W, H); this.accRT.setSize(W, H); this.ao.setSize(W, H);
    this.camera.aspect = w / h;
    // Pull back until the flat fits, whichever way the screen is turned.
    // On a short, wide screen the slider takes a bigger share of the height.
    const low = (this.low = Math.max(0, 100 / h - 0.12));
    const fit = this.fitOf(this.frame), whole = (this.whole = this.fitOf(WHOLE));
    const off = this.camera.position.clone().sub(this.controls.target);
    off.setLength(off.length() * (fit / this.fit));
    this.camera.position.copy(this.controls.target).add(off);
    this.fit = fit;
    this.controls.minDistance = whole * 0.2; this.controls.maxDistance = whole * 1.25;
    this.camera.near = whole * 0.08; this.camera.far = whole * 3;
    // Leave room for the time slider underneath.
    this.camera.setViewOffset(w, h, 0, h * (0.05 + low * 0.52), w, h);
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  /** True once the flat has come up far enough to pass under the labels. */
  get close() { return this.camera.position.distanceTo(this.controls.target) < this.whole * 0.94; }

  /** How far away the eye is, compared with the normal distance for this view. */
  get view() {
    const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    return { az: THREE.MathUtils.radToDeg(s.theta), pol: THREE.MathUtils.radToDeg(s.phi), zoom: this.glide ? 1 : s.radius / this.fit };
  }
  set view(v: { az: number; pol: number; zoom: number }) {
    this.camera.position.setFromSphericalCoords(this.fit * v.zoom, THREE.MathUtils.degToRad(v.pol), THREE.MathUtils.degToRad(v.az)).add(this.controls.target);
    this.wake();
  }

  /** A small picture of what is on screen now. */
  snapshot(width = 480) {
    this.n = 0; this.draw(false);
    const c = document.createElement('canvas'), s = this.host, x = () => c.getContext('2d')!;
    c.width = width; c.height = Math.round(width / 1.34);
    // On an upright screen the flat is taller than the picture, so keep it whole and carry the table colour out to the sides.
    const high = Math.min(s.height, s.width * (s.height > s.width ? 0.96 : 1 / 1.34)), wide = Math.min(s.width, high * 1.34), w = (wide * c.height) / high;
    x().drawImage(s, 2, s.height * 0.2, 1, 1, 0, 0, c.width, c.height);
    x().drawImage(s, (s.width - wide) / 2, (s.height - high) * (s.height > s.width ? 0.4 : 0.5), wide, high, (c.width - w) / 2, 0, w, c.height);
    this.wake();
    return c.toDataURL('image/jpeg', 0.72);
  }

  /** Glide in to one room, or back out to the whole flat. */
  focus(at: THREE.Vector3 | null, size: { w: number; h: number } | null, instant: boolean) {
    this.frame = size ?? { ...WHOLE };
    const c = this.controls, d1 = (this.fit = this.fitOf(this.frame));
    this.glide = { t: instant ? 1 : 0, a: c.target.clone(), b: at?.clone() ?? new THREE.Vector3(0, 0.4, 0), d0: this.camera.position.distanceTo(c.target), d1 };
    this.wake();
  }

  private stepGlide(dt: number) {
    const g = this.glide;
    if (!g) return false;
    g.t = Math.min(1, g.t + dt / 1.2);
    const e = g.t < 0.5 ? 8 * g.t ** 4 : 1 - (-2 * g.t + 2) ** 4 / 2, c = this.controls;
    const off = this.camera.position.clone().sub(c.target).setLength(THREE.MathUtils.lerp(g.d0, g.d1, e));
    c.target.lerpVectors(g.a, g.b, e);
    this.camera.position.copy(c.target).add(off);
    if (g.t >= 1) this.glide = null;
    return true;
  }

  /** Build shaders for something before it is shown, so showing it never stutters. */
  prepare(o: THREE.Object3D) {
    this.renderer.compile(o, this.camera, this.scene);
    const seen = new Set<THREE.Texture>();
    o.traverse((c) => {
      const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      for (const t of [m?.map, m?.bumpMap]) if (t && !seen.has(t)) { seen.add(t); this.renderer.initTexture(t); }
    });
    // One tiny hidden picture sends the shapes and shadow shaders across too.
    const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    this.renderer.setRenderTarget(rt); this.renderer.render(this.scene, this.camera); this.renderer.setRenderTarget(null);
    rt.dispose();
    this.refresh();
  }

  wake() {
    this.dirty = true;
    this.converged = false;
    // Inside a frame, the frame itself decides whether another one follows.
    if (!this.raf && !this.inTick) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
  }

  private tick = (now: number) => {
    this.raf = 0;
    this.inTick = true;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    if (this.dirty && this.n === 0) this.pace(now - this.last);
    this.last = now;
    // Anything changed since the last frame means starting the averaging again.
    const poked = this.dirty;
    this.dirty = false;
    const gliding = this.stepGlide(dt);
    const moving = this.onFrame(dt) || gliding;
    this.controls.update();
    this.inTick = false;
    if (moving || poked || this.dirty) { this.n = 0; this.draw(false); this.raf = requestAnimationFrame(this.tick); return; }
    this.draw(true);
    if (this.n < this.samples) this.raf = requestAnimationFrame(this.tick);
    else this.converged = true;
  };

  /** If frames keep arriving late while moving, lower the resolution a step. */
  private pace(ms: number) {
    this.slow = ms > 30 && ms < 400 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 24 && this.ratio > 0.8) { this.slow = 0; this.ratio = Math.max(0.8, this.ratio * 0.8); this.resize(); }
  }

  private blit(m: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    const auto = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.quad.material = m;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCam);
    this.renderer.autoClear = auto;
  }

  private draw(still: boolean) {
    const cam = this.camera, i = this.n, d = this.day.dir;
    const home = cam.position.clone(), quat = cam.quaternion.clone();
    this.sun.position.copy(d).multiplyScalar(16);
    for (const l of this.lamps) l.light.position.copy(l.home);
    this.fill.position.copy(cam.position).setY(cam.position.y * 0.55);
    this.aoFrame = still ? i : 0;

    if (still && i > 0) {
      const u = halton(i, 2), v = halton(i, 3), a = u * Math.PI * 2, r = Math.sqrt(v);
      const side = new THREE.Vector3(d.z, 0, -d.x).normalize(), up = new THREE.Vector3().crossVectors(d, side);
      const size = 0.19 * r;
      this.sun.position.addScaledVector(side, Math.cos(a) * size).addScaledVector(up, Math.sin(a) * size);
      const w = halton(i, 5);
      for (const l of this.lamps) l.light.position.add(new THREE.Vector3(Math.cos(a) * r, (w - 0.5) * 1.2, Math.sin(a) * r).multiplyScalar(l.spread));
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(quat), top = new THREE.Vector3(0, 1, 0).applyQuaternion(quat);
      const b = halton(i, 7) * Math.PI * 2, q = Math.sqrt(halton(i, 11)) * 0.0026 * cam.position.distanceTo(this.controls.target);
      cam.position.addScaledVector(right, Math.cos(b) * q).addScaledVector(top, Math.sin(b) * q);
      cam.lookAt(this.controls.target);
      const view = cam.view!;
      const ox = view.offsetX, oy = view.offsetY;
      view.offsetX += (halton(i, 13) - 0.5) / this.ratio; view.offsetY += (halton(i, 17) - 0.5) / this.ratio;
      cam.updateProjectionMatrix();
      view.offsetX = ox; view.offsetY = oy;
    }

    this.ao.render(this.renderer, this.frameRT, null, 0, false);
    this.blend.uniforms.a.value = still ? 1 / (i + 1) : 1;
    this.blit(this.blend, this.accRT);
    this.blit(this.out, null);

    cam.position.copy(home); cam.quaternion.copy(quat); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (still) this.n++;
  }
}
