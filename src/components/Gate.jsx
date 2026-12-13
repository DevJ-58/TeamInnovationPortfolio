import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { portalTo, portalBusy } from '../lib/portal';
import Glyph from './Glyph';
import PortalLink from './PortalLink';

/**
 * La porte de fin de monde : on continue à défiler, le cercle s'élargit jusqu'à couvrir
 * l'écran, et l'on bascule dans la dimension suivante. Aucun clic nécessaire.
 */
export default function Gate({ to, num, name, glyph, kicker = 'Continuez à descendre' }) {
  const root = useRef(null);

  useGSAP(() => {
    let fired = false;
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: '+=160%', pin: true, scrub: 0.4,
        refreshPriority: -10, // calculée après les sections épinglées de la page (créées après elle)
        onUpdate: (s) => {
          if (s.progress < 0.6) fired = false;
          if (!fired && s.direction > 0 && s.progress > 0.94 && !portalBusy()) {
            fired = true;
            portalTo(to, { covered: true, title: name });
          }
        },
      },
    });
    tl.fromTo('.gate__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55 }, 0)
      .fromTo('.gate__ghost', { scale: 0.9, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 0.8, ease: 'power2.in' }, 0.2)
      .fromTo('.gate__ring', { scale: 1, opacity: 1 }, { scale: 2.4, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.5)
      .fromTo('.gate__hint', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.25 }, 0.45)
      .fromTo('.gate__portal', { clipPath: 'circle(9vmin at 50% 50%)' }, { clipPath: 'circle(150% at 50% 50%)', duration: 0.55, ease: 'power3.in' }, 0.45)
      .fromTo('.gate__in > *:not(.gate__glyph)', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, stagger: 0.04, duration: 0.2 }, 0.75)
      .fromTo('.gate__glyph', { scale: 0.55 }, { scale: 1, duration: 0.5 }, 0.45);
  }, { scope: root, dependencies: [to] });

  return (
    <section className="gate" ref={root} aria-label={`Vers la dimension ${num} : ${name}`}>
      <p className="gate__ghost" aria-hidden="true">{name}</p>
      <svg className="gate__ring" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="92" className="gate__track" />
        <circle cx="100" cy="100" r="92" className="gate__arc" pathLength="1" transform="rotate(-90 100 100)" />
      </svg>
      <div className="gate__portal" aria-hidden="true">
        <div className="gate__in">
          <Glyph name={glyph} className="glyph gate__glyph" />
          <p className="portal__num">Dimension {num}</p>
          <p className="portal__name">{name}</p>
        </div>
      </div>
      <div className="gate__hint">
        <p className="gate__kicker">{kicker}</p>
        <p className="gate__to">La porte s'ouvre sur <PortalLink to={to} title={name}>{num} · {name}</PortalLink></p>
      </div>
    </section>
  );
}
