import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { hackathons } from '../data/hackathons';
import { DOTS, ROUTES, ABIDJAN, VIEW } from '../lib/africa';
import Next from '../components/Next';
import WorldBg from '../components/WorldBg';
import '../styles/parcours.css';

const [abihack, vibeathon, clapay] = hackathons;
const BARS = Array.from({ length: 44 }, (_, i) => i);
const CODE = [
  ['// prompt', "Une app qui écoute le moteur d'une voiture"],
  ['const', 'son = await micro.ecoute(15);'],
  ['const', 'diag = modele.analyse(son);'],
  ['if', "(diag.anomalie) alerte('À vérifier');"],
  ['npm', 'run demo'],
];

function Meta({ h }) {
  return (
    <dl className="room__meta">
      <div><dt>Date</dt><dd>{h.date}</dd></div>
      <div><dt>Lieu</dt><dd>{h.place}</dd></div>
      <div><dt>Format</dt><dd>{h.kind}</dd></div>
      <div><dt>Contexte</dt><dd>{h.by}</dd></div>
      <div><dt>Notre projet</dt><dd className="room__proj">{h.project}</dd></div>
    </dl>
  );
}

/** Dimension 02 — Le parcours : trois terrains, trois mondes qu'on traverse à l'horizontale. */
export default function Parcours() {
  const root = useRef(null);

  useEnter(root, (tl) => {
    tl.from('.route__line', { strokeDashoffset: 1, duration: 2, ease: 'power3.inOut' }, 0.3)
      .from('.route__stop', { scale: 0, transformOrigin: '50% 50%', stagger: 0.25, duration: 0.6, ease: 'back.out(3)' }, 0.6);
  });

  useGSAP(() => {
    if (reduceMotion()) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.rooms', start: 'top top', end: '+=520%', pin: true, scrub: 1 },
    });
    // Salle 1 — Abihack : le continent converge vers Abidjan
    tl.fromTo('.africa__dot', { opacity: 0.08 }, { opacity: 1, stagger: { each: 0.002, from: 'random' }, duration: 0.6 }, 0)
      .fromTo('.africa__route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.05, duration: 0.8 }, 0.2)
      .fromTo('.africa__here', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 1)
      .fromTo('.room--abihack .room__text > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.4 }, 0.1)
      // vers la salle 2
      .to('.rooms__track', { x: () => -innerWidth, duration: 1.6, ease: 'power2.inOut' }, 1.6)
      .fromTo('.wave i', { scaleY: 0.06 }, { scaleY: (i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 0.42)) * (0.5 + 0.5 * Math.sin(i * 0.13)), stagger: 0.012, duration: 0.6 }, 2.4)
      .fromTo('.code__line', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', stagger: 0.25, duration: 0.3 }, 2.8)
      .to('.wave i', { scaleY: (i) => 0.12 + 0.88 * Math.abs(Math.cos(i * 0.31)), stagger: 0.008, duration: 0.8 }, 3.8)
      .fromTo('.room--vibeathon .room__text > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.4 }, 2.6)
      // vers la salle 3
      .to('.rooms__track', { x: () => -2 * innerWidth, duration: 1.6, ease: 'power2.inOut' }, 4.8)
      // Clapay : le trait se sépare, l'équipe se divise sur deux fronts
      .fromTo('.split__top', { xPercent: 0 }, { xPercent: -9, duration: 1 }, 6.2)
      .fromTo('.split__bot', { xPercent: 0 }, { xPercent: 9, duration: 1 }, 6.2)
      .fromTo('.split__gap', { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 6.3)
      .fromTo('.halves__t', { x: 0, rotate: 0 }, { x: -70, rotate: -8, duration: 1 }, 6.2)
      .fromTo('.halves__i', { x: 0, rotate: 0 }, { x: 70, rotate: 8, duration: 1 }, 6.2)
      .fromTo('.room--clapay .room__text > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.4 }, 6.4)
      .to({}, { duration: 0.6 });
  }, { scope: root });

  return (
    <>
    <WorldBg kind="terrain" />
    <main className="dim dim--parcours" ref={root} data-dim="parcours">
      <header className="dim-head parcours-head">
        <p className="dim-head__coord">Dimension 02 / 05<br />Le parcours · 3 terrains</p>
        <svg className="route" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
          <path className="route__line" pathLength="1" vectorEffect="non-scaling-stroke" d="M20 180C200 180 220 60 420 60S640 170 820 150S1060 40 1180 40" />
          <circle className="route__stop" cx="20" cy="180" r="12" />
          <circle className="route__stop" cx="420" cy="60" r="12" />
          <circle className="route__stop" cx="820" cy="150" r="12" />
          <circle className="route__stop route__stop--end" cx="1180" cy="40" r="18" />
        </svg>
        <h1 className="dim-head__title">
          <span className="mask"><span>Chaque terrain</span></span>
          <span className="mask"><span>nous a <em>construits.</em></span></span>
        </h1>
        <p className="dim-head__lede">On ne compte pas les places, on compte ce qu'on rapporte. Trois hackathons, trois façons d'apprendre. Défilez : chaque salle a son propre monde.</p>
      </header>

      <section className="rooms" aria-label="Les hackathons">
        <div className="rooms__track">
          {/* Salle 1 */}
          <article className="room room--abihack">
            <div className="room__visual">
              <svg className="africa" viewBox={VIEW} aria-label="Carte de l'Afrique : des équipes de tout le continent convergent vers Abidjan">
                {DOTS.map(([x, y], i) => <circle key={i} className="africa__dot" cx={x} cy={y} r="3.4" />)}
                {ROUTES.map((r, i) => <path key={i} className="africa__route" d={r.d} pathLength="1" />)}
                <g className="africa__here">
                  <circle cx={ABIDJAN[0]} cy={ABIDJAN[1]} r="22" className="africa__ring" />
                  <circle cx={ABIDJAN[0]} cy={ABIDJAN[1]} r="9" className="africa__pin" />
                </g>
                <text x={ABIDJAN[0] + 34} y={ABIDJAN[1] + 8} className="africa__label">Abidjan</text>
              </svg>
            </div>
            <div className="room__text">
              <p className="room__tag">{abihack.tag}</p>
              <h2 className="room__title">{abihack.name}</h2>
              <p className="room__story">{abihack.story}</p>
              <Meta h={abihack} />
            </div>
          </article>

          {/* Salle 2 */}
          <article className="room room--vibeathon">
            <div className="room__text">
              <p className="room__tag">{vibeathon.tag}</p>
              <h2 className="room__title">{vibeathon.name}</h2>
              <p className="room__story">{vibeathon.story}</p>
              <Meta h={vibeathon} />
            </div>
            <div className="room__visual vibe">
              <div className="wave" aria-hidden="true">{BARS.map((i) => <i key={i} />)}</div>
              <div className="code" aria-label="Coder avec l'IA">
                <p className="code__bar"><span /><span /><span /><b>vibe.js · avec l'IA</b></p>
                {CODE.map(([k, t], i) => (
                  <p className="code__line" key={i}><span className="code__n">{i + 1}</span><span className="code__k">{k}</span> {t}</p>
                ))}
                <p className="code__ai"><b>IA</b> Suggestion acceptée · l'humain décide</p>
              </div>
            </div>
          </article>

          {/* Salle 3 */}
          <article className="room room--clapay">
            <div className="room__visual split">
              <div className="split__word" aria-hidden="true">
                <span className="split__top">{clapay.name}</span>
                <span className="split__bot">{clapay.name}</span>
                <span className="split__gap" />
              </div>
              <svg className="halves" viewBox="0 0 256 256" aria-hidden="true">
                <g transform="translate(10 4)">
                  <g className="halves__t"><path d="M96 40V164A40 40 0 0 0 176 164V96" /><path d="M60 96H136" /></g>
                  <circle className="halves__i" cx="176" cy="48" r="18" />
                </g>
              </svg>
            </div>
            <div className="room__text">
              <p className="room__tag">{clapay.tag}</p>
              <h2 className="room__title sr-only">{clapay.name}</h2>
              <p className="room__story">{clapay.story}</p>
              <Meta h={clapay} />
            </div>
          </article>
        </div>
      </section>

      <Next from="parcours" kicker="Et puis, un 12 décembre…" />
    </main>
    </>
  );
}
