import { useRef } from 'react';
import { Navigate, useParams } from 'react-router';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { team, getMember, indexOf } from '../data/team';
import { photo } from '../data/photos';
import PortalLink from '../components/PortalLink';
import Glyph from '../components/Glyph';
import '../styles/member.css';

const LINKS = [['portfolio', 'Portfolio'], ['github', 'GitHub'], ['linkedin', 'LinkedIn']];

/** Le monde d'un membre : son portrait, sa phrase, son laboratoire de compétences. */
export default function MemberRoute() {
  const { id } = useParams();
  return <Member key={id} id={id} />;
}

function Member({ id }) {
  const m = getMember(id);
  const root = useRef(null);
  const i = indexOf(id);
  const next = team[(i + 1) % team.length];

  useEnter(root, (tl) => {
    tl.from('.me__photo', { clipPath: 'circle(0% at 50% 50%)', duration: 1.6, ease: 'expo.inOut' }, 0)
      .from('.me__photo img', { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.2)
      .from('.me__chip', { opacity: 0, y: 20, stagger: 0.06, duration: 0.8 }, 0.6);
  });

  useGSAP(() => {
    if (reduceMotion() || !m) return;
    // La citation s'allume mot à mot
    gsap.fromTo('.me__quote .w', { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.me__quote', start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
    // Le laboratoire : chaque rangée glisse dans un sens différent
    gsap.utils.toArray('.lab__track').forEach((t, k) => {
      gsap.fromTo(t, { xPercent: k % 2 ? -30 : 0 }, {
        xPercent: k % 2 ? 0 : -30, ease: 'none',
        scrollTrigger: { trigger: '.lab', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    gsap.fromTo('.me__photo img', { yPercent: 0 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.me-head', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' } });
    });
  }, { scope: root });

  if (!m) return <Navigate to="/equipe" replace />;

  const quoteWords = m.quote.split(' ');

  return (
    <main className="dim dim--member" ref={root}>
      <header className="dim-head me-head">
        <p className="dim-head__coord">Membre 0{i + 1} / 05<br />{m.role}</p>
        <figure className="me__photo">
          <img src={photo(id === 'frejus' ? 'frejus-alt' : id, 'a')} alt={m.name} />
        </figure>
        <h1 className="dim-head__title me__name">
          <span className="mask"><span>{m.first}</span></span>
        </h1>
        <div className="me__chips">
          <span className="me__chip">{m.name}</span>
          <span className="me__chip me__chip--accent">{m.role}</span>
        </div>
      </header>

      <section className="me__quote" aria-label="Sa phrase">
        <Glyph name="trait" className="glyph me__mark" />
        <p>« {quoteWords.map((w, k) => <span className="w" key={k}>{w} </span>)}»</p>
      </section>

      <section className="lab" aria-label="Compétences">
        <p className="next__kicker lab__kicker">Le laboratoire · compétences</p>
        {m.skills.map((g) => (
          <div className="lab__row" key={g.group}>
            <span className="lab__group">{g.group}</span>
            <div className="lab__track">
              {[...g.items, ...g.items, ...g.items].map((s, k) => <span className="lab__item" key={k}>{s}<i aria-hidden="true" /></span>)}
            </div>
          </div>
        ))}
      </section>

      <section className="me__grid">
        <div className="me__bio reveal">
          <p className="next__kicker">Biographie</p>
          <p>{m.bio}</p>
        </div>
        <div className="me__work reveal">
          <p className="next__kicker">Réalisations</p>
          {m.work.map((w) => (
            <PortalLink key={w.title} to="/projet" className="me__card">
              <span className="me__card-title">{w.title}</span>
              <span className="me__card-role">{w.role}</span>
              <span className="me__card-text">{w.text}</span>
              <span className="me__card-go">Voir le projet →</span>
            </PortalLink>
          ))}
        </div>
      </section>

      <section className="me__links reveal" aria-label="Liens">
        {LINKS.filter(([k]) => m.links[k]).map(([k, label]) => (
          <a key={k} href={m.links[k]} target="_blank" rel="noreferrer" className="me__link" data-hover>
            <span>{label}</span><span aria-hidden="true">↗</span>
          </a>
        ))}
      </section>

      <nav className="me__next" aria-label="Autres membres">
        <PortalLink to="/equipe" title="L'équipe" className="me__back">← Toute l'équipe</PortalLink>
        <PortalLink to={`/equipe/${next.id}`} title={next.first} className="me__nextlink">
          <span className="next__kicker">Membre suivant · 0{indexOf(next.id) + 1}</span>
          <span className="me__nextrow">
            <img src={photo(next.id)} alt="" />
            <span className="next__name">{next.first}</span>
          </span>
        </PortalLink>
      </nav>
      <p className="legal"><span>© 2026 Team Innovation</span><span>Fait à Yamoussoukro, avec soin.</span></p>
    </main>
  );
}
