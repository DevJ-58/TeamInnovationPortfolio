/**
 * Fonds animés des mondes, dessinés en 2D (aplats, aucun dégradé).
 * Chaque monde a sa propre matière :
 *  - network : des nœuds qui dérivent et se relient (l'équipe)
 *  - terrain : des lignes de relief qui ondulent (le parcours, la route)
 *  - dots    : une grille de points qui s'écarte sous le pointeur (le contact)
 *  - sonar   : des ondes qui partent du centre (les projets)
 * La vitesse du défilement agite la matière.
 */

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

// Bruit 1D lissé (somme de sinus) : assez organique, très léger
const wave = (x, t, k) => Math.sin(x * 1.7 + t * 0.9 + k) * 0.5 + Math.sin(x * 3.1 - t * 1.3 + k * 2.1) * 0.3 + Math.sin(x * 5.3 + t * 0.6 + k * 0.7) * 0.2;

export class Field {
  constructor(canvas, kind) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.kind = kind;
    this.mobile = matchMedia('(max-width: 800px)').matches;
    this.dpr = Math.min(devicePixelRatio || 1, this.mobile ? 1.5 : 2);
    this.px = -9999; this.py = -9999;
    this.energy = 0;
    this.lastY = scrollY;
    this.t = 0;
    this.colors();
    this.resize();
    this.seed();

    this._resize = () => { this.resize(); this.seed(); };
    this._move = (e) => { this.px = e.clientX; this.py = e.clientY; };
    this._leave = () => { this.px = this.py = -9999; };
    addEventListener('resize', this._resize);
    addEventListener('pointermove', this._move, { passive: true });
    document.addEventListener('pointerleave', this._leave);
    this._obs = new MutationObserver(() => this.colors());
    this._obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-world'] });
  }

  colors() {
    this.fg = css('--fg') || '#e9eae6';
    this.bg = css('--bg') || '#1c2430';
    this.ac = '#7b61ff';
  }

  resize() {
    const w = (this.w = innerWidth), h = (this.h = innerHeight);
    this.c.width = Math.round(w * this.dpr); this.c.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seed() {
    const r = rng(11);
    const { w, h } = this;
    if (this.kind === 'network') {
      const n = this.mobile ? 34 : 70;
      this.nodes = Array.from({ length: n }, (_, i) => ({
        x: r() * w, y: r() * h, vx: (r() - 0.5) * 0.25, vy: (r() - 0.5) * 0.25,
        big: i < 5, rad: i < 5 ? 5 : 1.6 + r() * 1.6,
      }));
    } else if (this.kind === 'dots') {
      const gap = this.mobile ? 26 : 30;
      this.grid = [];
      for (let y = gap / 2; y < h + gap; y += gap) for (let x = gap / 2; x < w + gap; x += gap) this.grid.push({ x, y, s: 0 });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - (this.prev || now)) / 1000);
      this.prev = now;
      if (!document.hidden) this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.prev = 0; }

  frame(dt) {
    const v = Math.abs(scrollY - this.lastY);
    this.lastY = scrollY;
    this.energy += (Math.min(1, v / 60) - this.energy) * 0.08;
    this.t += dt * (1 + this.energy * 3);
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    this[this.kind]?.(ctx, w, h);
  }

  network(ctx, w, h) {
    const N = this.nodes, D = this.mobile ? 110 : 150;
    const push = 1 + this.energy * 6;
    for (const n of N) {
      n.x += n.vx * push; n.y += n.vy * push - this.energy * 0.6;
      const dx = n.x - this.px, dy = n.y - this.py, d = Math.hypot(dx, dy);
      if (d < 140 && d > 0) { n.x += (dx / d) * 1.4; n.y += (dy / d) * 1.4; }
      if (n.x < -20) n.x = w + 20; if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20; if (n.y > h + 20) n.y = -20;
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = this.fg;
    for (let i = 0; i < N.length; i++) {
      for (let j = i + 1; j < N.length; j++) {
        const a = N[i], b = N[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) {
          ctx.globalAlpha = (1 - d / D) * 0.22;
          if (a.big || b.big) { ctx.strokeStyle = this.ac; ctx.globalAlpha *= 2.4; }
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.strokeStyle = this.fg;
        }
      }
    }
    for (const n of N) {
      ctx.globalAlpha = n.big ? 0.9 : 0.35;
      ctx.fillStyle = n.big ? this.ac : this.fg;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  terrain(ctx, w, h) {
    const rows = this.mobile ? 22 : 34, cols = this.mobile ? 50 : 90;
    const top = h * 0.32, gap = (h * 0.78) / rows, t = this.t * 0.5;
    const amp = 46 + this.energy * 60;
    for (let r = 0; r < rows; r++) {
      const y0 = top + r * gap;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const u = c / cols, x = u * w;
        const mid = Math.exp(-Math.pow((u - 0.5 - Math.sin(t * 0.2 + r * 0.05) * 0.12) / 0.2, 2));
        const near = Math.exp(-Math.pow((x - this.px) / 120, 2) - Math.pow((y0 - this.py) / 160, 2));
        const y = y0 - (Math.abs(wave(u * 4, t, r * 0.7)) * mid * amp + near * 40);
        c ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.lineTo(w, h + 10); ctx.lineTo(0, h + 10); ctx.closePath();
      ctx.fillStyle = this.bg; ctx.globalAlpha = 1; ctx.fill();
      ctx.strokeStyle = r % 7 === 3 ? this.ac : this.fg;
      ctx.globalAlpha = r % 7 === 3 ? 0.85 : 0.22;
      ctx.lineWidth = r % 7 === 3 ? 1.6 : 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  dots(ctx) {
    const R = this.mobile ? 90 : 150;
    for (const d of this.grid) {
      const dx = d.x - this.px, dy = d.y - this.py, dist = Math.hypot(dx, dy);
      const target = dist < R ? 1 - dist / R : 0;
      d.s += (target - d.s) * 0.12;
      const off = d.s * 16;
      const x = d.x + (dist ? (dx / dist) * off : 0), y = d.y + (dist ? (dy / dist) * off : 0) + Math.sin(this.t * 1.4 + d.x * 0.02) * this.energy * 6;
      ctx.globalAlpha = 0.22 + d.s * 0.78;
      ctx.fillStyle = d.s > 0.25 ? this.ac : this.fg;
      ctx.beginPath(); ctx.arc(x, y, 1.3 + d.s * 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  sonar(ctx, w, h) {
    const cx = w * 0.5, cy = h * 0.5, max = Math.hypot(w, h) * 0.6;
    const n = 7, t = this.t * 0.22;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      const p = (t + i / n) % 1;
      ctx.globalAlpha = (1 - p) * 0.3;
      ctx.strokeStyle = i % 3 === 0 ? this.ac : this.fg;
      ctx.beginPath(); ctx.arc(cx, cy, p * max, 0, Math.PI * 2); ctx.stroke();
    }
    // le balayage
    const a = this.t * 0.5;
    ctx.globalAlpha = 0.18; ctx.strokeStyle = this.ac; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * max, cy + Math.sin(a) * max); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  dispose() {
    this.stop();
    removeEventListener('resize', this._resize);
    removeEventListener('pointermove', this._move);
    document.removeEventListener('pointerleave', this._leave);
    this._obs.disconnect();
  }
}
