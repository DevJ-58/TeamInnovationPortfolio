// Les dimensions du monde, dans l'ordre du voyage. On passe de l'une à l'autre en défilant.
export const dimensions = [
  { id: 'entree', path: '/', num: '00', name: "L'entrée", line: 'Le point de départ', glyph: 'trait' },
  { id: 'equipe', path: '/equipe', num: '01', name: "L'équipe", line: 'Cinq têtes, un seul trait', glyph: 'orbit' },
  { id: 'parcours', path: '/parcours', num: '02', name: 'Le parcours', line: 'Abihack · Vibeathon · Clapay', glyph: 'path' },
  { id: 'victoire', path: '/victoire', num: '03', name: 'La victoire', line: 'Aduti Hackathon · INP-HB', glyph: 'podium' },
  { id: 'projets', path: '/projets', num: '04', name: 'Les projets', line: 'Quatre projets, quatre mondes', glyph: 'pulse' },
  { id: 'contact', path: '/contact', num: '05', name: 'Le contact', line: 'Laissez votre trait', glyph: 'curl' },
];

export const portals = dimensions.slice(1);

export function dimensionOf(pathname) {
  pathname = pathname.split('#')[0];
  if (pathname.startsWith('/equipe')) return dimensions[1];
  return dimensions.find((d) => d.path === pathname) || dimensions[0];
}

const idx = (id) => dimensions.findIndex((d) => d.id === id);

/** Dimension suivante dans le voyage (le contact ramène à l'entrée). */
export const nextOf = (id) => dimensions[(idx(id) + 1) % dimensions.length];

/** Dimension précédente (aucune avant l'entrée). */
export const prevOf = (id) => (idx(id) > 0 ? dimensions[idx(id) - 1] : null);
