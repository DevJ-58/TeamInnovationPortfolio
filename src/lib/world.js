/**
 * Le monde 3D du hero.
 * - Le trait « ti » en volume (violet), que la caméra traverse.
 * - Un couloir de fragments : mots, membres, hackathons, code, projets.
 * - Le défilement fait avancer la caméra jusqu'au portail.
 * Tout est en aplats de la palette : aucun dégradé, aucune lumière.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Fog, Color, Group, Mesh, Vector2, Vector3,
  PlaneGeometry, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, TubeGeometry,
  CatmullRomCurve3, SphereGeometry, RingGeometry, Raycaster, DoubleSide, LinearFilter,
} from 'three';
import { photo } from '../data/photos';

const PAL = {
  dark: { bg: '#1C2430', fg: '#E9EAE6', accent: '#7B61FF', panel: '#E9EAE6', ink: '#1C2430', line: 'rgba(233,234,230,0.55)' },
  light: { bg: '#E9EAE6', fg: '#1C2430', accent: '#7B61FF', panel: '#1C2430', ink: '#E9EAE6', line: 'rgba(28,36,48,0.5)' },
};
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const BODY = '"Inter Variable", system-ui, sans-serif';

/* ---------- Contenu des fragments ---------- */
const FRAGMENTS = [
  { k: 'word', t: 'Idée', s: '01 · le début' },
  { k: 'member', id: 'mickael', t: 'Mickael', s: 'Lead · DevOps' },
  { k: 'code', t: "const idee = 'réelle';" },
  { k: 'event', t: 'Abihack', s: 'Abidjan · 2025' },
  { k: 'word', t: 'Prototype', s: '48 heures' },
  { k: 'member', id: 'frejus', t: 'Frejus', s: 'Frontend · Design' },
  { k: 'word', t: 'Code', s: 'chaque nuit' },
  { k: 'win', t: 'Aduti', s: 'Vainqueurs · 2026' },
  { k: 'member', id: 'jemima', t: 'Jemima', s: 'Backend' },
  { k: 'code', t: 'git push origin main' },
  { k: 'word', t: 'IA', s: 'au service du réel' },
  { k: 'event', t: 'Vibeathon', s: 'Abidjan · 2026' },
  { k: 'member', id: 'david', t: 'David', s: 'Backend · Données' },
  { k: 'word', t: 'Pitch', s: '5 minutes' },
  { k: 'project', t: 'SanteAI', s: 'Projet' },
  { k: 'member', id: 'samuela', t: 'Samuela', s: 'Backend · IA' },
  { k: 'code', t: 'while (!gagne) essayer();' },
  { k: 'event', t: 'Clapay', s: 'Hackathon' },
  { k: 'word', t: 'Design', s: 'le détail' },
  { k: 'word', t: 'Produit', s: 'pour de vrai' },
  { k: 'code', t: 'npm run build' },
  { k: 'word', t: 'Équipe', s: 'cinq' },
  { k: 'word', t: 'Itérer', s: 'encore' },
];

const SIZE = { word: [5.2, 3], member: [3, 4.3], code: [5.6, 1.1], event: [4.4, 2.9], win: [4.8, 3.2], project: [4.6, 2.9] };

/* Les portraits des cartes « membre » : chargés une fois, dessinés dès qu'ils sont prêts */
const PORTRAITS = {};
function loadPortraits() {
  return Promise.all(FRAGMENTS.filter((f) => f.id).map((f) => new Promise((res) => {
    if (PORTRAITS[f.id]) return res();
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { PORTRAITS[f.id] = img; res(); };
    img.onerror = () => res();
    img.src = photo(f.id, 'n');
  })));
}

