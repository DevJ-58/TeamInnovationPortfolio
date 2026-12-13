/**
 * Fonds des mondes : des structures fines, comme sur un plan ou une page bien composée.
 * Des traits d'un pixel, presque transparents, aucun dégradé, aucune particule.
 * Rien ne bouge seul : le fond ne suit que le défilement (léger décalage, effet de profondeur).
 *
 *  columns   : la grille de mise en page (l'équipe, le design)
 *  ruler     : une règle graduée qui mesure le chemin (le parcours)
 *  blueprint : un plan technique quadrillé, repères aux coins (les projets, l'infrastructure)
 *  ruled     : du papier à lettre, une marge (le contact)
 *  code      : des lignes numérotées, une gouttière (le backend)
 *  table     : rangées et colonnes d'une table (les bases de données)
 *  plot      : les axes gradués d'un graphique (l'IA, les mesures)
 */

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const MONO = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';

export class Field {
  constructor(canvas, kind) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.kind = kind;
    this.mobile = matchMedia('(max-width: 800px)').matches;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.y = -1;
    this.colors();
    this.resize();

    this._resize = () => { this.mobile = matchMedia('(max-width: 800px)').matches; this.resize(); this.draw(); };
    addEventListener('resize', this._resize);
    this._obs = new MutationObserver(() => { this.colors(); this.draw(); });
    this._obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-world'] });
  }

  colors() {
    this.fg = css('--fg') || '#e9eae6';
    this.ac = '#7b61ff';
  }

  resize() {
    const w = (this.w = innerWidth), h = (this.h = innerHeight);
    this.c.width = Math.round(w * this.dpr); this.c.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  // On ne redessine que si la page a bougé
  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      if (scrollY !== this.y) this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.draw();
    this.raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  frame() { this.draw(); }

  draw() {
    this.y = scrollY;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    this[this.kind]?.(ctx, w, h, scrollY);
    ctx.globalAlpha = 1;
  }

  line(x0, y0, x1, y1, a, color = this.fg) {
    const { ctx } = this;
    ctx.globalAlpha = a; ctx.strokeStyle = color;
    ctx.beginPath(); ctx.moveTo(Math.round(x0) + 0.5, Math.round(y0) + 0.5); ctx.lineTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5); ctx.stroke();
  }
  text(s, x, y, a, align = 'left') {
    const { ctx } = this;
    ctx.globalAlpha = a; ctx.fillStyle = this.fg; ctx.font = MONO; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  pad() { return this.mobile ? 20 : Math.max(32, this.w * 0.04); }

  columns(ctx, w, h, sy) {
    const p = this.pad(), n = this.mobile ? 4 : 12, cw = (w - 2 * p) / n;
    for (let i = 0; i <= n; i++) this.line(p + i * cw, 0, p + i * cw, h, 0.06);
    // une colonne passe en violet, elle avance d'un cran par écran défilé
    const k = Math.floor(sy / h) % n;
    this.line(p + k * cw, 0, p + k * cw, h, 0.32, this.ac);
    // des repères + aux croisements, qui défilent plus lentement que la page
    const gap = 180, off = -((sy * 0.35) % gap);
    for (let y = off; y < h + gap; y += gap) {
      for (let i = 0; i <= n; i++) {
        const x = p + i * cw;
        this.line(x - 5, y, x + 5, y, 0.18);
      }
    }
  }

  ruler(ctx, w, h, sy) {
    const x = w - (this.mobile ? 14 : 34), step = 12, off = -(sy % step), first = Math.floor(sy / step);
    this.line(x, 0, x, h, 0.1);
    for (let i = 0, y = off; y < h + step; i++, y += step) {
      const n = first + i, major = n % 10 === 0, mid = n % 5 === 0;
      this.line(x - (major ? 16 : mid ? 10 : 5), y, x, y, major ? 0.3 : 0.14);
      if (major && !this.mobile) this.text(String(n / 10).padStart(3, '0'), x - 22, y, 0.35, 'right');
    }
    // le curseur : là où l'on se trouve sur la route
    this.line(x - 26, h / 2, x + 8, h / 2, 0.8, this.ac);
    // l'horizon : quelques lignes longues, très lentes
    const gap = h * 0.5, o2 = -((sy * 0.2) % gap);
    for (let y = o2; y < h + gap; y += gap) this.line(0, y, x - 30, y, 0.05);
  }

  blueprint(ctx, w, h, sy) {
    const g = this.mobile ? 32 : 40, off = -((sy * 0.35) % (g * 5));
    for (let i = 0, x = 0; x < w + g; i++, x += g) this.line(x, 0, x, h, i % 5 ? 0.03 : 0.07);
    for (let i = 0, y = off; y < h + g; i++, y += g) this.line(0, y, w, y, i % 5 ? 0.03 : 0.07);
    // repères de calage aux quatre coins, fixes
    const m = this.mobile ? 16 : 28, r = 7;
    for (const [cx, cy] of [[m, m + 60], [w - m, m + 60], [m, h - m], [w - m, h - m]]) {
      this.line(cx - 14, cy, cx + 14, cy, 0.5, this.ac);
      this.line(cx, cy - 14, cx, cy + 14, 0.5, this.ac);
      ctx.globalAlpha = 0.5; ctx.strokeStyle = this.ac;
      ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5, r, 0, Math.PI * 2); ctx.stroke();
    }
  }

  ruled(ctx, w, h, sy) {
    const g = 34, off = -((sy * 0.5) % g), mx = this.mobile ? 14 : w * 0.06;
    for (let y = off; y < h + g; y += g) this.line(0, y, w, y, 0.055);
    this.line(mx, 0, mx, h, 0.35, this.ac);
  }

  code(ctx, w, h, sy) {
    const g = 28, gut = this.mobile ? 34 : 56, off = -((sy * 0.5) % g), first = Math.floor((sy * 0.5) / g);
    for (let i = 0, y = off; y < h + g; i++, y += g) {
      this.line(gut, y, w, y, 0.04);
      this.text(String(first + i + 1), gut - 10, y + g / 2, 0.22, 'right');
    }
    this.line(gut, 0, gut, h, 0.1);
    // la ligne courante
    const cy = Math.floor(h / 2 / g) * g + off + g;
    this.line(gut + 1, cy - g + 2, gut + 1, cy - 2, 0.7, this.ac);
  }

  table(ctx, w, h, sy) {
    const p = this.pad(), g = 46, off = -((sy * 0.5) % g);
    const cols = this.mobile ? [0.4] : [0.18, 0.42, 0.62, 0.8];
    for (let y = off; y < h + g; y += g) this.line(p, y, w - p, y, 0.055);
    this.line(p, 0, p, h, 0.08); this.line(w - p, 0, w - p, h, 0.08);
    cols.forEach((c) => this.line(p + c * (w - 2 * p), 0, p + c * (w - 2 * p), h, 0.05));
    // la clé primaire : la première colonne, en violet
    this.line(p + 3, 0, p + 3, h, 0.3, this.ac);
  }

  plot(ctx, w, h, sy) {
    const p = this.pad(), ox = p + (this.mobile ? 10 : 40), oy = h - (this.mobile ? 90 : 70);
    const g = this.mobile ? 60 : 90, off = -((sy * 0.3) % g);
    for (let x = ox + g; x < w; x += g) this.line(x, 0, x, oy, 0.035);
    for (let y = oy + off; y > 0; y -= g) this.line(ox, y, w, y, 0.035);
    this.line(ox, 0, ox, oy, 0.16); this.line(ox, oy, w - p, oy, 0.16);
    for (let x = ox, i = 0; x < w - p; x += g / 3, i++) this.line(x, oy, x, oy + (i % 3 ? 4 : 9), 0.22);
    for (let y = oy, i = 0; y > 0; y -= g / 3, i++) this.line(ox - (i % 3 ? 4 : 9), y, ox, y, 0.22);
    // l'origine
    ctx.globalAlpha = 0.8; ctx.fillStyle = this.ac;
    ctx.beginPath(); ctx.arc(ox + 0.5, oy + 0.5, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  dispose() {
    this.stop();
    removeEventListener('resize', this._resize);
    this._obs.disconnect();
  }
}
