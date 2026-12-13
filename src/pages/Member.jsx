import { useCallback, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useKnock } from '../lib/space';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { team, getMember, indexOf } from '../data/team';
import { photo } from '../data/photos';
import Next from '../components/Next';
import WorldBg from '../components/WorldBg';
import PortalLink from '../components/PortalLink';
import { dimensions } from '../data/dimensions';

const dimensionAfterTeam = dimensions[2];
import Glyph from '../components/Glyph';
import Domain from '../components/Domain';
import { projects } from '../data/projects';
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
  const next = team[i + 1]; // après le dernier membre, le voyage reprend
  const head = useRef(null);
  const navigate = useNavigate();
  // la porte de son espace : Ctrl + sa combinaison, ou son chemin sur mobile (vérifiés côté serveur)
  useKnock(id, head, useCallback(() => navigate('/espace'), [navigate]));

  useEnter(root, (tl) => {
    tl.fromTo('.me__photo', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0)
      .fromTo('.me__photo img', { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, 0.1)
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
    // en quittant l'en-tête, la photo recule doucement (sans rogner le visage)
    gsap.fromTo('.me__photo img', { scale: 1 }, { scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.me-head', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' } });
    });
  }, { scope: root });

  if (!m) return <Navigate to="/equipe" replace />;

  const quoteWords = m.quote.split(' ');

  return (
    <>
    <WorldBg kind={m.domain.bg} />
    <main className="dim dim--member" ref={root} data-dim="equipe">
      <header className="dim-head me-head" ref={head}>
        <p className="dim-head__coord">Membre 0{i + 1} / 05<br />{m.role}</p>
        <figure className={`me__photo me__photo--${id}`}>
          <img src={photo(id === 'frejus' ? 'frejus-alt' : id, 'n')} alt={m.name} width="640" height="800" />
          <span className="me__blur" aria-hidden="true"><i /><i /><i /></span>
        </figure>
        <h1 className="dim-head__title me__name">
          <span className="mask"><span>{m.first}</span></span>
        </h1>
        <div className="me__chips">
          <span className="me__chip">{m.name}</span>
          <span className="me__chip me__chip--accent">{m.role}</span>
          <span className="me__chip me__chip--domain">Son domaine : {m.domain.area}</span>
        </div>
      </header>

      <section className="me__quote" aria-label="Sa phrase">
        <Glyph name="trait" className="glyph me__mark" />
        <p>« {quoteWords.map((w, k) => <span className="w" key={k}>{w} </span>)}»</p>
      </section>

      <Domain m={m} />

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

      <section className="me__bio reveal">
        <p className="next__kicker">Biographie</p>
        <p>{m.bio}</p>
      </section>

      <section className="me__work" aria-label="Projets réalisés ensemble">
        <div className="me__work-head reveal">
          <p className="next__kicker">Projets réalisés ensemble · 4 hackathons</p>
          <h2 className="me__work-title">Ce que l'équipe a construit,<br />vu depuis <em>{m.domain.area}</em>.</h2>
        </div>
        <div className="me__cards">
          {projects.map((p) => (
            <PortalLink key={p.id} to={`/projets#${p.id}`} title={p.name} className={`me__card reveal${p.win ? ' is-win' : ''}`}>
              <span className="me__card-top"><span className="me__card-num">{p.num}</span><span className="me__card-event">{p.event}</span>{p.win && <span className="me__card-win">Vainqueur</span>}</span>
              <span className="me__card-title">{p.name}</span>
              <span className="me__card-role">Rôle : {m.role}</span>
              <span className="me__card-text">{m.lens[p.id]}</span>
              <span className="me__card-go">Entrer dans le projet →</span>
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

      <Next to={next ? { path: `/equipe/${next.id}`, num: `0${i + 2}`, name: next.first, glyph: 'orbit' } : dimensionAfterTeam} kicker={next ? 'Membre suivant' : "Fin de l'équipe · on reprend la route"} />
    </main>
    </>
  );
}