/* Aléatoire reproductible */
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* Dessine un fragment sur un canvas (aplats uniquement) */
function drawFragment(f, pal) {
  const [w, h] = SIZE[f.k];
  const W = 1024, H = Math.round((W * h) / w);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const pad = W * 0.06;
  const R = W * 0.045;

  let bg = null, fg = pal.fg, sub = pal.fg, stroke = null;
  if (f.k === 'word') { stroke = pal.line; }
  if (f.k === 'member' || f.k === 'project') { bg = pal.panel; fg = pal.ink; sub = pal.accent; }
  if (f.k === 'event') { stroke = pal.line; sub = pal.accent; }
  if (f.k === 'win') { bg = pal.accent; fg = '#E9EAE6'; sub = '#E9EAE6'; }
  if (f.k === 'code') { bg = pal.bg; stroke = pal.accent; fg = pal.fg; }

  roundRect(x, 3, 3, W - 6, H - 6, R);
  if (bg) { x.fillStyle = bg; x.fill(); }
  if (stroke) { x.lineWidth = 5; x.strokeStyle = stroke; x.stroke(); }

  x.textBaseline = 'alphabetic';
  if (f.k === 'code') {
    x.fillStyle = pal.accent;
    x.font = `600 ${H * 0.36}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    x.fillText('>', pad, H * 0.63);
    x.fillStyle = fg;
    x.fillText(f.t, pad + H * 0.38, H * 0.63);
    return c;
  }

  // la carte d'un membre : son portrait, son rôle, son prénom
  if (f.k === 'member') {
    const ph = H * 0.64, img = PORTRAITS[f.id];
    x.save();
    roundRect(x, pad * 0.6, pad * 0.6, W - pad * 1.2, ph, R * 0.7);
    x.clip();
    x.fillStyle = pal.accent; x.fillRect(0, 0, W, H);
    if (img) {
      const bw = W - pad * 1.2, k = Math.max(bw / img.width, ph / img.height);
      const dw = img.width * k, dh = img.height * k;
      x.drawImage(img, pad * 0.6 + (bw - dw) / 2, pad * 0.6 + Math.min(0, (ph - dh) * 0.15), dw, dh);
    }
    x.restore();
    x.fillStyle = pal.accent;
    x.beginPath(); x.arc(W - pad * 1.5, pad * 1.5, W * 0.035, 0, Math.PI * 2); x.fill();
    x.fillStyle = sub;
    x.font = `600 ${W * 0.042}px ${BODY}`;
    x.letterSpacing = `${W * 0.004}px`;
    x.fillText((f.s || '').toUpperCase(), pad, pad * 0.6 + ph + W * 0.1);
    x.letterSpacing = '0px';
    x.fillStyle = fg;
    let size = W * 0.2;
    x.font = `800 ${size}px ${DISPLAY}`;
    while (x.measureText(f.t).width > W - pad * 2 && size > 40) { size *= 0.94; x.font = `800 ${size}px ${DISPLAY}`; }
    x.fillText(f.t, pad - size * 0.04, H - pad * 0.9);
    return c;
  }

  // petite étiquette en haut
  x.fillStyle = sub;
  x.font = `600 ${W * 0.034}px ${BODY}`;
  x.letterSpacing = `${W * 0.004}px`;
  x.fillText((f.s || '').toUpperCase(), pad, pad + W * 0.03);
  x.letterSpacing = '0px';

  // le mot, en très grand
  x.fillStyle = fg;
  let size = f.k === 'member' ? W * 0.2 : W * 0.24;
  x.font = `800 ${size}px ${DISPLAY}`;
  while (x.measureText(f.t).width > W - pad * 2 && size > 40) { size *= 0.94; x.font = `800 ${size}px ${DISPLAY}`; }
  x.fillText(f.t, pad - size * 0.04, H - pad);

  return c;
}

/* Le trait « ti » en tube 3D (même géométrie que le logo SVG) */
function buildLogo(pal) {
  const g = new Group();
  const S = 1 / 26; // échelle : unités SVG -> unités 3D
  const OX = 136, OY = 130; // centre de la boucle : la caméra passe ici
  const v = (sx, sy) => new Vector3((sx - OX) * S, -(sy - OY) * S, 0);

  const pts = [];
  for (let y = 40; y <= 164; y += 4) pts.push(v(96, y));
  for (let a = 180; a >= 0; a -= 6) { const r = (a * Math.PI) / 180; pts.push(v(136 + 40 * Math.cos(r), 164 + 40 * Math.sin(r))); }
  for (let y = 160; y >= 96; y -= 4) pts.push(v(176, y));

  const stroke = new MeshBasicMaterial({ color: pal.accent });
  const dotMat = new MeshBasicMaterial({ color: pal.fg });
  const rad = 14 * S;
  const tube = new Mesh(new TubeGeometry(new CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 320, rad, 32, false), stroke);
  const bar = new Mesh(new TubeGeometry(new CatmullRomCurve3([v(60, 96), v(98, 96), v(136, 96)]), 40, rad, 32, false), stroke);
  const cap = new SphereGeometry(rad, 32, 16);
  [v(96, 40), v(176, 96), v(60, 96), v(136, 96)].forEach((p) => { const m = new Mesh(cap, stroke); m.position.copy(p); g.add(m); });
  const dot = new Mesh(new SphereGeometry(18 * S, 48, 24), dotMat);
  dot.position.copy(v(176, 48));
  g.add(tube, bar, dot);
  g.userData = { stroke, dotMat };
  return g;
}

export class World {
  constructor(canvas, { reduce = false } = {}) {
    this.canvas = canvas;
    this.reduce = reduce;
    this.mobile = matchMedia('(max-width: 800px)').matches;
    this.progress = 0;
    this.pointer = new Vector2(0, 0);
    this.smooth = new Vector2(0, 0);
    this.hovered = null;
    this.running = false;
    this.theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

    const r = (this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(devicePixelRatio, this.mobile ? 1.5 : 2));
    r.outputColorSpace = SRGBColorSpace;

    this.scene = new Scene();
    this.camera = new PerspectiveCamera(this.mobile ? 70 : 55, 1, 0.1, 140);
    this.scene.fog = new Fog(PAL[this.theme].bg, 12, 38);
    this.raycaster = new Raycaster();

    this.build();
    this.resize();
    this.applyTheme(this.theme);
    // les portraits arrivent : on redessine les cartes des membres
    loadPortraits().then(() => { if (!this.disposed) this.applyTheme(this.theme); });

    this._onResize = () => this.resize();
    addEventListener('resize', this._onResize);
    this._observer = new MutationObserver(() => {
      const t = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      if (t !== this.theme) this.applyTheme(t);
    });
    this._observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  build() {
    const pal = PAL[this.theme];
    // Le logo : à droite, la caméra le rejoint puis le traverse
    this.logo = buildLogo(pal);
    this.logoBase = new Vector3(this.mobile ? 0 : 3.2, this.mobile ? 2.1 : 0.2, -6);
    this.logo.position.copy(this.logoBase);
    this.scene.add(this.logo);

    // Les fragments, en couloir
    this.panels = new Group();
    const rand = rng(7);
    const list = this.mobile ? FRAGMENTS.filter((_, i) => i % 3 !== 2) : FRAGMENTS;
    const z0 = -15, z1 = -88;
    list.forEach((f, i) => {
      const [w, h] = SIZE[f.k];
      const side = i % 2 ? 1 : -1;
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false }));
      const t = i / (list.length - 1);
      m.position.set(
        side * ((this.mobile ? 2.4 : 4.6) + rand() * (this.mobile ? 1.4 : 4)),
        (rand() - 0.5) * (this.mobile ? 6 : 6.5),
        z0 + (z1 - z0) * t + (rand() - 0.5) * 2
      );
      m.rotation.y = -side * (0.25 + rand() * 0.35);
      m.rotation.z = (rand() - 0.5) * 0.12;
      m.userData = { f, base: m.position.clone(), rot: m.rotation.clone(), phase: rand() * Math.PI * 2, s: 1 };
      this.panels.add(m);
    });
    this.scene.add(this.panels);

    // Le portail, au bout du couloir
    this.portal = new Mesh(new RingGeometry(3.4, 3.9, 96), new MeshBasicMaterial({ color: pal.accent, side: DoubleSide }));
    this.portal.position.set(0, 0, -96);
    this.scene.add(this.portal);
  }

  applyTheme(theme) {
    this.theme = theme;
    const pal = PAL[theme];
    this.scene.background = new Color(pal.bg);
    this.scene.fog.color.set(pal.bg);
    this.logo.userData.stroke.color.set(pal.accent);
    this.logo.userData.dotMat.color.set(pal.fg);
    this.portal.material.color.set(pal.accent);
    this.panels.children.forEach((m) => {
      const tex = new CanvasTexture(drawFragment(m.userData.f, pal));
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = 4;
      tex.minFilter = LinearFilter;
      m.material.map?.dispose();
      m.material.map = tex;
      m.material.needsUpdate = true;
    });
    this.render();
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  setPointer(nx, ny) { this.pointer.set(nx, ny); }
  setProgress(p) { this.progress = p; if (!this.running) this.render(); }

  /* Survol : renvoie vrai si un fragment est sous le pointeur */
  pick(clientX, clientY) {
    const b = this.canvas.getBoundingClientRect();
    const v = new Vector2(((clientX - b.left) / b.width) * 2 - 1, -((clientY - b.top) / b.height) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camera);
    const hit = this.raycaster.intersectObjects(this.panels.children)[0];
    this.hovered = hit ? hit.object : null;
    return !!this.hovered;
  }

  start() {
    if (this.running || this.reduce) return;
    this.running = true;
    this.t0 = performance.now();
    const loop = () => { if (!this.running) return; this.frame(); this.raf = requestAnimationFrame(loop); };
    loop();
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  frame() {
    const t = (performance.now() - this.t0) / 1000;
    this.smooth.lerp(this.pointer, 0.06);
    const p = this.progress;

    // Trajet de la caméra : vers le logo, à travers sa boucle, puis le couloir
    const z = 9 - p * 103;
    const towardLogo = Math.min(1, Math.max(0, (9 - z) / 15)); // 0 -> 1 en arrivant au logo
    const pastLogo = Math.min(1, Math.max(0, (this.logoBase.z - z) / 10));
    const lx = this.logoBase.x * towardLogo * (1 - pastLogo);
    const ly = this.logoBase.y * towardLogo * (1 - pastLogo);
    this.camera.position.set(lx + this.smooth.x * 1.2, ly - this.smooth.y * 0.8, z);
    this.camera.lookAt(lx + this.smooth.x * 2.5, ly - this.smooth.y * 1.5, z - 10);

    // Le logo flotte et pivote ; il se met de face quand on arrive dessus
    const settle = 1 - Math.min(1, towardLogo * 1.4);
    this.logo.rotation.y = (Math.sin(t * 0.5) * 0.55 + this.smooth.x * 0.6) * settle;
    this.logo.rotation.x = (Math.sin(t * 0.37) * 0.12 - this.smooth.y * 0.3) * settle;
    this.logo.position.y = this.logoBase.y + Math.sin(t * 0.8) * 0.12 * settle;

    // Les fragments respirent ; celui qu'on survole se tourne vers nous
    this.panels.children.forEach((m) => {
      const u = m.userData;
      const hov = m === this.hovered;
      u.s += ((hov ? 1.08 : 1) - u.s) * 0.12;
      m.scale.setScalar(u.s);
      m.position.y = u.base.y + Math.sin(t * 0.6 + u.phase) * 0.15;
      m.rotation.y += ((hov ? 0 : u.rot.y) - m.rotation.y) * 0.08;
    });

    this.portal.rotation.z = t * 0.2;
    this.render();
  }

  render() { this.renderer.render(this.scene, this.camera); }

  dispose() {
    this.disposed = true;
    this.stop();
    removeEventListener('resize', this._onResize);
    this._observer.disconnect();
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
    this.renderer.dispose();
  }
}
