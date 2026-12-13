import { useRef } from 'react';
import { Link, useParams, Navigate } from 'react-router';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { team, getMember } from '../data/team';
import Kicker from './Kicker';

const LABEL = { portfolio: 'Portfolio', github: 'GitHub', linkedin: 'LinkedIn' };

/** Page individuelle d'un membre (/equipe/:id) */
export default function MemberPage() {
  const { id } = useParams();
  const m = getMember(id);
  const root = useRef(null);

  useGSAP(() => {
    if (!m || reduceMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.profile__first', { yPercent: 105, duration: 1.4 })
      .from('.profile__meta > *', { y: 30, opacity: 0, stagger: 0.08, duration: 1 }, 0.25)
      .from('.profile__quote', { y: 40, opacity: 0, duration: 1.2 }, 0.4);
    gsap.utils.toArray('.profile__block').forEach((b) => {
      gsap.from(b, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 85%' } });
    });
  }, { scope: root, dependencies: [id], revertOnUpdate: true });

  if (!m) return <Navigate to="/" replace />;
  const i = team.indexOf(m);
  const next = team[(i + 1) % team.length];

  return (
    <article className="profile" ref={root} key={m.id}>
      <header className="profile__head">
        <Kicker num={`0${i + 1}`}>Membre de l'équipe</Kicker>
        <h1 className="profile__name"><span className="profile__mask"><span className="profile__first">{m.first}</span></span></h1>
        <div className="profile__meta">
          <p className="profile__full">{m.name}</p>
          <p className="profile__role">{m.role}</p>
        </div>
        <p className="profile__quote">« {m.quote} »</p>
      </header>

      <div className="profile__grid">
        <section className="profile__block">
          <h2 className="profile__h">Biographie</h2>
          <p className="profile__bio">{m.bio}</p>
        </section>
        <section className="profile__block">
          <h2 className="profile__h">Compétences</h2>
          {m.skills.map((g) => (
            <div className="profile__skills" key={g.group}>
              <p>{g.group}</p>
              <ul className="chips">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </section>
        <section className="profile__block">
          <h2 className="profile__h">Réalisations</h2>
          {m.work.map((w) => (
            <div className="profile__work" key={w.title}>
              <p className="profile__work-title">{w.title}<span>{w.role}</span></p>
              <p>{w.text}</p>
            </div>
          ))}
        </section>
        <section className="profile__block">
          <h2 className="profile__h">Liens</h2>
          <div className="profile__links">
            {Object.entries(m.links).map(([k, url]) => (
              <a key={k} className="btn btn--ghost" href={url} target="_blank" rel="noreferrer" data-hover>{LABEL[k]} <span aria-hidden="true">↗</span></a>
            ))}
          </div>
        </section>
      </div>

      <Link to={`/equipe/${next.id}`} className="profile__next" data-hover>
        <span className="kicker kicker--plain">Membre suivant</span>
        <span className="profile__next-name">{next.first} <span aria-hidden="true">→</span></span>
      </Link>
      <Link to="/#equipe" className="profile__back" data-hover>← Retour à l'équipe</Link>
    </article>
  );
}
