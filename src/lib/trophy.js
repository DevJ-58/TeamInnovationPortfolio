/**
 * La scène de la victoire : le trait « ti » devenu trophée, posé sur un podium.
 * Rien ne tourbillonne autour : derrière, une rosace gravée (SVG, dans la page).
 * Ombrage en paliers (cel) : des aplats de la palette, jamais de dégradé.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector3, Color,
  TubeGeometry, CatmullRomCurve3, SphereGeometry, CylinderGeometry,
  MeshToonMaterial, DirectionalLight, AmbientLight, DataTexture, RedFormat,
  NearestFilter, SRGBColorSpace,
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
    // l'entrée : le trophée monte du podium
    this.rise += (1 - this.rise) * 0.035;
    const s = this.scroll;

    this.stage.rotation.y = t * 0.12 + P.sx * 0.35 + s * 1.6;
    this.stage.rotation.x = 0.12 - P.sy * 0.15;
    this.stage.position.y = (this.mobile ? 0.6 : 0.2) - s * 2.2;
    this.ti.position.y = -2.2 + this.rise * 2.6 + Math.sin(t * 1.2) * 0.08;
    this.ti.rotation.y = Math.sin(t * 0.7) * 0.4;
    this.ti.scale.setScalar(0.4 + this.rise * 0.6);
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
