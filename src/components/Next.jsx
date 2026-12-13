import { nextOf } from '../data/dimensions';
import Glyph from './Glyph';
import PortalLink from './PortalLink';

/** Fin de chaque dimension : la porte vers la suivante, puis la signature. */
export default function Next({ from, kicker = 'Dimension suivante' }) {
  const d = nextOf(from);
  return (
    <>
      <section className="next" aria-label="Dimension suivante">
        <PortalLink to={d.path} className="next__link">
          <p className="next__kicker">{kicker} · {d.num}</p>
          <span className="next__row">
            <Glyph name={d.glyph} className="glyph next__glyph" />
            <span className="next__name">{d.name}</span>
          </span>
          <span className="next__bar" />
        </PortalLink>
      </section>
      <p className="legal"><span>© 2026 Team Innovation</span><span>Fait à Yamoussoukro, avec soin.</span></p>
    </>
  );
}
