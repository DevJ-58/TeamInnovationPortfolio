import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion, finePointer } from '../lib/gsap';
import { scrollToTarget } from '../lib/lenis';
import Logo from './Logo';

/** Scène 00 — L'entrée : un monde en 3D qu'on traverse en défilant. */
export default function Hero({ entered }) {
  const root = useRef(null);
  const canvasRef = useRef(null);
  const world = useRef(null);

  /* Le monde 3D */
  useEffect(() => {
    let w;
    let cancelled = false;
    const fontsReady = document.fonts
      ? Promise.all([document.fonts.load('800 100px "Bricolage Grotesque Variable"'), document.fonts.load('600 40px "Inter Variable"')])
      : Promise.resolve();
    // Three.js est chargé à part : la page s'affiche sans l'attendre
    Promise.all([fontsReady, import('../lib/world')]).then(([, { World }]) => {
      if (cancelled) return;
      try {
        w = world.current = new World(canvasRef.current, { reduce: reduceMotion() });
      } catch {
        root.current.classList.add('no-webgl');
        return;
      }
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? w.start() : w.stop()));
      io.observe(root.current);
      w._io = io;
      ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
      if (w) { w._io?.disconnect(); w.dispose(); }
      world.current = null;
    };
  }, []);

  /* Pointeur : regard de la caméra + survol des fragments */
  useEffect(() => {
    if (!finePointer()) return;
    const canvas = canvasRef.current;
    const move = (e) => {
      const w = world.current;
      if (!w) return;
      w.setPointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
      if (e.target === canvas) {
        const hit = w.pick(e.clientX, e.clientY);
        if (hit) canvas.setAttribute('data-hover', '');
        else canvas.removeAttribute('data-hover');
      }
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);

  /* État initial avant l'ouverture du monde */
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.set('.word', { yPercent: 110 });
    gsap.set('.hero__canvas', { opacity: 0, scale: 1.08 });
    gsap.set(['.hero__ui .ui', '.badge'], { opacity: 0 });
    gsap.set(document.querySelectorAll('.nav > *'), { opacity: 0, y: -20 });
  }, { scope: root });

  /* Entrée en scène, déclenchée par l'intro */
  useGSAP(() => {
    if (!entered || reduceMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.hero__canvas', { opacity: 1, scale: 1, duration: 2.2 }, 0)
      .to('.word', { yPercent: 0, duration: 1.4, stagger: 0.09 }, 0.15)
      .to(document.querySelectorAll('.nav > *'), { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.4)
      .fromTo(['.hero__ui .ui', '.badge'], { y: 24 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 }, 0.55);
  }, { scope: root, dependencies: [entered] });

  /* Défilement : le voyage */
  useGSAP(() => {
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: '+=420%', scrub: 1.2,
        pin: '.hero__stage', anticipatePin: 1,
        onUpdate: (self) => world.current?.setProgress(self.progress),
      },
    });
    tl.to('.line--team', { xPercent: -60, opacity: 0, duration: 0.12 }, 0)
      .to('.line--inno', { xPercent: 40, opacity: 0, duration: 0.12 }, 0)
      .to('.hero__ui', { opacity: 0, y: -30, duration: 0.08 }, 0)
      .to('.progress span', { scaleX: 1, duration: 1 }, 0)
      // repères pendant la traversée
      .to('.waypoint--1', { opacity: 1, duration: 0.05 }, 0.2).to('.waypoint--1', { opacity: 0, duration: 0.05 }, 0.33)
      .to('.waypoint--2', { opacity: 1, duration: 0.05 }, 0.5).to('.waypoint--2', { opacity: 0, duration: 0.05 }, 0.63)
      .to('.waypoint--3', { opacity: 1, duration: 0.06 }, 0.86)
      .to('.hero__canvas', { opacity: 0, duration: 0.06 }, 0.94);
  }, { scope: root });

  return (
    <section className="hero" id="entree" ref={root} aria-label="Team Innovation">
      <div className="hero__stage">
        <canvas className="hero__canvas" ref={canvasRef} aria-hidden="true" />

        <h1 className="hero__title">
          <span className="line line--team"><span className="word">Team</span></span>
          <span className="line line--inno"><span className="word">Innovation</span></span>
        </h1>

        <div className="hero__ui">
          <p className="ui ui--chapter"><span className="ui__num">00</span><span>L'entrée</span></p>
          <p className="ui ui--intro">Cinq étudiants développeurs. Des nuits de code, des hackathons, des idées qui deviennent des produits. <strong>Entrez dans notre monde.</strong></p>
          <p className="ui ui--hint">Bougez la souris · survolez</p>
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

        <div className="waypoints" aria-hidden="true">
          <div className="waypoint waypoint--1">
            <p className="waypoint__kicker">On suit le trait</p>
            <p className="waypoint__title">Une idée,<br /><em>cinq</em> têtes.</p>
          </div>
          <div className="waypoint waypoint--2">
            <p className="waypoint__kicker">Chaque hackathon</p>
            <p className="waypoint__title">On apprend.<br />On <em>recommence</em>.</p>
          </div>
          <div className="waypoint waypoint--3">
            <p className="waypoint__kicker"><span className="ui__num">01</span> L'étincelle</p>
            <p className="waypoint__title">Tout commence<br />par une <em>idée</em>.</p>
          </div>
        </div>

        <div className="progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
