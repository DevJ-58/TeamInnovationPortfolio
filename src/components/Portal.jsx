import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/gsap';
import { setPortalHandler, setEntering, setPortalBusy, setLandAtEnd } from '../lib/portal';
import { getLenis } from '../lib/lenis';
import { dimensionOf } from '../data/dimensions';
import Glyph from './Glyph';

const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Attend que la page de la dimension soit montée (les pages sont chargées à part). */
async function pageReady(id, old) {
  for (let i = 0; i < 80; i++) {
    const el = document.querySelector(`[data-dim="${id}"]`);
    if (el && el !== old) break;
    await wait(30);
  }
  await frame(); await frame();
}

/**
 * Le portail. Il s'ouvre (depuis un clic, ou déjà grand ouvert quand on arrive en défilant),
 * on traverse, puis il se referme en cercle au centre du nouveau monde.
 */
export default function Portal() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ref = useRef(null);
  const busy = useRef(false);
  const [dim, setDim] = useState(dimensionOf('/'));
  const [label, setLabel] = useState(null);

  useEffect(() => {
    setPortalHandler(async (to, { x, y, title, covered = false, land } = {}) => {
      if (busy.current) return;
      if (to === location.pathname + location.hash) { getLenis()?.scrollTo(0, { duration: 1.4 }); return; }
      const d = dimensionOf(to);
      const el = ref.current;
      busy.current = true; setPortalBusy(true);
      setDim(d); setLabel(title || d.name);
      getLenis()?.stop();
      setLandAtEnd(land === 'end');

      if (reduceMotion()) {
        const old = document.querySelector('[data-dim]');
        navigate(to); await pageReady(d.id, old);
        busy.current = false; setPortalBusy(false); getLenis()?.start();
        return;
      }

      // 1. Ouverture
      await frame();
      if (covered) {
        gsap.set(el, { visibility: 'visible', clipPath: 'circle(150% at 50% 50%)' });
        gsap.set('.portal__in > *', { opacity: 1, yPercent: 0, scale: 1 });
      } else {
        const px = x ?? innerWidth / 2, py = y ?? innerHeight / 2;
        const R = Math.hypot(Math.max(px, innerWidth - px), Math.max(py, innerHeight - py)) + 10;
        await gsap.timeline({ defaults: { ease: 'expo.inOut' } })
          .set(el, { visibility: 'visible', clipPath: `circle(0px at ${px}px ${py}px)` })
          .set('.portal__in > *', { opacity: 1, yPercent: 0, scale: 1 })
          .to(el, { clipPath: `circle(${R}px at ${px}px ${py}px)`, duration: 0.8 }, 0)
          .fromTo('.portal__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power3.inOut' }, 0.2)
          .from('.portal__in > *:not(.portal__glyph)', { yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out' }, 0.3);
      }

      // 2. Traversée
      setEntering(true);
      const old = document.querySelector('[data-dim]');
      navigate(to);
      await pageReady(d.id, old);
      ScrollTrigger.refresh();
      const lenis = getLenis();
      const hash = to.split('#')[1];
      const target = hash && document.getElementById(hash);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY;
        lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
      } else if (land === 'end') {
        // on revient juste avant la porte : le pied de page du monde précédent
        const foot = document.querySelector('.foot');
        const yEnd = foot ? foot.getBoundingClientRect().top + window.scrollY - innerHeight * 0.25 : document.documentElement.scrollHeight;
        lenis ? lenis.scrollTo(yEnd, { immediate: true, force: true }) : scrollTo(0, yEnd);
      }
      await wait(120);

      // 3. Fermeture : le cercle se resserre au centre, le monde arrive de face
      const main = document.querySelector(`[data-dim="${d.id}"]`);
      await gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        .to('.portal__in > *', { scale: 0.6, opacity: 0, stagger: 0.03, duration: 0.5, ease: 'power3.in' }, 0)
        .fromTo(el, { clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)', duration: 1.1 }, 0.15)
        .fromTo(main, { scale: 1.12, transformOrigin: `50% ${window.scrollY + innerHeight / 2}px` }, { scale: 1, duration: 1.3, clearProps: 'transform' }, 0.15);
      gsap.set(el, { visibility: 'hidden' });
      busy.current = false; setPortalBusy(false);
      setEntering(false);
      lenis?.start();
      ScrollTrigger.refresh();
    });
  }, [navigate]);

  // La couleur du monde suit la dimension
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
