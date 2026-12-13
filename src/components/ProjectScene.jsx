import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { projects } from '../data/projects';
import Kicker from './Kicker';
import SplitWords from './SplitWords';

/** Scène 04 — Les projets */
export default function ProjectScene() {
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.from('.scene__title .sw__i', { yPercent: 110, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.scene__title', start: 'top 80%' } });
    gsap.utils.toArray('.work__shot').forEach((el) => {
      gsap.fromTo(el, { rotateX: 24, y: 80, scale: 0.92 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true } });
    });
  }, { scope: root });

  const tilt = (e) => {
    const c = e.currentTarget; const b = c.getBoundingClientRect();
    c.style.setProperty('--rx', `${-((e.clientY - b.top) / b.height - 0.5) * 6}deg`);
    c.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 8}deg`);
  };
  const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

  return (
    <section className="scene" id="projets" ref={root}>
      <header className="scene__head">
        <Kicker num="04">Les projets</Kicker>
        <h2 className="scene__title"><SplitWords text="Des idées" /><br /><SplitWords text="devenues réelles." className="em" /></h2>
      </header>
      {projects.map((p) => (
        <article className="work" key={p.id}>
          <div className="work__text">
            <p className="kicker kicker--plain">{p.kicker}</p>
            <h3 className="work__name">{p.name}</h3>
            <p className="work__desc">{p.text}</p>
            <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <a className="btn" href={p.url} target="_blank" rel="noreferrer" data-hover>Voir le projet <span aria-hidden="true">↗</span></a>
          </div>
          <div className="work__stage">
            <div className="work__shot" onPointerMove={tilt} onPointerLeave={untilt}>
              <div className="work__bar"><i /><i /><i /><span>santeai · assistant de diagnostic</span></div>
              <img src={p.image} alt={`Capture de l'interface de ${p.name}`} loading="lazy" decoding="async" width="1266" height="644" />
            </div>
          </div>
        </article>
      ))}
      <article className="work work--soon">
        <p className="kicker kicker--plain">Aduti Hackathon · décembre 2026</p>
        <p className="work__soon">Le projet vainqueur arrive ici très bientôt.</p>
      </article>
    </section>
  );
}
