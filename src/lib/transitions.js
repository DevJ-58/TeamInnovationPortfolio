/**
 * Chaque monde a sa propre façon de s'ouvrir.
 *  - entrée    : un iris, un seul cercle
 *  - équipe    : cinq cercles, un par membre, qui grandissent l'un après l'autre
 *  - parcours  : des bandes qui défilent comme une route
 *  - victoire  : cinq colonnes qui montent, comme un podium (en ardoise, le monde est violet)
 *  - projets   : une grille de tuiles, du centre vers les bords
 *  - contact   : un grand pan en diagonale, comme un trait de stylo
 * `cover` ferme l'écran, `reveal` l'ouvre sur le nouveau monde.
 * Toujours des fromTo : utilisables en défilement (scrub) comme en lecture.
 */
export const FX = {
  entree: { kind: 'iris', n: 1 },
  equipe: { kind: 'orbit', n: 5 },
  parcours: { kind: 'road', n: 6 },
  victoire: { kind: 'podium', n: 5 },
  projets: { kind: 'grid', n: 40 },
  contact: { kind: 'curl', n: 1 },
};

export const fxOf = (id) => FX[id] || FX.entree;

/** La couleur des pièces doit trancher avec le monde qu'on quitte ET celui qu'on rejoint. */
export const fxColor = (from, to) => (to === 'victoire' ? 'ink' : from === 'victoire' ? 'ardoise' : 'violet');

export function cover(tl, pieces, kind, at = 0) {
  const p = pieces;
  switch (kind) {
    case 'orbit':
      return tl.fromTo(p, { scale: 0 }, { scale: 1, duration: 0.7, stagger: 0.08, ease: 'power3.in' }, at);
    case 'road':
      return tl.fromTo(p, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, stagger: 0.06, ease: 'power3.inOut' }, at);
    case 'podium':
      return tl.fromTo(p, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.65, stagger: { each: 0.08, from: 'center' }, ease: 'power3.inOut' }, at);
    case 'grid':
      return tl.fromTo(p, { scale: 0 }, { scale: 1.04, duration: 0.45, stagger: { each: 0.012, grid: 'auto', from: 'center' }, ease: 'power2.inOut' }, at);
    case 'curl':
      return tl.fromTo(p, { x: '110vmax', y: '110vmax', rotation: 45 }, { x: 0, y: 0, rotation: 45, duration: 0.9, ease: 'power3.inOut' }, at);
    default:
      return tl.fromTo(p, { scale: 0 }, { scale: 1, duration: 0.9, ease: 'power3.inOut' }, at);
  }
}

export function reveal(tl, pieces, kind, at = 0) {
  const p = pieces;
  switch (kind) {
    case 'orbit':
      return tl.fromTo(p, { scale: 1 }, { scale: 0, duration: 0.9, stagger: { each: 0.08, from: 'end' }, ease: 'expo.inOut' }, at);
    case 'road':
      return tl.fromTo(p, { scaleX: 1, transformOrigin: '100% 50%' }, { scaleX: 0, duration: 0.8, stagger: 0.06, ease: 'expo.inOut' }, at);
    case 'podium':
      return tl.fromTo(p, { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 0, duration: 0.85, stagger: { each: 0.08, from: 'edges' }, ease: 'expo.inOut' }, at);
    case 'grid':
      return tl.fromTo(p, { scale: 1.04 }, { scale: 0, duration: 0.55, stagger: { each: 0.014, grid: 'auto', from: 'random' }, ease: 'power2.inOut' }, at);
    case 'curl':
      return tl.fromTo(p, { x: 0, y: 0, rotation: 45 }, { x: '-110vmax', y: '-110vmax', rotation: 45, duration: 1.1, ease: 'expo.inOut' }, at);
    default:
      return tl.fromTo(p, { scale: 1 }, { scale: 0, duration: 1.1, ease: 'expo.inOut' }, at);
  }
}

/* Le monde qui arrive bouge aussi, chacun à sa manière */
export const arrive = {
  entree: { from: { scale: 1.12 }, to: { scale: 1 } },
  equipe: { from: { scale: 0.92 }, to: { scale: 1 } },
  parcours: { from: { x: '8vw' }, to: { x: 0 } },
  victoire: { from: { y: '12vh' }, to: { y: 0 } },
  projets: { from: { scale: 1.06, rotate: 1.5 }, to: { scale: 1, rotate: 0 } },
  contact: { from: { x: '-5vw', y: '-5vh' }, to: { x: 0, y: 0 } },
};
