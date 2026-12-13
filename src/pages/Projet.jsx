import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { projects } from '../data/projects';
import Next from '../components/Next';
import '../styles/projet.css';

const p = projects[0];
// Un battement : plat, pic, plat. Répété pour défiler sans couture.
const BEAT = 'h70 l14 -28 l12 56 l14 -150 l16 190 l12 -88 l10 20 h52';
const ECG = `M0 120 ${Array.from({ length: 8 }, () => BEAT).join(' ')}`;

const CHAT = [
  ['patient', "Bonsoir. J'ai de la fièvre depuis deux jours, et mal à la tête."],
  ['ia', 'Merci. Avez-vous aussi des courbatures, une toux ou des frissons ?'],
  ['patient', 'Des courbatures, oui. Pas de toux.'],
  ['ia', "Je résume pour l'équipe soignante et je garde l'historique de la séance."],
];
const STEPS = ['Accueil', 'Symptômes', 'Analyse', 'Historique', 'Médecin'];
const FEATURES = [
  ['Accueillir', 'Le patient est reçu tout de suite, même quand la salle d’attente déborde.'],
  ['Analyser', "L'IA pose les bonnes questions et organise les symptômes."],
  ['Se souvenir', "L'historique de la séance reste disponible d'un échange à l'autre."],
  ['Alléger', 'Moins de paperasse pour le personnel soignant, plus de temps pour soigner.'],
];

/** Dimension 04 — Le projet : l'univers de SanteAI. */
export default function Projet() {
  const root = useRef(null);

  useEnter(root, (tl) => {
    tl.from('.ecg__line', { strokeDashoffset: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
      .from('.pj-head__chips > *', { opacity: 0, y: 20, stagger: 0.08, duration: 0.8 }, 0.5);
  });

  useGSAP(() => {
    if (reduceMotion()) return;
    // La consultation se déroule au défilement
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.consult', start: 'top top', end: '+=320%', pin: true, scrub: 0.8 } });
    gsap.utils.toArray('.bubble').forEach((b, i) => {
      tl.fromTo(b, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, i * 0.8)
        .fromTo(`.steps li:nth-child(${Math.min(i + 2, STEPS.length)})`, { '--on': 0 }, { '--on': 1, duration: 0.3 }, i * 0.8 + 0.2);
    });
    tl.fromTo('.summary', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6 }, CHAT.length * 0.8)
      .fromTo('.steps li:last-child', { '--on': 0 }, { '--on': 1, duration: 0.3 }, CHAT.length * 0.8 + 0.3)
      .fromTo('.vitals__beat', { x: 0 }, { x: -480, duration: CHAT.length * 0.8 + 0.8 }, 0)
      .to({}, { duration: 0.4 });

    gsap.utils.toArray('.feat').forEach((f) => {
      gsap.fromTo(f.querySelector('.feat__bar'), { scaleX: 0 }, { scaleX: 1, ease: 'expo.out', duration: 1.4, scrollTrigger: { trigger: f, start: 'top 80%', toggleActions: 'play none none reverse' } });
      gsap.fromTo(f.querySelectorAll('.feat__in > *'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 80%', toggleActions: 'play none none reverse' } });
    });
    gsap.fromTo('.shot__frame', { rotateX: 24, scale: 0.86 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.shot', start: 'top bottom', end: 'center center', scrub: true } });
  }, { scope: root });

  return (
    <main className="dim dim--projet" ref={root} data-dim="projets">
      <header className="dim-head pj-head">
        <p className="dim-head__coord">Dimension 04 / 05<br />Le projet · {p.kicker}</p>
        <svg className="ecg" viewBox="0 0 1600 240" preserveAspectRatio="none" aria-hidden="true">
          <path className="ecg__line" d={ECG} pathLength="1" />
        </svg>
        <h1 className="dim-head__title">
          <span className="mask"><span>{p.name}<em>.</em></span></span>
        </h1>
        <p className="pj-head__sub">L'IA au chevet du patient.</p>
        <div className="pj-head__chips">
          <span>Assistant de diagnostic</span><span>Conçu à l'Abihack 2025</span><span>Google AI</span>
        </div>
      </header>

      <section className="consult" aria-label="Une consultation simulée">
        <aside className="vitals" aria-hidden="true">
          <p className="next__kicker">Séance en cours</p>
          <svg className="vitals__svg" viewBox="0 0 480 120" preserveAspectRatio="none">
            <g className="vitals__beat"><path d={`M0 70 ${Array.from({ length: 10 }, () => 'h40 l8 -16 l7 32 l8 -60 l9 80 l7 -40 l6 4 h35').join(' ')}`} /></g>
          </svg>
          <ol className="steps">{STEPS.map((s, i) => <li key={s} style={{ '--on': i === 0 ? 1 : 0 }}><span>0{i + 1}</span>{s}</li>)}</ol>
          <p className="vitals__note">Démo simulée. SanteAI aide le personnel soignant : il ne remplace pas un médecin.</p>
        </aside>
        <div className="chat">
          <p className="chat__bar"><b>SanteAI</b><span>Assistant de diagnostic IA</span></p>
          <div className="chat__flow">
            {CHAT.map(([who, t], i) => <p key={i} className={`bubble bubble--${who}`}>{t}</p>)}
            <div className="summary">
              <p className="summary__k">Fiche transmise au médecin</p>
              <p className="summary__t">Fièvre depuis 48 h · céphalées · courbatures · pas de toux</p>
              <p className="summary__s">Priorité : à voir aujourd'hui</p>
            </div>
          </div>
        </div>
      </section>

      <section className="feats" aria-label="Ce que fait SanteAI">
        <h2 className="feats__title">Quatre gestes,<br /><em>un seul trait.</em></h2>
        {FEATURES.map(([t, d], i) => (
          <article className="feat" key={t}>
            <span className="feat__bar" />
            <div className="feat__in">
              <span className="feat__num">0{i + 1}</span>
              <h3 className="feat__t">{t}</h3>
              <p className="feat__d">{d}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="shot" aria-label="L'application">
        <div className="shot__stage">
          <figure className="shot__frame">
            <p className="shot__bar"><span /><span /><span /><b>santeai · assistant de diagnostic</b></p>
            <img src={p.image} alt="Capture de l'interface de SanteAI" loading="lazy" />
          </figure>
        </div>
        <div className="shot__info">
          <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          <a className="btn" href={p.url} target="_blank" rel="noreferrer" data-hover>Voir sur Devpost ↗</a>
        </div>
      </section>

      <Next from="projets" />
    </main>
  );
}
