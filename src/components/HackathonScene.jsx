import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { hackathons } from '../data/hackathons';
import Kicker from './Kicker';
import SplitWords from './SplitWords';
import Logo from './Logo';

/** Scène 03 — Le terrain : chaque hackathon est une page qui se pose sur la précédente. */
export default function HackathonScene() {
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.from('.scene__title .sw__i', { yPercent: 110, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.scene__title', start: 'top 80%' } });
    const cards = gsap.utils.toArray('.field__card');
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (next) {
        const st = { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true };
        gsap.to(card, { scale: 0.9, ease: 'none', scrollTrigger: st });
        gsap.to(card.querySelector('.field__veil'), { opacity: 0.7, ease: 'none', scrollTrigger: { ...st } });
      }
      gsap.from(card.querySelectorAll('.field__name .sw__i'), {
        yPercent: 110, stagger: 0.05, duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 60%' },
      });
    });
  }, { scope: root });

  return (
    <section className="scene" id="hackathons" ref={root}>
      <header className="scene__head">
        <Kicker num="03">Le terrain</Kicker>
        <h2 className="scene__title"><SplitWords text="Chaque hackathon" /><br /><SplitWords text="nous a construits." className="em" /></h2>
      </header>
      <div className="field">
        {hackathons.map((h, i) => (
          <article className={`field__card${h.win ? ' is-win' : ''}`} key={h.id} style={{ '--i': i }}>
            <div className="field__top">
              <span className="field__tag">{h.tag}</span>
              <span className="field__date">{h.date}</span>
            </div>
            <h3 className="field__name"><SplitWords text={h.name} /></h3>
            <div className="field__body">
              <dl className="field__meta">
                <div><dt>Lieu</dt><dd>{h.place}</dd></div>
                <div><dt>Format</dt><dd>{h.kind}</dd></div>
                <div><dt>Contexte</dt><dd>{h.by}</dd></div>
              </dl>
              <p className="field__story">{h.story}</p>
            </div>
            {h.win && <Logo className="field__mark" />}
            <span className="field__veil" aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  );
}
