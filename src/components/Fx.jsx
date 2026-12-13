import { fxOf, fxColor } from '../lib/transitions';

/** Les pièces d'une transition (cercles, bandes, colonnes, tuiles…), selon le monde visé. */
export default function Fx({ to, from }) {
  const { kind, n } = fxOf(to);
  return (
    <div className={`fx fx--${kind} fx--c-${fxColor(from, to)}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} className="fx__p" />)}
    </div>
  );
}
