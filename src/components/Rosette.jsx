/**
 * Une rosace gravée, comme sur une médaille ou un diplôme : des traits fins, aucune matière qui vole.
 * Des bandes guillochées (courbes polaires entrelacées), des cercles, une couronne de crans.
 */
const polar = (R, a, k, ph, n = 360) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = R + a * Math.sin(k * t + ph);
    d += `${i ? 'L' : 'M'}${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
  }
  return d + 'Z';
};

const band = (R, a, k, copies) => Array.from({ length: copies }, (_, i) => polar(R, a, k, (i / copies) * Math.PI));
const OUTER = band(372, 34, 14, 7);
const INNER = band(232, 22, 20, 5);
const TICKS = Array.from({ length: 120 }, (_, i) => {
  const a = (i / 120) * Math.PI * 2, r0 = i % 5 ? 476 : 462, r1 = 492;
  return `M${(Math.cos(a) * r0).toFixed(1)} ${(Math.sin(a) * r0).toFixed(1)}L${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}`;
}).join('');

export default function Rosette({ className = '' }) {
  return (
    <svg className={`rosette ${className}`} viewBox="-520 -520 1040 1040" aria-hidden="true">
      <g className="rosette__ring">
        <circle r="508" pathLength="1" className="rosette__line" />
        <path d={TICKS} className="rosette__ticks" />
        <circle r="446" pathLength="1" className="rosette__line" />
      </g>
      <g className="rosette__outer">{OUTER.map((d, i) => <path key={i} d={d} pathLength="1" className="rosette__line" />)}</g>
      <circle r="300" pathLength="1" className="rosette__line" />
      <g className="rosette__inner">{INNER.map((d, i) => <path key={i} d={d} pathLength="1" className="rosette__line" />)}</g>
      <circle r="168" pathLength="1" className="rosette__line rosette__line--accent" />
    </svg>
  );
}
