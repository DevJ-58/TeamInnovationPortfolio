import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import Glyph from './Glyph';
import PortalLink from './PortalLink';
import { gsap, reduceMotion } from '../lib/gsap';
import { getLenis } from '../lib/lenis';
import { dimensions, dimensionOf } from '../data/dimensions';

/**
 * Navigation : la marque en haut, et en bas un « dock » qui indique la dimension
 * où l'on se trouve. Le bouton ouvre la carte des dimensions (menu plein écran).
 */
export default function Nav() {
  const { pathname } = useLocation();
  const here = dimensionOf(pathname);
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(here);
  const menu = useRef(null);
  const btn = useRef(null);
  const tl = useRef(null);

  useEffect(() => setPeek(here), [here]);

  // Ouverture : la carte se déploie depuis le bouton du dock
  useEffect(() => {
    const el = menu.current;
    const b = btn.current.getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), y) + 10;
    tl.current?.kill();
    if (reduceMotion()) { el.style.visibility = open ? 'visible' : 'hidden'; el.style.clipPath = 'none'; return; }
    if (open) {
      getLenis()?.stop();
      tl.current = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        .set(el, { visibility: 'visible' })
        .fromTo(el, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.9 })
        .fromTo('.map__row', { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.9, ease: 'expo.out' }, 0.3)
        .fromTo('.map__side > *', { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'expo.out' }, 0.45);
    } else if (el.style.visibility === 'visible') {
      tl.current = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        .to(el, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.7 })
        .set(el, { visibility: 'hidden' });
      getLenis()?.start();
    }
  }, [open]);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  // On ferme la carte une fois le portail passé
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header className="top">
        <PortalLink to="/" className="top__brand" aria-label="Team Innovation, retour à l'entrée">
          <Logo />
          <span>team innovation</span>
        </PortalLink>
        <ThemeToggle />
      </header>

      <div className={`map${open ? ' is-open' : ''}`} ref={menu} aria-hidden={!open} role="dialog" aria-label="Carte des dimensions">
        <nav className="map__list" aria-label="Dimensions">
          {dimensions.map((d) => (
            <div className="map__mask" key={d.id}>
              <PortalLink
                to={d.path}
                className={`map__row${d.id === here.id ? ' is-here' : ''}`}
                tabIndex={open ? 0 : -1}
                onMouseEnter={() => setPeek(d)}
                onFocus={() => setPeek(d)}
              >
                <span className="map__num">{d.num}</span>
                <span className="map__name">{d.name}</span>
                <span className="map__line">{d.id === here.id ? 'Vous êtes ici' : d.line}</span>
              </PortalLink>
            </div>
          ))}
        </nav>
        <aside className="map__side" aria-hidden="true">
          <p className="map__coord">Dimension {peek.num} / 05</p>
          <Glyph key={peek.id} name={peek.glyph} className="glyph map__glyph" />
          <p className="map__peek">{peek.line}</p>
          <p className="map__mail">teaminnovation225@gmail.com</p>
        </aside>
      </div>

      <div className={`dock${open ? ' is-open' : ''}`}>
        <span className="dock__here" aria-hidden="true">
          <Glyph name={here.glyph} className="glyph dock__glyph" />
          <span className="dock__num">{here.num}</span>
          <span className="dock__name">{here.name}</span>
        </span>
        <button
          ref={btn}
          className="dock__btn"
          aria-label={open ? 'Fermer la carte des dimensions' : 'Ouvrir la carte des dimensions'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          data-hover
        >
          <span className="burger" aria-hidden="true"><i /><i /><b /></span>
        </button>
      </div>
    </>
  );
}
