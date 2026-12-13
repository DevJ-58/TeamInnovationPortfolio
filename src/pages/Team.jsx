import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { team } from '../data/team';
import { photo } from '../data/photos';
import PortalLink from '../components/PortalLink';
import Next from '../components/Next';
import WorldBg from '../components/WorldBg';
import '../styles/team.css';

const N = team.length;
// Les cinq sommets du pentagone (le trait qui nous relie)
const PTS = team.map((_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
  return [500 + Math.cos(a) * 340, 520 + Math.sin(a) * 340];
});
const TRAIT = `M${PTS.map((p) => p.join(' ')).join(' L')} Z`;

/** Dimension 01 — L'équipe */
export default function Team() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(-1);

  useEnter(root, (tl) => {
    tl.from('.strip__cell', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, stagger: 0.08, ease: 'expo.inOut' }, 0);
  });

  useGSAP(() => {
    if (reduceMotion()) return;
    // Le carrousel : l'équipe tourne sur elle-même au défilement
    const ring = root.current.querySelector('.ring');
    gsap.fromTo(ring, { rotateY: 0 }, {
      rotateY: -(360 / N) * (N - 1), ease: 'none',
      scrollTrigger: {
        trigger: '.orbit', start: 'top top', end: `+=${(N - 1) * 70}%`, pin: true, scrub: 1,
        snap: { snapTo: 1 / (N - 1), duration: 0.6, ease: 'power3.inOut' },
        onUpdate: (s) => setActive(Math.round(s.progress * (N - 1))),
      },
    });
    gsap.fromTo('.orbit__ghost', { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.orbit', start: 'top top', end: `+=${(N - 1) * 70}%`, scrub: true } });

    // Le trait se dessine d'un membre à l'autre
    gsap.fromTo('.bond__trait', { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '.bond', start: 'top 70%', end: 'bottom 80%', scrub: 1 },
    });
    gsap.utils.toArray('.bond__node').forEach((n, i) => {
      gsap.fromTo(n, { scale: 0, transformOrigin: '50% 50%' }, {
        scale: 1, ease: 'back.out(2)', duration: 0.8,
        scrollTrigger: { trigger: '.bond', start: `top+=${i * 12}% 60%`, toggleActions: 'play none none reverse' },
      });
    });
    gsap.fromTo('.bond__center > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.1, scrollTrigger: { trigger: '.bond', start: 'center 70%', toggleActions: 'play none none reverse' } });
    ScrollTrigger.refresh();
  }, { scope: root });

  const m = team[active];

  return (
    <>
    <WorldBg kind="columns" />
    <main className="dim dim--team" ref={root} data-dim="equipe">
      <header className="dim-head team-head">
        <p className="dim-head__coord">Dimension 01 / 05<br />L'équipe · 5 membres</p>
        <div className="strip" onMouseLeave={() => setOpen(-1)}>
          {team.map((p, i) => (
            <PortalLink key={p.id} to={`/equipe/${p.id}`} title={p.first}
              className={`strip__cell${open === i ? ' is-open' : ''}`}
              onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)}>
              <img src={photo(p.id)} alt={p.name} className="strip__img" />
              <img src={photo(p.id, 'a')} alt="" className="strip__img strip__img--a" aria-hidden="true" />
              <span className="strip__num">0{i + 1}</span>
              <span className="strip__name">{p.first}</span>
              <span className="strip__role">{p.role}</span>
            </PortalLink>
          ))}
        </div>
        <h1 className="dim-head__title team-head__title">
          <span className="mask"><span>Cinq têtes,</span></span>
          <span className="mask"><span>un seul <em>trait.</em></span></span>
        </h1>
      </header>

      <section className="orbit" aria-label="Les membres, un par un">
        <p className="orbit__ghost" aria-hidden="true">{m.first}</p>
        <div className="orbit__stage">
          <div className="ring">
            {team.map((p, i) => (
              <PortalLink key={p.id} to={`/equipe/${p.id}`} title={p.first} className={`ring__card${i === active ? ' is-front' : ''}`} style={{ '--i': i }}>
                <img src={photo(p.id, i === active ? 'a' : 'n')} alt={p.name} loading="lazy" />
                <span className="ring__meta"><span className="ring__num">0{i + 1}</span><span>{p.role}</span></span>
              </PortalLink>
            ))}
          </div>
        </div>
        <div className="orbit__info" aria-live="polite">
          <p className="orbit__count"><span className="ui__num">0{active + 1}</span> / 05</p>
          <p className="orbit__name">{m.name}</p>
          <p className="orbit__quote">« {m.quote} »</p>
          <PortalLink to={`/equipe/${m.id}`} title={m.first} className="orbit__cta">Entrer dans son monde →</PortalLink>
        </div>
      </section>

      <section className="bond" aria-label="Ce qui nous relie">
        <div className="bond__intro">
          <p className="next__kicker">Le trait qui nous relie</p>
          <h2 className="bond__title">Un trait, <em>cinq rôles.</em></h2>
          <p className="dim-head__lede">Comme notre logo : un seul geste continu. Chacun tient une partie du trait, et le projet n'existe que si la ligne ne casse pas.</p>
        </div>
        <svg className="bond__svg" viewBox="0 0 1000 1040" role="img" aria-label="Les cinq membres reliés par un même trait">
          <defs>
            {PTS.map((_, i) => <clipPath id={`bc${i}`} key={i}><circle cx={PTS[i][0]} cy={PTS[i][1]} r="86" /></clipPath>)}
          </defs>
          <path className="bond__ghost" d={TRAIT} />
          <path className="bond__trait" d={TRAIT} pathLength="1" />
          {team.map((p, i) => {
            const [x, y] = PTS[i];
            const below = y > 520;
            return (
              <g className="bond__node" key={p.id}>
                <circle cx={x} cy={y} r="96" className="bond__ring" />
                <image href={photo(p.id)} x={x - 86} y={y - 86} width="172" height="215" preserveAspectRatio="xMidYMin slice" clipPath={`url(#bc${i})`} />
                <text x={x} y={below ? y + 140 : y - 122} className="bond__label">{p.first}</text>
                <text x={x} y={below ? y + 172 : y - 154} className="bond__role">{p.role}</text>
              </g>
            );
          })}
          <g className="bond__center">
            <text x="500" y="520" className="bond__big">1</text>
            <text x="500" y="580" className="bond__small">seul trait</text>
          </g>
        </svg>
      </section>

      <Next from="equipe" />
    </main>
    </>
  );
}
