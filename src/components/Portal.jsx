import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/gsap';
import { setPortalHandler, setEntering, setPortalBusy, setLandAtEnd } from '../lib/portal';
import { getLenis } from '../lib/lenis';
import { dimensionOf } from '../data/dimensions';
import Glyph from './Glyph';
import Fx from './Fx';
import { fxOf, cover, reveal, arrive } from '../lib/transitions';
import { layoutReady, markLayout } from '../lib/relayout';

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
  const [from, setFrom] = useState('entree');

  useEffect(() => {
    setPortalHandler(async (to, { x, y, title, covered = false, land } = {}) => {
      if (busy.current) return;
      if (to === location.pathname + location.hash) { getLenis()?.scrollTo(0, { duration: 1.4 }); return; }
      const d = dimensionOf(to);
      const el = ref.current;
      busy.current = true; setPortalBusy(true);
      setDim(d); setLabel(title || d.name); setFrom(dimensionOf(location.pathname).id);
      getLenis()?.stop();
      setLandAtEnd(land === 'end');

      if (reduceMotion()) {
        const old = document.querySelector('[data-dim]');
        navigate(to); await pageReady(d.id, old);
        busy.current = false; setPortalBusy(false); getLenis()?.start();
        return;
      }

      // 1. Le monde visé ferme l'écran à sa manière
      await frame(); await frame();
      const { kind } = fxOf(d.id);
      const pieces = el.querySelectorAll('.fx__p');
      const labels = el.querySelectorAll('.portal__in > *');
      gsap.set(el, { visibility: 'visible' });
      if (covered) {
        cover(gsap.timeline({ paused: true }), pieces, kind).progress(1);
        gsap.set(labels, { opacity: 1, yPercent: 0, scale: 1 });
      } else {
        await cover(gsap.timeline(), pieces, kind)
          .fromTo('.portal__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power3.inOut' }, 0.35)
          .fromTo(labels, { yPercent: 60, opacity: 0, scale: 1 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'expo.out' }, 0.4);
      }

      // 2. Traversée
      setEntering(true);
      const old = document.querySelector('[data-dim]');
      navigate(to);
      await pageReady(d.id, old);
      // tant que l'écran est couvert : images et polices prêtes, puis un seul calcul des positions
      const main = document.querySelector(`[data-dim="${d.id}"]`);
      await layoutReady(main);
      ScrollTrigger.refresh();
      markLayout();
      const lenis = getLenis();
      lenis?.resize(); // sinon Lenis borne le défilement à la hauteur de l'ancien monde
      const hash = to.split('#')[1];
      const target = hash && document.getElementById(hash);
      if (target) {
        // si la cible s'ouvre par une scène épinglée (chambre d'un projet), on arrive scène ouverte
        const intro = ScrollTrigger.getAll().find((t) => t.pin && target.contains(t.pin));
        const y = intro ? intro.end - 1 : target.getBoundingClientRect().top + window.scrollY;
        lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
      } else if (land === 'end') {
        // on revient juste avant la porte de fin du monde précédent
        const g = document.querySelector('.gate');
        const box = g && (g.parentElement.classList.contains('pin-spacer') ? g.parentElement : g);
        const yEnd = box ? box.getBoundingClientRect().top + window.scrollY - innerHeight * 0.85 : document.documentElement.scrollHeight;
        lenis ? lenis.scrollTo(yEnd, { immediate: true, force: true }) : scrollTo(0, yEnd);
      }
      // après le saut, les animations « scrub » rattraperaient leur retard sous nos yeux : on les pose
      ScrollTrigger.update();
      ScrollTrigger.getAll().forEach((t) => { const tw = t.getTween(); if (tw) tw.progress(1); });
      await frame(); await frame();

      // 3. Le nouveau monde s'ouvre, et arrive à sa façon.
      // Si on arrive sur une scène épinglée (position fixe), on ne transforme pas la page :
      // un transform sur un parent décrocherait la scène de l'écran pendant l'arrivée.
      const pinned = ScrollTrigger.getAll().some((t) => t.pin && t.isActive);
      const a = arrive[d.id] || arrive.entree;
      const tl = gsap.timeline();
      tl.to(labels, { opacity: 0, y: -30, stagger: 0.03, duration: 0.4, ease: 'power3.in' }, 0);
      reveal(tl, pieces, kind, 0.15);
      if (main && !pinned) tl.fromTo(main, { ...a.from, transformOrigin: `50% ${window.scrollY + innerHeight / 2}px` }, { ...a.to, duration: 1.3, ease: 'expo.out', clearProps: 'transform' }, 0.2);
      await tl;
      gsap.set(labels, { y: 0 });
      gsap.set(el, { visibility: 'hidden' });
      busy.current = false; setPortalBusy(false);
      setEntering(false);
      lenis?.start();
    });
  }, [navigate]);

  // La couleur du monde suit la dimension
  useEffect(() => {
    document.documentElement.dataset.world = dimensionOf(pathname).id;
  }, [pathname]);

  return (
    <div className={`portal portal--${fxOf(dim.id).kind}`} ref={ref} aria-hidden="true">
      <Fx to={dim.id} from={from} />
      <div className="portal__in">
        <Glyph name={dim.glyph} className="glyph portal__glyph" />
        <p className="portal__num">Dimension {dim.num}</p>
        <p className="portal__name">{label}</p>
      </div>
    </div>
  );
}
