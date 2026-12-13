import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { portalTo, portalBusy } from '../lib/portal';
import Glyph from './Glyph';
import PortalLink from './PortalLink';

/**
 * La porte de fin de monde : on continue à défiler, l'anneau se ferme, le nom du monde suivant
 * s'installe au centre ; au bout, la page se replie et le monde suivant s'ouvre. Aucun clic.
 */
export default function Gate({ to, num, name, glyph, kicker = 'Continuez à descendre' }) {
  const root = useRef(null);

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
            portalTo(to, { title: name, num, handoff: true }); // le nom est déjà à l'écran : le portail le reprend tel quel
          }
        },
      },
    });
    tl.fromTo('.gate__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }, 0)
      .fromTo('.gate__ghost', { scale: 1, opacity: 1 }, { scale: 1.3, opacity: 0, duration: 0.6 }, 0.1)
      .fromTo('.gate__hint', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.2 }, 0.3)
      .fromTo('.gate__ring', { scale: 1 }, { scale: 1.9, duration: 0.5 }, 0.3)
      .fromTo('.gate__in > *', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, stagger: 0.04, duration: 0.2 }, 0.45)
      .fromTo('.gate__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 0.45);
  }, { scope: root, dependencies: [to] });

  return (
    <section className="gate" ref={root} aria-label={`Vers la dimension ${num} : ${name}`}>
      <p className="gate__ghost" aria-hidden="true">{name}</p>
      <svg className="gate__ring" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="92" className="gate__track" />
        <circle cx="100" cy="100" r="92" className="gate__arc" pathLength="1" transform="rotate(-90 100 100)" />
      </svg>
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
