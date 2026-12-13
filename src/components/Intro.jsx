import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';

/**
 * Intro : le trait « ti » se dessine, le point violet grandit jusqu'à couvrir l'écran,
 * puis un trou s'ouvre au même endroit et révèle le monde.
 */
export default function Intro({ onReveal, onDone }) {
  const root = useRef(null);
  const wipe = useRef(null);

  useGSAP((ctx, contextSafe) => {
    if (reduceMotion()) { onReveal(); onDone(); return; }
    let cancelled = false;
    const dot = root.current.querySelector('.intro__dot');
    gsap.set(dot, { scale: 0, transformOrigin: '50% 50%' });

    const start = contextSafe(() => {
      if (cancelled) return;
      const tl = gsap.timeline({ delay: 0.25 });
      tl.to('.intro__stroke--stem', { strokeDashoffset: 0, duration: 1.1, ease: 'power3.inOut' })
        .to('.intro__stroke--bar', { strokeDashoffset: 0, duration: 0.6, ease: 'power3.out' }, '-=0.45')
        .to(dot, { scale: 1, duration: 0.7, ease: 'back.out(3)' }, '-=0.2')
        .from('.intro__label span', { y: 12, opacity: 0, stagger: 0.1, duration: 0.6 }, 0.3)
        .add(() => {
          const b = dot.getBoundingClientRect();
          const x = b.left + b.width / 2;
          const y = b.top + b.height / 2;
          const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
          const w = wipe.current;
          w.style.setProperty('--x', `${x}px`);
          w.style.setProperty('--y', `${y}px`);
          gsap.timeline()
            .fromTo(w, { '--r': `${b.width / 2}px` }, { '--r': `${R}px`, duration: 0.9, ease: 'expo.inOut' })
            .add(() => { root.current.style.display = 'none'; onReveal(); }, '-=0.05')
            .to(w, { '--h': `${R}px`, duration: 1.1, ease: 'expo.inOut' }, '-=0.02')
            .add(() => { w.style.display = 'none'; onDone(); });
        }, '+=0.25');
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
    return () => { cancelled = true; };
  }, { scope: root });

  return (
    <>
      <div className="intro" ref={root} aria-hidden="true">
        <svg className="intro__logo" viewBox="0 0 256 256">
          <g transform="translate(10 4)">
            <path className="intro__stroke intro__stroke--stem" pathLength="1" d="M96 40V164A40 40 0 0 0 176 164V96" />
            <path className="intro__stroke intro__stroke--bar" pathLength="1" d="M60 96H136" />
            <circle className="intro__dot" cx="176" cy="48" r="18" />
          </g>
        </svg>
        <p className="intro__label"><span>Team Innovation</span><span>Ouverture du monde</span></p>
      </div>
      <div className="wipe" ref={wipe} aria-hidden="true" />
    </>
  );
}
