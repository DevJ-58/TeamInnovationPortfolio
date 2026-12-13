import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/gsap';
import { setPortalHandler, setEntering, setPortalBusy, setLandAtEnd } from '../lib/portal';
import { getLenis } from '../lib/lenis';
import { dimensionOf } from '../data/dimensions';
import Glyph from './Glyph';
import { shapeOf, clipTween } from '../lib/transitions';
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
  const [numLabel, setNum] = useState(dim.num);

  useEffect(() => {
    setPortalHandler(async (to, { title, num, land, handoff = false } = {}) => {
      if (busy.current) return;
      if (to === location.pathname + location.hash) { getLenis()?.scrollTo(0, { duration: 1.4 }); return; }
      const d = dimensionOf(to);
      const el = ref.current;
      busy.current = true; setPortalBusy(true);
      setDim(d); setLabel(title || d.name); setNum(num || d.num);
      getLenis()?.stop();
      setLandAtEnd(land === 'end');

      if (reduceMotion()) {
        const old = document.querySelector('[data-dim]');
        navigate(to); await pageReady(d.id, old);
        busy.current = false; setPortalBusy(false); getLenis()?.start();
        return;
      }

      // 1. Le monde quitté se replie en carte, puis s'efface sur le fond neutre ; le nom du monde suivant apparaît
      await frame();
      const root = document.documentElement;
      const labels = el.querySelectorAll('.portal__in > *');
      const leaving = document.querySelector('[data-dim]');
      root.classList.add('portal-x');
      gsap.set(el, { visibility: 'visible' });
      if (!handoff) gsap.set(labels, { opacity: 0 });
      const out = gsap.timeline();
      if (leaving) {
        clipTween(out, leaving, 'frame', 1, 0.86, { duration: 0.6, ease: 'power3.inOut' }, 0);
        out.to(leaving, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.32);
      }
      if (handoff) {
        // depuis une porte : le nom est déjà affiché au même endroit, on le reprend sans le rejouer
        gsap.set(labels, { opacity: 1, yPercent: 0 });
        gsap.set('.portal__glyph .glyph__line', { strokeDashoffset: 0 });
        leaving?.querySelectorAll('.gate__in').forEach((g) => gsap.set(g, { opacity: 0 }));
      } else {
        out.fromTo('.portal__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power3.inOut' }, 0.7)
          .fromTo(labels, { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'expo.out' }, 0.72);
      }
      await out;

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

      // 3. Le nouveau monde s'ouvre dans sa forme
      const tl = gsap.timeline();
      tl.to(labels, { opacity: 0, yPercent: -40, stagger: 0.03, duration: 0.4, ease: 'power3.in' }, 0);
      if (main) {
        main.style.clipPath = 'circle(0px at 50% 50%)';
        gsap.set(main, { opacity: 1 });
        clipTween(tl, main, shapeOf(d.id), 0, 1, { duration: 1.15, ease: 'expo.inOut' }, 0.25);
      }
      await tl;
      if (main) main.style.clipPath = '';
      root.classList.remove('portal-x');
      gsap.set(labels, { yPercent: 0 });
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
    <div className="portal" ref={ref} aria-hidden="true">
      <div className="portal__in">
        <Glyph name={dim.glyph} className="glyph portal__glyph" />
        <p className="portal__num">Dimension {numLabel}</p>
        <p className="portal__name">{label}</p>
      </div>
    </div>
  );
}
