import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion, finePointer } from '../lib/gsap';
import { scrollToTarget } from '../lib/lenis';
import { team } from '../data/team';
import Logo from './Logo';
import monoLg from '../assets/img/team-mono-1600.webp';
import monoSm from '../assets/img/team-mono-900.webp';
import colorLg from '../assets/img/team-color-1600.webp';
import colorSm from '../assets/img/team-color-900.webp';

const SIZES = '(max-width: 800px) 140vw, 75vw';

export default function Hero({ entered }) {
  const root = useRef(null);
  const peopleRef = useRef(null);
  const colorRef = useRef(null);
  const lensRef = useRef(null);
  const [active, setActive] = useState(null);

  /* État initial (caché) avant l'ouverture du monde */
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.set('.word', { yPercent: 110 });
    gsap.set('.people', { y: '18vh', scale: 0.92, opacity: 0, transformOrigin: '50% 100%' });
    gsap.set(['.hero__ui .ui', '.badge', '.floor'], { opacity: 0 });
    gsap.set(document.querySelectorAll('.nav > *'), { opacity: 0, y: -20 });
  }, { scope: root });

  /* Entrée en scène, déclenchée par l'intro */
  useGSAP(() => {
    if (!entered || reduceMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.word', { yPercent: 0, duration: 1.4, stagger: 0.08 }, 0)
      .to('.people', { y: 0, scale: 1, opacity: 1, duration: 1.6 }, 0.15)
      .to('.floor', { opacity: 1, duration: 2 }, 0)
      .to(document.querySelectorAll('.nav > *'), { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.4)
      .fromTo(['.hero__ui .ui', '.badge'], { y: 24 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 }, 0.55);
  }, { scope: root, dependencies: [entered] });

  /* Parallaxe 3D au pointeur */
  useGSAP(() => {
    if (reduceMotion() || !finePointer()) return;
    const world = root.current.querySelector('.hero__world');
    const rotX = gsap.quickTo(world, 'rotationX', { duration: 1.2, ease: 'power3.out' });
    const rotY = gsap.quickTo(world, 'rotationY', { duration: 1.2, ease: 'power3.out' });
    const layers = [...root.current.querySelectorAll('[data-depth]')].map((el) => ({
      d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }),
    }));
    const move = (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      rotY(nx * 6); rotX(-ny * 4);
      layers.forEach((l) => { l.x(nx * 40 * l.d); l.y(ny * 24 * l.d); });
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, { scope: root });

  /* Loupe : la vraie couleur sous le curseur */
  useGSAP(() => {
    if (!finePointer()) return;
    const img = colorRef.current;
    const lens = lensRef.current;
    const people = peopleRef.current;
    const st = { r: 0, mx: -999, my: -999 };
    const render = () => {
      img.style.setProperty('--lr', `${st.r}px`);
      img.style.setProperty('--mx', `${st.mx}px`);
      img.style.setProperty('--my', `${st.my}px`);
    };
    const toMx = gsap.quickTo(st, 'mx', { duration: 0.5, ease: 'power3.out', onUpdate: render });
    const toMy = gsap.quickTo(st, 'my', { duration: 0.5, ease: 'power3.out', onUpdate: render });
    const lx = gsap.quickTo(lens, 'x', { duration: 0.5, ease: 'power3.out' });
    const ly = gsap.quickTo(lens, 'y', { duration: 0.5, ease: 'power3.out' });
    const enter = () => {
      gsap.to(st, { r: 130, duration: 0.7, ease: 'expo.out', onUpdate: render });
      gsap.to(lens, { scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out' });
    };
    const leave = () => {
      gsap.to(st, { r: 0, duration: 0.5, ease: 'expo.out', onUpdate: render });
      gsap.to(lens, { scale: 0, opacity: 0, duration: 0.5, ease: 'expo.out' });
    };
    const move = (e) => {
      const b = img.getBoundingClientRect();
      toMx(e.clientX - b.left); toMy(e.clientY - b.top);
      lx(e.clientX); ly(e.clientY);
    };
    people.addEventListener('pointerenter', enter);
    people.addEventListener('pointerleave', leave);
    people.addEventListener('pointermove', move);
    return () => {
      people.removeEventListener('pointerenter', enter);
      people.removeEventListener('pointerleave', leave);
      people.removeEventListener('pointermove', move);
    };
  }, { scope: root });

  /* Défilement : on traverse la scène, puis on passe le portail */
  useGSAP(() => {
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: '+=220%', scrub: 1, pin: '.hero__stage', anticipatePin: 1 },
    });
    tl.to('.line--team', { xPercent: -38, opacity: 0.15 }, 0)
      .to('.line--inno', { xPercent: 30, opacity: 0.15 }, 0)
      .to('.hero__people', { scale: 1.32, yPercent: 10, transformOrigin: '50% 30%' }, 0)
      .to('.floor__grid', { backgroundPosition: '0px 640px' }, 0)
      .to('.hero__ui', { opacity: 0, y: -40, duration: 0.35 }, 0)
      .to('.portal', { scale: 1, duration: 0.25, ease: 'power2.out' }, 0.38)
      .to('.portal__inside', { opacity: 1, duration: 0.15 }, 0.52)
      .to('.portal', { scale: 9, duration: 0.45, ease: 'power2.in' }, 0.6)
      .to('.portal__inside', { scale: 0.32, duration: 0.45, ease: 'power2.in' }, 0.6)
      .to('.portal__inside', { opacity: 0, duration: 0.12 }, 0.9)
      .set('.hero__world', { autoAlpha: 0 }, 0.98);

    gsap.to('.floor__grid', { backgroundPosition: '+=0px 80px', duration: 4, repeat: -1, ease: 'none' });
    ScrollTrigger.refresh();
  }, { scope: root });

  const person = team.find((p) => p.id === active);

  return (
    <section className="hero" id="entree" ref={root} aria-label="Team Innovation">
      <div className="hero__stage">
        <div className="hero__world">
          <div className="floor" aria-hidden="true"><div className="floor__grid" /></div>

          <h1 className="hero__title" data-depth="-0.6">
            <span className="line line--team"><span className="word">Team</span></span>
            <span className="line line--inno"><span className="word">Innovation</span></span>
          </h1>

          <div className="hero__people" ref={peopleRef} data-depth="0.35" data-lens onPointerLeave={() => setActive(null)}>
            <img className="people people--mono" src={monoLg} srcSet={`${monoSm} 900w, ${monoLg} 1600w`} sizes={SIZES}
              alt="Les cinq membres de Team Innovation, vainqueurs de l'Aduti Hackathon, posant avec leur chèque"
              width="1599" height="1200" fetchPriority="high" decoding="async" />
            <img className="people people--color" ref={colorRef} src={colorLg} srcSet={`${colorSm} 900w, ${colorLg} 1600w`} sizes={SIZES}
              alt="" aria-hidden="true" width="1599" height="1200" decoding="async" />

            {/* Zones de survol : une par membre */}
            {team.map((p) => (
              <button key={p.id} className="zone" style={{ left: `${p.zone[0] * 100}%`, width: `${(p.zone[1] - p.zone[0]) * 100}%` }}
                aria-label={`${p.full}, ${p.role}`}
                onPointerEnter={() => setActive(p.id)}
                onFocus={() => setActive(p.id)}
                onClick={() => setActive((a) => (a === p.id ? null : p.id))} />
            ))}

            {person && (
              <div className="tag" key={person.id} style={{ left: `${person.x * 100}%`, top: `${person.y * 100}%` }}>
                <span className="tag__dot" />
                <span className="tag__card"><strong>{person.name}</strong><em>{person.role}</em></span>
              </div>
            )}
          </div>
        </div>

        <div className="hero__ui">
          <p className="ui ui--chapter"><span className="ui__num">00</span><span>L'entrée</span></p>
          <p className="ui ui--coords">Équipe de cinq développeurs<br />Côte d'Ivoire</p>
          <p className="ui ui--intro">Cinq étudiants. Des nuits de code, des hackathons, des idées qui deviennent des produits. <strong>Entrez dans notre monde.</strong></p>
          <a className="ui ui--cue" href="#chapitre-01" data-hover onClick={(e) => { e.preventDefault(); scrollToTarget('#chapitre-01'); }}>
            <span className="cue__line" /><span>Défiler pour entrer</span>
          </a>
          <div className="badge" aria-label="Lauréats de l'Aduti Hackathon, INP-HB 2026">
            <svg viewBox="0 0 200 200" className="badge__ring" aria-hidden="true">
              <defs><path id="badge-path" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1 -156 0" /></defs>
              <text><textPath href="#badge-path" textLength="486">LAURÉATS · ADUTI HACKATHON · INP-HB 2026 ·</textPath></text>
            </svg>
            <Logo className="badge__logo" />
          </div>
        </div>

        <div className="lens" ref={lensRef} aria-hidden="true"><span>couleur réelle</span></div>

        <div className="portal" aria-hidden="true">
          <div className="portal__inside">
            <p className="portal__kicker"><span className="ui__num">01</span> L'étincelle</p>
            <p className="portal__title">Tout commence<br />par une idée.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
