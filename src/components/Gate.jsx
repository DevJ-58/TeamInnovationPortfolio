import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { portalTo, portalBusy } from '../lib/portal';
import { dimensionOf } from '../data/dimensions';
import { fxOf, cover } from '../lib/transitions';
import Glyph from './Glyph';
import Fx from './Fx';
import PortalLink from './PortalLink';

/**
 * La porte de fin de monde : on continue à défiler et le monde suivant ferme l'écran
 * à sa manière (cercles, bandes, colonnes, tuiles…), puis on bascule. Aucun clic.
 */
export default function Gate({ to, from, num, name, glyph, kicker = 'Continuez à descendre' }) {
  const root = useRef(null);
  const id = dimensionOf(to).id;
  const { kind } = fxOf(id);

  useGSAP(() => {
    let fired = false;
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: '+=150%', pin: true, scrub: 0.4,
        refreshPriority: -10, // calculée après les sections épinglées de la page (créées après elle)
        onUpdate: (s) => {
          if (s.progress < 0.6) fired = false;
          if (!fired && s.direction > 0 && s.progress > 0.96 && !portalBusy()) {
            fired = true;
            portalTo(to, { covered: true, title: name });
          }
        },
      },
    });
    tl.fromTo('.gate__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }, 0)
      .fromTo('.gate__ghost', { scale: 1, opacity: 1 }, { scale: 1.3, opacity: 0, duration: 0.6 }, 0.1)
      .fromTo('.gate__hint', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.2 }, 0.3)
      .fromTo('.gate__ring', { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.25 }, 0.35);
    cover(tl, root.current.querySelectorAll('.fx__p'), kind, 0.3);
    tl.fromTo('.gate__in > *', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, stagger: 0.04, duration: 0.15 }, 0.85)
      .fromTo('.gate__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2 }, 0.85);
  }, { scope: root, dependencies: [to] });

  return (
    <section className={`gate gate--${kind}`} ref={root} aria-label={`Vers la dimension ${num} : ${name}`}>
      <p className="gate__ghost" aria-hidden="true">{name}</p>
      <svg className="gate__ring" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="92" className="gate__track" />
        <circle cx="100" cy="100" r="92" className="gate__arc" pathLength="1" transform="rotate(-90 100 100)" />
      </svg>
      <Fx to={id} from={from} />
      <div className="gate__in" aria-hidden="true">
        <Glyph name={glyph} className="glyph gate__glyph" />
        <p className="portal__num">Dimension {num}</p>
        <p className="portal__name">{name}</p>
      </div>
      <div className="gate__hint">
        <p className="gate__kicker">{kicker}</p>
        <p className="gate__to">La porte s'ouvre sur <PortalLink to={to} title={name}>{num} · {name}</PortalLink></p>
      </div>
    </section>
  );
}
