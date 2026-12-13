// Les dimensions du monde : chacune est une page à part, avec son propre langage visuel.
export const dimensions = [
  { id: 'entree', path: '/', num: '00', name: "L'entrée", line: 'Le point de départ', glyph: 'trait' },
  { id: 'equipe', path: '/equipe', num: '01', name: "L'équipe", line: 'Cinq têtes, un seul trait', glyph: 'orbit' },
  { id: 'parcours', path: '/parcours', num: '02', name: 'Le parcours', line: 'Abihack · Vibeathon · Clapay', glyph: 'path' },
  { id: 'victoire', path: '/victoire', num: '03', name: 'La victoire', line: 'Aduti Hackathon · INP-HB', glyph: 'podium' },
  { id: 'projet', path: '/projet', num: '04', name: 'Le projet', line: "SanteAI · l'IA au chevet", glyph: 'pulse' },
  { id: 'contact', path: '/contact', num: '05', name: 'Le contact', line: 'Laissez votre trait', glyph: 'curl' },
];

export const portals = dimensions.slice(1);

export function dimensionOf(pathname) {
  if (pathname.startsWith('/equipe')) return dimensions[1];
  return dimensions.find((d) => d.path === pathname) || dimensions[0];
}

export function nextOf(id) {
  const i = portals.findIndex((d) => d.id === id);
  return portals[(i + 1) % portals.length];
}
