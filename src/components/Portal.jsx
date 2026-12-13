import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { gsap, reduceMotion } from '../lib/gsap';
import { setPortalHandler, setEntering } from '../lib/portal';
import { getLenis } from '../lib/lenis';
import { dimensionOf } from '../data/dimensions';
import Glyph from './Glyph';

/**
 * Le portail : un cercle violet s'ouvre depuis le point cliqué et avale l'écran,
 * le nom de la dimension s'inscrit, puis le rideau se lève sur le nouveau monde.
 */
export default function Portal() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ref = useRef(null);
  const busy = useRef(false);
  const [dim, setDim] = useState(dimensionOf('/'));
  const [label, setLabel] = useState(null);

  useEffect(() => {
    setPortalHandler((to, { x = innerWidth / 2, y = innerHeight / 2, title } = {}) => {
      if (busy.current) return;
      if (to === location.pathname) { getLenis()?.scrollTo(0, { duration: 1.4 }); return; }
      const d = dimensionOf(to);
      if (reduceMotion()) { navigate(to); return; }
      busy.current = true;
      setDim(d);
      setLabel(title || d.name);
      const el = ref.current;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10;
      getLenis()?.stop();
      gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        .set(el, { visibility: 'visible', clipPath: `circle(0px at ${x}px ${y}px)` })
        .set('.portal__in > *', { yPercent: 0, opacity: 1 })
        .fromTo('.portal__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power3.inOut' }, 0.25)
        .from('.portal__in > *:not(.portal__glyph)', { yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'expo.out' }, 0.35)
        .to(el, { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.85 }, 0)
        .add(() => {
          setEntering(true);
          navigate(to);
        }, 0.95)
        .to('.portal__in > *', { yPercent: -40, opacity: 0, stagger: 0.04, duration: 0.5, ease: 'power3.in' }, 1.15)
        .fromTo(el, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95 }, 1.3)
        .add(() => {
          gsap.set(el, { visibility: 'hidden' });
          busy.current = false;
          setEntering(false);
          getLenis()?.start();
        });
    });
  }, [navigate]);

  // La couleur du monde suit la dimension (la victoire inverse la palette)
  useEffect(() => {
    document.documentElement.dataset.world = dimensionOf(pathname).id;
  }, [pathname]);

  return (
    <div className="portal" ref={ref} aria-hidden="true">
      <div className="portal__in">
        <Glyph name={dim.glyph} className="glyph portal__glyph" />
        <p className="portal__num">Dimension {dim.num}</p>
        <p className="portal__name">{label}</p>
      </div>
    </div>
  );
}
