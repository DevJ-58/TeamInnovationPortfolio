/**
 * La scène de la victoire : le trait « ti » devenu trophée, posé sur un podium,
 * des rubans qui tournent autour et des pièces qui flottent.
 * Ombrage en paliers (cel) : des aplats de la palette, jamais de dégradé.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector3, Color,
  TubeGeometry, CatmullRomCurve3, SphereGeometry, CylinderGeometry, BufferGeometry, BufferAttribute,
  MeshToonMaterial, MeshBasicMaterial, DirectionalLight, AmbientLight, DataTexture, RedFormat,
  NearestFilter, DoubleSide, SRGBColorSpace,
} from 'three';

const ARDOISE = '#1C2430', PIERRE = '#E9EAE6', VIOLET = '#7B61FF';

// Trois paliers de lumière, nets : l'objet a du volume sans aucun dégradé
function steps() {
  const t = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter;
  t.needsUpdate = true;
  return t;
}

function buildTi(mat, dotMat) {
  const g = new Group();
  const S = 1 / 40;
  const v = (x, y) => new Vector3((x - 136) * S, -(y - 110) * S, 0);
  const pts = [];
  for (let y = 40; y <= 164; y += 4) pts.push(v(96, y));
  for (let a = 180; a >= 0; a -= 6) { const r = (a * Math.PI) / 180; pts.push(v(136 + 40 * Math.cos(r), 164 + 40 * Math.sin(r))); }
  for (let y = 160; y >= 96; y -= 4) pts.push(v(176, y));
  const rad = 15 * S;
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 260, rad, 28, false), mat));
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([v(60, 96), v(98, 96), v(136, 96)]), 30, rad, 28, false), mat));
  const cap = new SphereGeometry(rad, 28, 14);
  [v(96, 40), v(176, 96), v(60, 96), v(136, 96)].forEach((p) => { const m = new Mesh(cap, mat); m.position.copy(p); g.add(m); });
  const dot = new Mesh(new SphereGeometry(19 * S, 40, 20), dotMat);
  dot.position.copy(v(176, 48));
  g.add(dot);
  return g;
}

/* Un ruban : une bande plate qui s'enroule autour du trophée */
class Ribbon {
  constructor(mat, o) {
    this.o = o;
    this.n = 140;
    const pos = new Float32Array(this.n * 2 * 3);
    const idx = [];
    for (let i = 0; i < this.n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.geo = new BufferGeometry();
    this.geo.setAttribute('position', new BufferAttribute(pos, 3));
    this.geo.setIndex(idx);
    this.mesh = new Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
  }
  update(t, reveal) {
    const { r, h, turns, w, speed, y0, phase, tilt } = this.o;
    const p = this.geo.attributes.position.array;
    const len = Math.max(0.001, reveal);
    for (let i = 0; i < this.n; i++) {
      const u = (i / (this.n - 1)) * len;
      const a = phase + u * Math.PI * 2 * turns + t * speed;
      const rr = r + Math.sin(u * 7 + t * 0.8 + phase) * 0.18;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const y = y0 + (u - 0.5) * h + Math.sin(a * 0.5 + t) * 0.12 + x * tilt;
      const tw = Math.sin(u * 5 + t * 0.6 + phase) * 0.6;
      const k = i * 6;
      p[k] = x; p[k + 1] = y + w * Math.cos(tw); p[k + 2] = z + w * Math.sin(tw) * 0.5;
      p[k + 3] = x; p[k + 4] = y - w * Math.cos(tw); p[k + 5] = z - w * Math.sin(tw) * 0.5;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
  }
}

export class Trophy {
  constructor(canvas) {
    this.canvas = canvas;
    this.mobile = matchMedia('(max-width: 800px)').matches;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.scroll = 0;
    this.reveal = 0;
    this.rise = 0;
    const r = (this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true }));
    r.setPixelRatio(Math.min(devicePixelRatio, this.mobile ? 1.5 : 2));
    r.outputColorSpace = SRGBColorSpace;
    r.setClearColor(0x000000, 0);
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(this.mobile ? 48 : 36, 1, 0.1, 100);
    this.camera.position.set(0, 0.6, this.mobile ? 19 : 15);

    const grad = steps();
    const toon = (c) => new MeshToonMaterial({ color: new Color(c), gradientMap: grad });
    this.scene.add(new AmbientLight(0xffffff, 1.1));
    const sun = new DirectionalLight(0xffffff, 1.6);
    sun.position.set(3, 5, 6);
    this.scene.add(sun);

    // Le podium : trois disques empilés
    this.stage = new Group();
    const base = new Mesh(new CylinderGeometry(2.3, 2.3, 0.5, 72), toon(ARDOISE));
    const mid = new Mesh(new CylinderGeometry(1.75, 1.75, 0.45, 72), toon(PIERRE));
    const top = new Mesh(new CylinderGeometry(1.3, 1.3, 0.35, 72), toon(ARDOISE));
    base.position.y = -2.6; mid.position.y = -2.12; top.position.y = -1.72;
    this.stage.add(base, mid, top);

    // Le trophée : le trait « ti »
    this.ti = buildTi(toon(PIERRE), toon(ARDOISE));
    this.ti.position.y = 0.4;
    this.stage.add(this.ti);

    // Rubans
    this.ribbons = [
      { r: 2.6, h: 4.2, turns: 1.4, w: 0.16, speed: 0.35, y0: 0.1, phase: 0, tilt: 0.12, c: PIERRE },
      { r: 3.1, h: 3.4, turns: 1.1, w: 0.1, speed: -0.28, y0: -0.3, phase: 2.1, tilt: -0.18, c: ARDOISE },
      { r: 3.6, h: 5, turns: 0.9, w: 0.22, speed: 0.2, y0: 0.4, phase: 4.2, tilt: 0.08, c: PIERRE },
      { r: 2.9, h: 2.6, turns: 1.6, w: 0.07, speed: 0.45, y0: 0.8, phase: 1.1, tilt: -0.1, c: ARDOISE },
    ].map((o) => {
      const rib = new Ribbon(new MeshToonMaterial({ color: new Color(o.c), gradientMap: grad, side: DoubleSide }), o);
      this.stage.add(rib.mesh);
      return rib;
    });

    // Pièces qui flottent (le prix)
    this.coins = new Group();
    const coinGeo = new CylinderGeometry(0.32, 0.32, 0.07, 40);
    const coinMat = toon(PIERRE), coinEdge = new MeshBasicMaterial({ color: ARDOISE });
    for (let i = 0; i < (this.mobile ? 7 : 12); i++) {
      const c = new Mesh(coinGeo, i % 4 === 0 ? coinEdge : coinMat);
      const a = (i / 12) * Math.PI * 2;
      c.userData = { a, r: 4.2 + (i % 3) * 0.9, y: -1.5 + ((i * 37) % 10) * 0.45, s: 0.4 + (i % 5) * 0.12, spin: 0.6 + (i % 4) * 0.4 };
      this.coins.add(c);
    }
    this.stage.add(this.coins);
    this.scene.add(this.stage);

    this.resize();
    this._resize = () => this.resize();
    addEventListener('resize', this._resize);
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setPointer(x, y) { this.pointer.x = x; this.pointer.y = y; }
  setScroll(p) { this.scroll = p; }

  start() {
    if (this.running) return;
    this.running = true;
    this.t0 = performance.now();
    const loop = () => {
      if (!this.running) return;
      if (!document.hidden) this.frame();
      this.raf = requestAnimationFrame(loop);
    };
    loop();
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  frame() {
    const t = (performance.now() - this.t0) / 1000;
    const P = this.pointer;
    P.sx += (P.x - P.sx) * 0.05; P.sy += (P.y - P.sy) * 0.05;
    // l'entrée : le trophée monte du podium, les rubans se déroulent
    this.rise += (1 - this.rise) * 0.035;
    this.reveal += (1 - this.reveal) * 0.02;
    const s = this.scroll;

    this.stage.rotation.y = t * 0.25 + P.sx * 0.5 + s * 2.4;
    this.stage.rotation.x = 0.12 - P.sy * 0.15;
    this.stage.position.y = (this.mobile ? 0.6 : 0.2) - s * 2.2;
    this.ti.position.y = -2.2 + this.rise * 2.6 + Math.sin(t * 1.2) * 0.08;
    this.ti.rotation.y = Math.sin(t * 0.7) * 0.4;
    this.ti.scale.setScalar(0.4 + this.rise * 0.6);
    this.ribbons.forEach((r) => r.update(t, this.reveal));
    this.coins.children.forEach((c) => {
      const u = c.userData;
      const a = u.a + t * 0.15 * u.s;
      c.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * u.s + u.a) * 0.4 + s * 3 * u.s, Math.sin(a) * u.r);
      c.rotation.set(t * u.spin, t * u.spin * 0.7, 0.4);
      c.scale.setScalar(this.reveal);
    });
    this.camera.position.z = (this.mobile ? 19 : 15) - s * 4;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    removeEventListener('resize', this._resize);
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    this.renderer.dispose();
  }
}
