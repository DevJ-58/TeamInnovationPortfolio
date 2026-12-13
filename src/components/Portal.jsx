import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/gsap';
import { setPortalHandler, setEntering, setPortalBusy, setLandAtEnd } from '../lib/portal';
import { getLenis } from '../lib/lenis';
import { dimensionOf } from '../data/dimensions';
import Glyph from './Glyph';
import { layoutReady, markLayout } from '../lib/relayout';

const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Change l'écran dans une View Transition (`dir` = 'out' ou 'in' règle l'animation en CSS).
 * Sans View Transitions (vieux navigateurs) : simple fondu du portail.
 */
async function swap(update, dir) {
  const root = document.documentElement;
  if (!document.startViewTransition) {
    const el = document.querySelector('.portal');
    if (dir === 'out') { update(); await gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5 }); }
    else { el.style.visibility = 'visible'; await gsap.to(el, { opacity: 0, duration: 0.6 }); update(); gsap.set(el, { opacity: 1 }); }
    return;
  }
  root.dataset.vt = dir;
  try {
    const vt = document.startViewTransition(update);
    await vt.finished;
  } catch { update(); }
  delete root.dataset.vt;
}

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

      // 1. Profondeur : le monde quitté recule dans le fond (flou, plus petit), le nom du suivant se pose.
      //    View Transitions : le navigateur fige une image de la page, on anime cette image —
      //    les scènes épinglées n'ont donc jamais à être déplacées.
      const root = document.documentElement;
      const labels = el.querySelectorAll('.portal__in > *');
      const leaving = document.querySelector('[data-dim]');
      const gateIn = handoff ? leaving?.querySelector('.gate__in') : null;
      gsap.set(labels, { opacity: 1, yPercent: 0 });
      gsap.set('.portal__glyph .glyph__line', { strokeDashoffset: handoff ? 0 : 1 });
      // depuis une porte : le nom déjà à l'écran devient celui du portail, sans bouger
      if (gateIn) gateIn.style.viewTransitionName = 'portal-label';
      await swap(() => {
        if (gateIn) gateIn.style.viewTransitionName = '';
        root.classList.add('portal-x');
        el.style.visibility = 'visible';
      }, 'out');
      if (!handoff) {
        await gsap.fromTo('.portal__glyph .glyph__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power3.inOut' });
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

      // 3. Le nouveau monde avance jusqu'à nous, net ; le nom recule à son tour
      await swap(() => {
        root.classList.remove('portal-x');
        el.style.visibility = 'hidden';
      }, 'in');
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
