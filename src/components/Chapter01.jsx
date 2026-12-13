import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';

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
  }, { scope: root });

  return (
    <section className="chapter" id="chapitre-01" ref={root}>
      <p className="chapter__kicker"><span className="ui__num">01</span> L'étincelle</p>
      <p className="chapter__statement">
        {TEXT.split(' ').map((w, i) => <span className="w" key={i}>{w} </span>)}
      </p>
      <p className="chapter__note">Scène suivante en construction.</p>
    </section>
  );
}
