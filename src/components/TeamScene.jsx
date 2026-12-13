import { useRef } from 'react';
import { Link } from 'react-router';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { team } from '../data/team';
import Kicker from './Kicker';
import SplitWords from './SplitWords';

/** Scène 02 — L'équipe : cinq monolithes qu'on fait défiler à l'horizontale. */
export default function TeamScene() {
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.from('.scene__title .sw__i', { yPercent: 110, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.scene__title', start: 'top 80%' } });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const track = root.current.querySelector('.crew__track');
      const dist = () => track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.crew', start: 'top top', end: () => `+=${dist()}`, scrub: 1, pin: true, invalidateOnRefresh: true },
      });
      tl.to(track, { x: () => -dist(), ease: 'none' }, 0);
      // chaque carte se redresse en entrant
      gsap.utils.toArray('.crew__card').forEach((card) => {
        gsap.fromTo(card, { rotateY: -18, z: -120 }, {
          rotateY: 0, z: 0, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tl, start: 'left 100%', end: 'left 45%', scrub: true },
        });
      });
    });
  }, { scope: root });

  // inclinaison 3D au survol
  const tilt = (e) => {
    const c = e.currentTarget; const b = c.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5; const y = (e.clientY - b.top) / b.height - 0.5;
    c.style.setProperty('--rx', `${-y * 8}deg`); c.style.setProperty('--ry', `${x * 10}deg`);
  };
  const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

  return (
    <section className="scene" id="equipe" ref={root}>
      <header className="scene__head">
        <Kicker num="02">L'équipe</Kicker>
        <h2 className="scene__title"><SplitWords text="Cinq têtes," /><br /><SplitWords text="un seul trait." className="em" /></h2>
      </header>
      <div className="crew">
        <div className="crew__track">
          {team.map((m, i) => (
            <Link to={`/equipe/${m.id}`} className="crew__card" key={m.id} data-hover onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="crew__initial" aria-hidden="true">{m.first[0]}</span>
              <span className="crew__top"><span className="ui__num">0{i + 1}</span><span>{m.role}</span></span>
              <span className="crew__quote">« {m.quote} »</span>
              <span className="crew__bottom">
                <span className="crew__name">{m.first}</span>
                <span className="crew__full">{m.name}</span>
                <span className="crew__skills">{m.skills[0].items.slice(0, 3).map((s) => <span key={s}>{s}</span>)}</span>
                <span className="crew__cta">Voir le profil <span aria-hidden="true">→</span></span>
              </span>
            </Link>
          ))}
          <div className="crew__end" aria-hidden="true"><span>Ensemble,</span><span>on va plus loin.</span></div>
        </div>
      </div>
    </section>
  );
}
