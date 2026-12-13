import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import Next from '../components/Next';
import PortalLink from '../components/PortalLink';
import Rosette from '../components/Rosette';
import '../styles/victoire.css';

const HOURS = [
  [0, 'Le sujet est dévoilé', 'Secret jusqu\'au top départ.'],
  [3, "L'idée tient debout", 'On tranche vite, on se répartit le trait.'],
  [9, 'Le prototype respire', 'Back, IA, interface : tout se branche.'],
  [16, 'On casse, on recommence', 'La nuit sert à ça.'],
  [22, 'Version figée', 'Plus une ligne. On prépare le pitch.'],
  [24, 'Fin du code', 'Rendez-vous le 12 décembre, sur scène.'],
];
const PODIUM = [0.46, 0.7, 1, 0.58, 0.36];

/** Dimension 03 — La victoire : l'Aduti Hackathon. */
export default function Victoire() {
  const root = useRef(null);
  const [hour, setHour] = useState(0);
  const timeRef = useRef(null);
  const stage = useRef(null);
  const trophy = useRef(null);

  // Le trophée en 3D : chargé à part, arrêté quand l'en-tête sort de l'écran
  useEffect(() => {
    let alive = true, io, move;
    import('../lib/trophy').then(({ Trophy }) => {
      if (!alive || !stage.current) return;
      const t = (trophy.current = new Trophy(stage.current));
      if (reduceMotion()) { t.rise = t.reveal = 1; t.frame(); return; }
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? t.start() : t.stop()));
      io.observe(stage.current);
      move = (e) => t.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      addEventListener('pointermove', move, { passive: true });
    });
    return () => { alive = false; io?.disconnect(); move && removeEventListener('pointermove', move); trophy.current?.dispose(); trophy.current = null; };
  }, []);

  useEnter(root, (tl) => {
    tl.from('.vic-stage', { opacity: 0, scale: 0.9, duration: 1.6 }, 0)
      .fromTo('.rosette__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, stagger: 0.06, ease: 'power2.inOut' }, 0.1)
      .fromTo('.rosette__ticks', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 1)
      .from('.vic-head__date > *', { opacity: 0, y: 20, stagger: 0.08, duration: 0.8 }, 0.8);
  });

  useGSAP(() => {
    if (reduceMotion()) { setHour(24); timeRef.current.textContent = '24:00'; return; }
    ScrollTrigger.create({ trigger: '.vic-head', start: 'top top', end: 'bottom top', onUpdate: (st) => trophy.current?.setScroll(st.progress) });
    // La rosace tourne avec le défilement, ses bandes en sens contraire : lent, mécanique, précis
    const head = { trigger: '.vic-head', start: 'top top', end: 'bottom top', scrub: true };
    gsap.fromTo('.rosette__ring', { rotation: 0 }, { rotation: 24, ease: 'none', svgOrigin: '0 0', scrollTrigger: head });
    gsap.fromTo('.rosette__outer', { rotation: 0 }, { rotation: -18, ease: 'none', svgOrigin: '0 0', scrollTrigger: head });
    gsap.fromTo('.rosette__inner', { rotation: 0 }, { rotation: 30, ease: 'none', svgOrigin: '0 0', scrollTrigger: head });
    gsap.fromTo('.vic-rose', { scale: 1 }, { scale: 1.25, ease: 'none', scrollTrigger: head });

    // Les 24 heures : l'horloge avance avec le défilement
    const clock = { h: 0 };
    gsap.timeline({ scrollTrigger: { trigger: '.night', start: 'top top', end: '+=300%', pin: true, scrub: 0.6 } })
      .fromTo(clock, { h: 0 }, { h: 24, ease: 'none', duration: 1, onUpdate: () => {
        const hh = Math.floor(clock.h), mm = Math.floor((clock.h - hh) * 60);
        timeRef.current.innerHTML = `${String(hh).padStart(2, '0')}<span>:</span>${String(mm).padStart(2, '0')}`;
        setHour(hh);
      } })
      .fromTo('.night__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);

    // La finale : le podium sort du sol
    gsap.fromTo('.podium__bar', { scaleY: 0 }, {
      scaleY: 1, transformOrigin: '50% 100%', ease: 'expo.out', duration: 1.6, stagger: { each: 0.12, from: 'edges' },
      scrollTrigger: { trigger: '.final', start: 'top 55%', toggleActions: 'play none none reverse' },
    });
    gsap.fromTo('.podium__crown', { y: -120, opacity: 0 }, { y: 0, opacity: 1, ease: 'bounce.out', duration: 1.2, delay: 1, scrollTrigger: { trigger: '.final', start: 'top 55%', toggleActions: 'play none none reverse' } });

    // Le prix : le compteur monte
    const n = { v: 0 };
    const el = root.current.querySelector('.prize__num');
    gsap.fromTo(n, { v: 0 }, {
      v: 204000, duration: 2.2, ease: 'expo.out',
      onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString('fr-FR'); },
      scrollTrigger: { trigger: '.prize', start: 'top 65%', toggleActions: 'play none none reverse' },
    });
    gsap.fromTo('.stamp', { scale: 2.6, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: -12, duration: 0.7, ease: 'back.out(2)', scrollTrigger: { trigger: '.prize', start: 'top 45%', toggleActions: 'play none none reverse' } });
  }, { scope: root });

  const step = [...HOURS].reverse().find(([t]) => hour >= t - 0.001) || HOURS[0];

  return (
    <main className="dim dim--victoire" ref={root} data-dim="victoire">
      <header className="dim-head vic-head">
        <p className="dim-head__coord">Dimension 03 / 05<br />La victoire · Aduti Hackathon</p>
        <div className="vic-rose"><Rosette /></div>
        <canvas className="vic-stage" ref={stage} aria-hidden="true" />
        <h1 className="dim-head__title vic-head__title">
          <span className="mask"><span>Premiers.</span></span>
        </h1>
        <p className="vic-head__date"><span>Aduti Hackathon</span><span>INP-HB · Yamoussoukro</span><span>12 · 12 · 2026</span></p>
      </header>

      <section className="night" aria-label="Les 24 heures de code">
        <div className="night__clock">
          <svg viewBox="0 0 400 400" className="night__svg" aria-hidden="true">
            <circle cx="200" cy="200" r="180" className="night__track" />
            <circle cx="200" cy="200" r="180" className="night__arc" pathLength="1" transform="rotate(-90 200 200)" />
            {Array.from({ length: 24 }, (_, i) => (
              <rect key={i} x="198.5" y="34" width="3" height={i % 6 ? 10 : 22} className="night__tick" transform={`rotate(${i * 15} 200 200)`} />
            ))}
          </svg>
          <p className="night__time" ref={timeRef}>00<span>:</span>00</p>
        </div>
        <div className="night__text">
          <p className="next__kicker">24 heures de code · INP-HB</p>
          <p className="night__step" key={step[1]}>{step[1]}</p>
          <p className="night__sub">{step[2]}</p>
          <ol className="night__list" aria-label="Les étapes">
            {HOURS.map(([t, l]) => <li key={t} className={hour >= t - 0.001 ? 'is-done' : ''}><span>{String(t).padStart(2, '0')}h</span>{l}</li>)}
          </ol>
        </div>
      </section>

      <section className="final" aria-label="La finale">
        <div className="final__text">
          <p className="next__kicker">12 décembre · Grand Amphi de l'INP-HB</p>
          <h2 className="final__title">Cinq finalistes.<br />Une scène.<br /><em>Un nom.</em></h2>
          <p className="dim-head__lede">Le hackathon IA inter-universitaire de l'ADUTI Digital Day. Un pitch devant le jury et le public, avec la version figée du prototype. À la fin, c'est notre trait qu'on a appelé.</p>
        </div>
        <div className="podium" aria-label="Podium : Team Innovation au centre, première">
          {PODIUM.map((v, i) => (
            <div className={`podium__col${i === 2 ? ' is-us' : ''}`} key={i}>
              {i === 2 && (
                <svg className="podium__crown" viewBox="0 0 256 256" aria-hidden="true">
                  <g transform="translate(10 4)"><path d="M96 40V164A40 40 0 0 0 176 164V96" /><path d="M60 96H136" /><circle cx="176" cy="48" r="18" /></g>
                </svg>
              )}
              <div className="podium__bar" style={{ height: `${v * 100}%` }}>
                <span>{i === 2 ? '1' : ''}</span>
              </div>
              <p className="podium__label">{i === 2 ? 'Team Innovation' : 'Finaliste'}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="prize" aria-label="Le prix">
        <p className="next__kicker">Le prix</p>
        <p className="prize__line"><span className="prize__num">204 000</span> <span className="prize__unit">F CFA</span></p>
        <p className="prize__sub">Et surtout : la preuve que chaque nuit blanche comptait.</p>
        <div className="stamp" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <defs><path id="stamp-path" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" /></defs>
            <circle cx="100" cy="100" r="96" className="stamp__disc" />
            <text><textPath href="#stamp-path" textLength="460">VAINQUEURS · ADUTI 2026 · VAINQUEURS ·</textPath></text>
            <text x="100" y="122" className="stamp__one">1</text>
          </svg>
        </div>
      </section>

      <section className="soon" aria-label="Le projet vainqueur">
        <p className="next__kicker">Le projet vainqueur</p>
        <p className="soon__title">Allô <em>Planteur.</em></p>
        <p className="dim-head__lede">Le planteur photographie une feuille ou une cabosse. L'application reconnaît la culture, identifie la maladie et renvoie une fiche conseil validée par des conseillers agricoles. Cacao, anacarde, manioc.</p>
        <PortalLink to="/projets#allo" title="Allô Planteur" className="soon__go">Entrer dans le projet <span aria-hidden="true">→</span></PortalLink>
      </section>

      <Next from="victoire" />
    </main>
  );
}
