import { useRef } from 'react';
import { Link } from 'react-router';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { team } from '../data/team';
import Kicker from './Kicker';
import SplitWords from './SplitWords';

const EMAIL = 'teaminnovation225@gmail.com';

/** Scène 05 — Contact, puis le pied de page. */
export default function ContactScene() {
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.from('.contact__title .sw__i', { yPercent: 110, stagger: 0.07, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 80%' } });
    gsap.from('.footer__word', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }, { scope: root });

  return (
    <section className="scene contact" id="contact" ref={root}>
      <Kicker num="05">Contact</Kicker>
      <h2 className="contact__title"><SplitWords text="Construisons" /><br /><SplitWords text="ensemble." className="em" /></h2>
      <div className="contact__row">
        <a className="contact__mail" href={`mailto:${EMAIL}`} data-hover>{EMAIL}</a>
        <p className="contact__info">Yamoussoukro, Côte d'Ivoire<br />Disponibles pour hackathons &amp; projets</p>
      </div>
      <footer className="footer">
        <nav className="footer__cols" aria-label="Pied de page">
          <div>
            <p className="footer__h">L'équipe</p>
            {team.map((m) => <Link key={m.id} to={`/equipe/${m.id}`} data-hover>{m.name}</Link>)}
          </div>
          <div>
            <p className="footer__h">Explorer</p>
            <a href="#chapitre-01" data-hover>Histoire</a>
            <a href="#hackathons" data-hover>Hackathons</a>
            <a href="#projets" data-hover>Projets</a>
          </div>
          <div>
            <p className="footer__h">Signature</p>
            <p>Construire l'avenir de la technologie, un projet à la fois.</p>
          </div>
        </nav>
        <p className="footer__word" aria-hidden="true">team innovation</p>
        <p className="footer__legal"><span>© 2026 Team Innovation</span><span>Fait à Yamoussoukro, avec soin.</span></p>
      </footer>
    </section>
  );
}
