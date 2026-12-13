import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';

/**
 * Intro : le trait « ti » s'écrit, le point se pose, puis « team innovation »
 * sort de derrière le logo vers la droite. Ensuite l'intro recule dans la profondeur
 * et l'entrée avance jusqu'à nous (même langage que les passages entre dimensions).
 */
export default function Intro({ onReveal, onDone }) {
  const root = useRef(null);

  useGSAP((ctx, contextSafe) => {
    if (reduceMotion()) { onReveal(); onDone(); return; }
    let cancelled = false;
    const word = root.current.querySelector('.intro__word');
    const lines = root.current.querySelectorAll('.intro__word span');
    gsap.set('.intro__dot', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set(word, { width: 0 });
    gsap.set(lines, { xPercent: -110 });

    const start = contextSafe(() => {
      if (cancelled) return;
      const full = word.scrollWidth;
      const tl = gsap.timeline({ delay: 0.2 });
      tl.to('.intro__stroke--stem', { strokeDashoffset: 0, duration: 1.05, ease: 'power3.inOut' })
        .to('.intro__stroke--bar', { strokeDashoffset: 0, duration: 0.55, ease: 'power3.out' }, '-=0.4')
        .to('.intro__dot', { scale: 1, duration: 0.6, ease: 'back.out(3)' }, '-=0.15')
        // le nom glisse hors du logo : la colonne s'élargit, le logo se décale, le texte suit
        .to(word, { width: full, duration: 1.1, ease: 'expo.inOut' }, '+=0.05')
        .to(lines, { xPercent: 0, duration: 1.1, ease: 'expo.inOut', stagger: 0.08 }, '<')
        .add(() => {
          const main = document.querySelector('main[data-dim]');
          onReveal();
          gsap.timeline({ onComplete: () => { root.current && (root.current.style.display = 'none'); onDone(); } })
            .to(root.current, { scale: 0.9, filter: 'blur(10px)', opacity: 0, duration: 1.1, ease: 'expo.inOut' }, 0)
            .fromTo(main, { scale: 1.06, opacity: 0, filter: 'blur(8px)' }, {
              scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out',
              clearProps: 'transform,opacity,filter',
            }, 0.35);
        }, '+=0.55');
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
    return () => { cancelled = true; };
  }, { scope: root });

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="intro__lockup">
        <svg className="intro__logo" viewBox="0 0 256 256">
          <g transform="translate(10 4)">
            <path className="intro__stroke intro__stroke--stem" pathLength="1" d="M96 40V164A40 40 0 0 0 176 164V96" />
            <path className="intro__stroke intro__stroke--bar" pathLength="1" d="M60 96H136" />
            <circle className="intro__dot" cx="176" cy="48" r="18" />
          </g>
        </svg>
        <p className="intro__word"><span>team</span><span>innovation</span></p>
      </div>
    </div>
  );
}
