import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion, finePointer } from '../lib/gsap';
import { getLenis } from '../lib/lenis';
import { enterDelay } from '../lib/portal';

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
    gsap.set(['.hero__k', '.hero__cta'], { opacity: 0 });
  }, { scope: root });

  /* Entrée en scène, déclenchée par l'intro */
  useGSAP(() => {
    if (!entered || reduceMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' }, delay: enterDelay() - 0.1 })
      .to('.hero__canvas', { opacity: 1, scale: 1, duration: 2.2 }, 0)
      .to('.word', { yPercent: 0, duration: 1.4, stagger: 0.09 }, 0.15)
      .fromTo(['.hero__k', '.hero__cta'], { y: 24 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.12 }, 0.55);
  }, { scope: root, dependencies: [entered] });

  /* Défilement : le voyage, jusqu'au carrefour des portails.
     Toujours des fromTo : les valeurs de départ ne dépendent pas de l'état au moment du calcul
     (c'est ce qui vidait la scène au retour). */
  useGSAP(() => {
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: '+=520%', scrub: 1.2,
        pin: '.hero__stage', anticipatePin: 1,
        onUpdate: (self) => {
          world.current?.setProgress(self.progress);
        },
      },
    });
    st.current = tl.scrollTrigger;
    const show = (sel, at, out) => {
      tl.fromTo(sel, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.05 }, at);
      if (out) tl.fromTo(sel, { opacity: 1, y: 0 }, { opacity: 0, y: -40, immediateRender: false, duration: 0.05 }, out);
    };
    tl.fromTo('.hero__pitch', { opacity: 1, scale: 1, filter: 'blur(0px)' }, { opacity: 0, scale: 1.12, filter: 'blur(8px)', duration: 0.1 }, 0)
      .fromTo('.progress span', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
    show('.waypoint--1', 0.15, 0.28);
    show('.waypoint--2', 0.37, 0.5);
    show('.waypoint--3', 0.59, 0.74);
    tl.fromTo('.hero__endm > span', { yPercent: 110 }, { yPercent: 0, stagger: 0.03, duration: 0.07 }, 0.8)
      .fromTo('.hero__endk', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.8)
      .fromTo('.progress', { opacity: 1 }, { opacity: 0, duration: 0.04 }, 0.94);
  }, { scope: root });

  const toHub = (e) => {
    e.preventDefault();
    const l = getLenis();
    if (l && st.current) l.scrollTo(st.current.end, { duration: 3.6 });
  };

  return (
    <section className="hero" id="entree" ref={root} aria-label="Team Innovation">
      <div className="hero__stage">
        <canvas className="hero__canvas" ref={canvasRef} aria-hidden="true" />

        <div className="hero__pitch">
          <div className="hero__card">
          <p className="hero__k"><span>Team Innovation</span> · <span>Côte d'Ivoire</span> · <span>5 développeurs</span></p>
          <h1 className="hero__title">
            <span className="line"><span className="word">On transforme des problèmes</span></span>{' '}
            <span className="line"><span className="word">réels en <em>applications</em>, le temps</span></span>{' '}
            <span className="line"><span className="word">d'un hackathon.</span></span>
          </h1>
          <a className="hero__cta" href="#porte" data-hover onClick={toHub}>Entrer dans notre monde <span aria-hidden="true">↓</span></a>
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

        <div className="hero__end" aria-hidden="true">
          <p className="hero__endk">Fin du couloir</p>
          <p className="hero__endt"><span className="hero__endm"><span>Cinq mondes.</span></span><span className="hero__endm"><span>Un seul <em>trait.</em></span></span></p>
        </div>

        <div className="progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
