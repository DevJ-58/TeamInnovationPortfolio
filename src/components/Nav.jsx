import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import Glyph from './Glyph';
import PortalLink from './PortalLink';
import { gsap, reduceMotion } from '../lib/gsap';
import { getLenis } from '../lib/lenis';
import { dimensions, dimensionOf, prevOf } from '../data/dimensions';

// Le chemin qui relie les six portails de la carte (repère 1200 × 360)
const PX = (i) => 100 + i * 200;
const PY = (i) => (i % 2 ? 230 : 130);
const TRAIL = dimensions.map((_, i) => (i === 0 ? `M${PX(0) - 100} ${PY(0)} L${PX(0)} ${PY(0)}` : `C${PX(i - 1) + 100} ${PY(i - 1)} ${PX(i) - 100} ${PY(i)} ${PX(i)} ${PY(i)}`)).join(' ') + ` L${PX(5) + 100} ${PY(5)}`;

/**
 * Navigation : la marque et le retour en haut, un « dock » en bas qui dit où l'on est.
 * Le bouton déplie la carte des mondes : un trait qui relie les six portails.
 */
export default function Nav() {
  const { pathname } = useLocation();
  const here = dimensionOf(pathname);
  const member = /^\/equipe\/.+/.test(pathname);
  const back = member ? dimensions[1] : prevOf(here.id);
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const btn = useRef(null);
  const tl = useRef(null);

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
        .fromTo('.atlas__title .mask > span', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.35)
        .fromTo('.atlas__trail', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.35)
        .fromTo('.atlas__ring', { scale: 0 }, { scale: 1, stagger: 0.12, duration: 0.9, ease: 'back.out(1.6)' }, 0.45)
        .fromTo('.atlas__txt', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.7, ease: 'expo.out' }, 0.6)
        .fromTo('.atlas__foot > *', { opacity: 0 }, { opacity: 1, stagger: 0.08, duration: 0.6 }, 1);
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

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header className="top">
        <div className="top__left">
          <PortalLink to="/" className="top__brand" aria-label="Team Innovation, retour à l'entrée">
            <Logo />
            <span>team innovation</span>
          </PortalLink>
          {back && (
            <PortalLink to={back.path} title={back.name} className="top__back" aria-label={`Revenir à ${back.name}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
              <span className="top__backnum">{back.num}</span>
              <span className="top__backname">{back.name}</span>
            </PortalLink>
          )}
        </div>
        <ThemeToggle />
      </header>

      <div className={`atlas${open ? ' is-open' : ''}`} ref={menu} aria-hidden={!open} role="dialog" aria-label="Carte des mondes">
        <div className="atlas__head">
          <p className="atlas__kicker">La carte des mondes · vous êtes en {here.num}</p>
          <p className="atlas__title"><span className="mask"><span>Où allons-nous&nbsp;?</span></span></p>
        </div>
        <nav className="atlas__map" aria-label="Dimensions">
          <svg className="atlas__svg" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
            <path className="atlas__trail" d={TRAIL} pathLength="1" />
          </svg>
          {dimensions.map((d, i) => (
            <PortalLink
              key={d.id}
              to={d.path}
              title={d.name}
              className={`atlas__stop${d.id === here.id ? ' is-here' : ''}${i % 2 ? ' is-low' : ''}`}
              tabIndex={open ? 0 : -1}
            >
              <span className="atlas__ring"><Glyph name={d.glyph} className="glyph atlas__glyph" /></span>
              <span className="atlas__txt">
                <span className="atlas__num">{d.num}{d.id === here.id && <em> · vous êtes ici</em>}</span>
                <span className="atlas__name">{d.name}</span>
                <span className="atlas__line">{d.line}</span>
              </span>
            </PortalLink>
          ))}
        </nav>
        <div className="atlas__foot">
          <a href="mailto:teaminnovation225@gmail.com" tabIndex={open ? 0 : -1}>teaminnovation225@gmail.com</a>
          <span>Défilez dans un monde pour passer au suivant · remontez tout en haut pour revenir</span>
        </div>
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
          aria-label={open ? 'Fermer la carte des mondes' : 'Ouvrir la carte des mondes'}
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
