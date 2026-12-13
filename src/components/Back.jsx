import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { dimensionOf, prevOf } from '../data/dimensions';
import { portalTo, portalBusy } from '../lib/portal';
import { gsap } from '../lib/gsap';
import Glyph from './Glyph';

const NEED = 520; // quantité de « remontée » à accumuler en haut de page

/** Où mène la remontée : la dimension précédente, ou l'équipe pour une fiche membre. */
function backOf(pathname) {
  if (/^\/equipe\/.+/.test(pathname)) return { path: '/equipe', name: "L'équipe", num: '01', glyph: 'orbit' };
  return prevOf(dimensionOf(pathname).id);
}

/**
 * Remonter, c'est revenir : arrivé tout en haut d'un monde, on continue à remonter
 * et un portail s'ouvre depuis le haut de l'écran vers la dimension précédente.
 */
export default function Back() {
  const { pathname } = useLocation();
  const prev = backOf(pathname);
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!prev) return;
    let acc = 0, touchY = null, idle;
    const el = ref.current;
    const set = (v) => {
      acc = Math.max(0, Math.min(NEED, v));
      const p = acc / NEED;
      setShown(p > 0.02);
      gsap.to(el, { '--p': p, duration: 0.25, ease: 'power2.out', overwrite: true });
      if (p >= 1 && !portalBusy()) {
        acc = 0;
        portalTo(prev.path, { x: innerWidth / 2, y: 0, title: prev.name, land: 'end' });
        gsap.to(el, { '--p': 0, duration: 0.6, delay: 0.6 });
        setShown(false);
      }
      clearTimeout(idle);
      idle = setTimeout(() => set(0), 900);
    };
    const atTop = () => window.scrollY <= 2 && !document.body.classList.contains('is-loading') && !portalBusy();
    const wheel = (e) => {
      if (e.deltaY < 0 && atTop()) set(acc - e.deltaY);
      else if (e.deltaY > 0 && acc) set(0);
    };
    const ts = (e) => { touchY = e.touches[0].clientY; };
    const tm = (e) => {
      if (touchY == null) return;
      const dy = e.touches[0].clientY - touchY;
      touchY = e.touches[0].clientY;
      if (dy > 0 && atTop()) set(acc + dy * 2.2);
      else if (dy < 0 && acc) set(0);
    };
    addEventListener('wheel', wheel, { passive: true });
    addEventListener('touchstart', ts, { passive: true });
    addEventListener('touchmove', tm, { passive: true });
    return () => {
      removeEventListener('wheel', wheel); removeEventListener('touchstart', ts); removeEventListener('touchmove', tm);
      clearTimeout(idle); gsap.set(el, { '--p': 0 });
    };
  }, [prev?.path]);

  if (!prev) return null;
  return (
    <div className={`back${shown ? ' is-shown' : ''}`} ref={ref} aria-hidden="true">
      <span className="back__drop" />
      <span className="back__label">
        <Glyph name={prev.glyph} className="glyph back__glyph" />
        <span>Remontez · <b>{prev.num} {prev.name}</b></span>
      </span>
    </div>
  );
}
