/**
 * Glyphes des dimensions : même langage que le logo (un trait rond, un point).
 * Le trait se dessine au survol grâce à pathLength="1".
 */
const PATHS = {
  trait: { d: ['M28 14V44A12 12 0 0 0 52 44V28', 'M18 28H40'], dot: [52, 16] },
  orbit: { d: ['M32 10L52.9 25.2L44.9 49.8H19.1L11.1 25.2Z'], dots: [[32, 10], [52.9, 25.2], [44.9, 49.8], [19.1, 49.8], [11.1, 25.2]] },
  path: { d: ['M8 50C18 50 18 32 28 32S38 14 48 14'], dots: [[8, 50], [28, 32], [48, 14]], dot: [56, 8] },
  podium: { d: ['M8 54V38H22V54', 'M22 54V22H42V54', 'M42 54V44H56V54'], dot: [32, 11] },
  pulse: { d: ['M4 34H18L23 22L30 48L37 12L43 34H60'], dot: [60, 34] },
  curl: { d: ['M10 46C10 30 22 18 34 18C44 18 50 26 46 34C42 42 30 40 30 32C30 24 42 20 54 26'], dot: [54, 26] },
};

export default function Glyph({ name, className = 'glyph' }) {
  const g = PATHS[name];
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      {g.d.map((d, i) => <path key={i} className="glyph__line" d={d} pathLength="1" />)}
      {g.dots?.map(([x, y], i) => <circle key={i} className="glyph__node" cx={x} cy={y} r="3.2" />)}
      {g.dot && <circle className="glyph__dot" cx={g.dot[0]} cy={g.dot[1]} r="4.6" />}
    </svg>
  );
}
