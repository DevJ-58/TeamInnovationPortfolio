import { useRef, useState } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import Next from '../components/Next';
import '../styles/victoire.css';

// Rayons de la gloire : des traits, jamais de dégradé
const RAYS = Array.from({ length: 40 }, (_, i) => i * 9);
// Lauriers : des feuilles posées le long d'un arc
const leaves = (side) => Array.from({ length: 9 }, (_, i) => {
  const a = ((side < 0 ? 200 - i * 16 : -20 + i * 16) * Math.PI) / 180;
  const r = 232;
  const x = 300 + Math.cos(a) * r, y = 300 + Math.sin(a) * r;
  const rot = (a * 180) / Math.PI + (side < 0 ? -90 + 28 : 90 - 28);
  return { x, y, rot, s: 1 - i * 0.045 };
});
const LAUREL = [...leaves(-1), ...leaves(1)];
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

  useEnter(root, (tl) => {
    tl.from('.glory__ray', { scaleY: 0, transformOrigin: '50% 100%', stagger: { each: 0.015, from: 'center' }, duration: 1.2, ease: 'expo.out' }, 0)
      .from('.medal', { y: -window.innerHeight, rotate: -25, duration: 1.4, ease: 'bounce.out' }, 0.2)
      .from('.laurel__leaf', { scale: 0, opacity: 0, transformOrigin: '50% 50%', stagger: 0.04, duration: 0.6, ease: 'back.out(2.5)' }, 0.9)
      .from('.medal__stroke', { strokeDashoffset: 1, duration: 1.2, ease: 'power3.inOut' }, 0.9)
      .from('.medal__dot', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(4)' }, 1.8)
      .from('.vic-head__date > *', { opacity: 0, y: 20, stagger: 0.08, duration: 0.8 }, 1.1);
  });

  useGSAP(() => {
    if (reduceMotion()) { setHour(24); timeRef.current.textContent = '24:00'; return; }
    gsap.fromTo('.glory', { rotate: 0 }, { rotate: 40, ease: 'none', scrollTrigger: { trigger: '.vic-head', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.medal', { y: 0 }, { y: -80, ease: 'none', scrollTrigger: { trigger: '.vic-head', start: 'top top', end: 'bottom top', scrub: true } });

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
        <svg className="glory" viewBox="0 0 1000 1000" aria-hidden="true">
          {RAYS.map((r, i) => <rect key={r} className={`glory__ray${i % 2 ? ' is-thin' : ''}`} x={i % 2 ? 498.5 : 496} y="0" width={i % 2 ? 3 : 8} height="500" transform={`rotate(${r} 500 500)`} />)}
        </svg>
        <div className="medal" aria-hidden="true">
          <svg viewBox="0 0 600 600" className="medal__svg">
            <circle cx="300" cy="300" r="196" className="medal__disc" />
            <circle cx="300" cy="300" r="172" className="medal__inner" />
            <g className="laurel">
              {LAUREL.map((l, i) => (
                <ellipse key={i} className="laurel__leaf" cx={l.x} cy={l.y} rx={15 * l.s} ry={34 * l.s} transform={`rotate(${l.rot} ${l.x} ${l.y})`} />
              ))}
            </g>
            <g transform="translate(176 166) scale(0.94)">
              <path className="medal__stroke" pathLength="1" d="M96 40V164A40 40 0 0 0 176 164V96" />
              <path className="medal__stroke" pathLength="1" d="M60 96H136" />
              <circle className="medal__dot" cx="176" cy="48" r="18" />
            </g>
          </svg>
        </div>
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
        <p className="soon__title">Il arrive ici, <em>très bientôt.</em></p>
        <p className="dim-head__lede">On documente le prototype présenté en finale : captures, démo et coulisses.</p>
      </section>

      <Next from="victoire" />
    </main>
  );
}
