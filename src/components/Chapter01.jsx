import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import Kicker from './Kicker';

const TEXT = "Nous sommes Team Innovation : une équipe d'étudiants développeurs qui transforme chaque hackathon en terrain d'apprentissage, chaque échec en carburant, et chaque idée en produit réel.";

export default function Chapter01({ onSolidNav }) {
  const root = useRef(null);
  useGSAP(() => {
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 80px', onEnter: () => onSolidNav(true), onLeaveBack: () => onSolidNav(false) } });
    if (reduceMotion()) return;
    gsap.to('.w', {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: '.chapter__statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
    gsap.from('.creed__line', {
      yPercent: 100, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.creed', start: 'top 75%' },
    });
  }, { scope: root });

  return (
    <section className="chapter" id="chapitre-01" ref={root}>
      <Kicker num="01">L'étincelle</Kicker>
      <p className="chapter__statement">
        {TEXT.split(' ').map((w, i) => <span className="w" key={i}>{w} </span>)}
      </p>
      <div className="creed">
        <p className="creed__intro">Nous ne sommes peut-être pas encore des experts.<br />Mais nous avons ce que les grandes idées exigent :</p>
        <ul className="creed__list">
          <li className="creed__line"><span>l'envie d'</span><strong>apprendre</strong></li>
          <li className="creed__line"><span>le courage de</span><strong>créer</strong></li>
          <li className="creed__line"><span>la passion de</span><strong>bâtir</strong></li>
        </ul>
      </div>
    </section>
  );
}
