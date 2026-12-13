import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion, finePointer } from '../lib/gsap';
import { getLenis } from '../lib/lenis';
import { enterDelay } from '../lib/portal';
import { portals } from '../data/dimensions';
import Logo from './Logo';
import Glyph from './Glyph';
import PortalLink from './PortalLink';

/** Scène 00 — L'entrée : un monde en 3D qu'on traverse en défilant. */
export default function Hero({ entered }) {
  const root = useRef(null);
  const canvasRef = useRef(null);
  const world = useRef(null);
  const st = useRef(null);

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
    gsap.set(document.querySelectorAll('.top > *, .dock'), { opacity: 0, y: -20 });
  }, { scope: root });

  /* Entrée en scène, déclenchée par l'intro */
  useGSAP(() => {
    if (!entered || reduceMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' }, delay: enterDelay() - 0.1 })
      .to('.hero__canvas', { opacity: 1, scale: 1, duration: 2.2 }, 0)
      .to('.word', { yPercent: 0, duration: 1.4, stagger: 0.09 }, 0.15)
      .to(document.querySelectorAll('.top > *, .dock'), { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.4)
      .fromTo(['.hero__ui .ui', '.badge'], { y: 24 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 }, 0.55);
  }, { scope: root, dependencies: [entered] });

  /* Défilement : le voyage, jusqu'au carrefour des portails.
     Toujours des fromTo : les valeurs de départ ne dépendent pas de l'état au moment du calcul
     (c'est ce qui vidait la scène au retour). */
  useGSAP(() => {
    if (reduceMotion()) { root.current.classList.add('is-hub'); return; }
    const hub = root.current;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: '+=520%', scrub: 1.2,
        pin: '.hero__stage', anticipatePin: 1,
        onUpdate: (self) => {
          world.current?.setProgress(self.progress);
          hub.classList.toggle('is-hub', self.progress > 0.86);
        },
      },
    });
    st.current = tl.scrollTrigger;
    const show = (sel, at, out) => {
      tl.fromTo(sel, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.05 }, at);
      if (out) tl.fromTo(sel, { opacity: 1, y: 0 }, { opacity: 0, y: -40, immediateRender: false, duration: 0.05 }, out);
    };
    tl.fromTo('.line--team', { xPercent: 0, opacity: 1 }, { xPercent: -60, opacity: 0, duration: 0.12 }, 0)
      .fromTo('.line--inno', { xPercent: 0, opacity: 1 }, { xPercent: 40, opacity: 0, duration: 0.12 }, 0)
      .fromTo('.hero__ui', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.08 }, 0)
      .fromTo('.progress span', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
    show('.waypoint--1', 0.15, 0.28);
    show('.waypoint--2', 0.37, 0.5);
    show('.waypoint--3', 0.59, 0.74);
    tl.fromTo('.hub__title .hub__l', { yPercent: 110 }, { yPercent: 0, stagger: 0.02, duration: 0.06 }, 0.8)
      .fromTo('.hub__kicker', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.8)
      .fromTo('.hub__door', { opacity: 0, y: 120 }, { opacity: 1, y: 0, stagger: 0.015, duration: 0.07 }, 0.83)
      .fromTo('.progress', { opacity: 1 }, { opacity: 0, duration: 0.04 }, 0.92);
  }, { scope: root });

  const toHub = (e) => {
    e.preventDefault();
    const l = getLenis();
    if (l && st.current) l.scrollTo(st.current.end, { duration: 3.2 });
  };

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
          <a className="ui ui--cue" href="#carrefour" data-hover onClick={toHub}>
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
            <p className="waypoint__kicker">Pas encore des experts</p>
            <p className="waypoint__title">Apprendre,<br />créer, <em>bâtir</em>.</p>
          </div>
        </div>

        <nav className="hub" id="carrefour" aria-label="Les dimensions">
          <p className="hub__kicker"><span className="ui__num">00</span> Le carrefour · fin du couloir</p>
          <h2 className="hub__title">
            <span className="hub__m"><span className="hub__l">Cinq dimensions.</span></span>
            <span className="hub__m"><span className="hub__l">Choisissez <em>votre porte.</em></span></span>
          </h2>
          <ul className="hub__doors">
            {portals.map((d) => (
              <li key={d.id} className="hub__door">
                <PortalLink to={d.path} className={`door door--${d.id}`}>
                  <span className="door__num">{d.num}</span>
                  <Glyph name={d.glyph} className="glyph door__glyph" />
                  <span className="door__name">{d.name}</span>
                  <span className="door__line">{d.line}</span>
                </PortalLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
