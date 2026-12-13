/**
 * Passage entre mondes : aucune couleur ne monte comme un rideau.
 * C'est la page elle-même qui se découpe (clip-path) sur le fond neutre du thème :
 * le monde quitté se replie en carte puis s'efface, le monde rejoint s'ouvre dans sa forme.
 *
 *  entrée   : un iris, depuis le centre
 *  équipe   : une carte qui monte du bas
 *  parcours : une bande qui avance depuis la droite, comme une route
 *  victoire : un cercle, depuis le trophée
 *  projets  : un cadre qui s'agrandit depuis le centre
 *  contact  : un pan qui glisse depuis la gauche
 *
 * clip-path plutôt que transform : les scènes épinglées (position fixe) restent en place.
 */
const lerp = (a, b, p) => a + (b - a) * p;
const R = 28; // arrondi de la carte

export const SHAPES = {
  entree: 'iris',
  equipe: 'rise',
  parcours: 'road',
  victoire: 'medal',
  projets: 'frame',
  contact: 'slide',
};
export const shapeOf = (id) => SHAPES[id] || 'iris';

/** La découpe de `el` pour une ouverture p (0 = fermé, 1 = plein écran), en coordonnées de l'écran. */
export function clipAt(el, kind, p) {
  const r = el.getBoundingClientRect();
  const W = innerWidth, H = innerHeight, top = -r.top, bh = r.height, bw = r.width;
  const rect = (x0, y0, x1, y1, rad) =>
    `inset(${top + y0}px ${bw - x1}px ${bh - (top + y1)}px ${x0}px round ${rad}px)`;
  const q = 1 - p, m = Math.min(W, H) * 0.04 * q, rad = R * q;
  switch (kind) {
    case 'rise': return rect(m, lerp(H, 0, p) + m * 0.5, W - m, H - m, rad);
    case 'road': return rect(lerp(W, 0, p), m, W, H - m, rad);
    case 'slide': return rect(0, m, lerp(0, W, p), H - m, rad);
    case 'frame': {
      const w = W * p, h = H * p;
      return rect((W - w) / 2 + m, (H - h) / 2 + m, (W + w) / 2 - m, (H + h) / 2 - m, rad);
    }
    case 'medal': return `circle(${Math.hypot(W, H) * 0.62 * p}px at 50% ${top + H * 0.42}px)`;
    default: return `circle(${Math.hypot(W, H) * 0.55 * p}px at 50% ${top + H * 0.5}px)`;
  }
}

/** Anime la découpe de `el` de p0 à p1, dans un timeline. */
export function clipTween(tl, el, kind, p0, p1, vars, at) {
  const o = { p: p0 };
  return tl.fromTo(o, { p: p0 }, {
    p: p1, ...vars,
    onStart: () => { el.style.clipPath = clipAt(el, kind, p0); },
    onUpdate: () => { el.style.clipPath = clipAt(el, kind, o.p); },
  }, at);
}
