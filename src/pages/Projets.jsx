import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/gsap';
import { getLenis } from '../lib/lenis';
import { useEnter } from '../lib/useEnter';
import { projects } from '../data/projects';
import Next from '../components/Next';
import WorldBg from '../components/WorldBg';
import Glyph from '../components/Glyph';
import adRecord from '../assets/img/projects/autodiag-record.webp';
import adResult from '../assets/img/projects/autodiag-result.webp';
import adSain from '../assets/img/projects/autodiag-sain.webp';
import kycDesk from '../assets/img/projects/kyc-desktop.webp';
import kycMob from '../assets/img/projects/kyc-mobile.webp';
import alloDiag from '../assets/img/projects/allo-diagnostic.webp';
import alloFiltre from '../assets/img/projects/allo-filtre.webp';
import '../styles/projets.css';

const [santeai, autodiag, kyc, allo] = projects;

/* ---------- SanteAI ---------- */
const CHAT = [
  ['patient', "Bonsoir. J'ai de la fièvre depuis deux jours, et mal à la tête."],
  ['ia', 'Merci. Avez-vous aussi des courbatures, une toux ou des frissons ?'],
  ['patient', 'Des courbatures, oui. Pas de toux.'],
  ['ia', "Je résume pour l'équipe soignante et je garde l'historique de la séance."],
];
const STEPS = ['Accueil', 'Symptômes', 'Analyse', 'Historique', 'Médecin'];
const BEAT = 'h40 l8 -16 l7 32 l8 -60 l9 80 l7 -40 l6 4 h35';

/* ---------- AutoDiag : la signature d'un moteur (un raté vers la fin) ---------- */
const BARS = Array.from({ length: 72 }, (_, i) => {
  const base = 0.22 + Math.abs(Math.sin(i * 0.62)) * 0.26 + Math.abs(Math.sin(i * 1.9)) * 0.14;
  const knock = i >= 46 && i <= 53;
  return { h: knock ? 0.7 + Math.abs(Math.sin(i * 2.3)) * 0.3 : base, knock };
});

/* ---------- Agent KYC : les contrôles, dans l'ordre du dépôt ---------- */
const CHECKS = [
  ['Structure', 'Format de carte ID-1'],
  ['Qualité', 'Netteté, cadrage, lumière'],
  ['Intégrité', 'Pas un écran, pas un reflet'],
  ['Texte', 'Lecture OCR, règles de la CNI'],
  ['Recto ↔ verso', 'Les deux faces concordent'],
];

/* ---------- Allô Planteur ---------- */
const CROPS = ['Cacao', 'Anacarde', 'Manioc'];
const CLASSES = [
  ['Cacao · pourriture brune', 0.91],
  ['Cacao · cabosse saine', 0.05],
  ['Cacao · anthracnose', 0.03],
  ['Cacao · swollen shoot', 0.01],
];
const ADVICE = ['Retirer les cabosses atteintes', 'Récolter plus souvent', 'Aérer la plantation'];
const VINE = Array.from({ length: 9 }, (_, i) => ({ y: 80 + i * 104, side: i % 2 ? 1 : -1, s: 0.8 + (i % 3) * 0.15 }));

function Intro({ p }) {
  const words = p.name.split(' ');
  return (
    <section className="ch__intro" aria-label={p.name}>
      <div className="ch__disc">
        <p className="ch__num">Projet {p.num} / 04</p>
        <h2 className="ch__name">
          {words.map((w) => <span className="mask" key={w}><span>{w}</span></span>)}
        </h2>
        <p className="ch__event">{p.event}{p.win && <b> · Projet vainqueur</b>}</p>
        <p className="ch__pitch">{p.pitch}</p>
      </div>
    </section>
  );
}

function Facts({ p, children }) {
  return (
    <section className="ch__facts" aria-label={`${p.name} en bref`}>
      <p className="ch__text">{p.text}</p>
      {children}
      <div className="ch__foot">
        <ul className="ch__stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="ch__links">
          {p.links.map(([l, u]) => <a key={u} href={u} target="_blank" rel="noreferrer" className="ch__link" data-hover>{l} <span aria-hidden="true">↗</span></a>)}
        </div>
      </div>
    </section>
  );
}

/** Dimension 04 — Les projets : quatre chambres, une par hackathon. On y entre par un portail. */
export default function Projets() {
  const root = useRef(null);

  useEnter(root, (tl) => {
    tl.from('.pjx-index__item', { opacity: 0, y: 40, stagger: 0.08, duration: 1 }, 0.5)
      .from('.pjx-index__ring', { scale: 0, stagger: 0.08, duration: 1.1, ease: 'back.out(1.8)' }, 0.5);
  });

  useGSAP(() => {
    if (reduceMotion()) return;
    const q = gsap.utils.selector(root);
    // Les pins doivent être calculés dans l'ordre du document (intro 1, démo 1, intro 2…),
    // sinon chaque chambre ignore la longueur des démos au-dessus d'elle et démarre trop tôt.
    const order = q('.ch__intro, .ch__demo');
    const pin = (trigger, end, scrub = 0.7) => {
      const el = typeof trigger === 'string' ? q(trigger)[0] : trigger;
      return gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end, pin: true, scrub, anticipatePin: 1, refreshPriority: 100 - order.indexOf(el) } });
    };

    // Chaque chambre s'ouvre comme un portail : un disque qui grandit jusqu'à couvrir l'écran
    q('.ch').forEach((ch) => {
      const intro = ch.querySelector('.ch__intro');
      pin(intro, '+=110%')
        .fromTo(intro.querySelector('.ch__disc'), { clipPath: 'circle(6% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.55, ease: 'power2.in' }, 0)
        .fromTo(intro.querySelectorAll('.ch__name .mask > span'), { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.3, ease: 'power3.out' }, 0.42)
        .fromTo(intro.querySelectorAll('.ch__num, .ch__event, .ch__pitch'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.2 }, 0.5)
        .to({}, { duration: 0.2 });
      gsap.fromTo(ch.querySelectorAll('.ch__facts > *'), { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, stagger: 0.08, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: ch.querySelector('.ch__facts'), start: 'top 75%', toggleActions: 'play none none reverse' },
      });
    });

    // Les captures arrivent l'une après l'autre
    q('.gal').forEach((g) => {
      gsap.fromTo(g.querySelectorAll('.gal__phone, .gal__browser, .gal__report'), { y: 120, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0 }, {
        y: 0, rotate: 0, opacity: 1, stagger: 0.12, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: g, start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    });

    // SanteAI : la consultation se déroule
    const sa = pin('.sa-demo', '+=260%');
    q('.bubble').forEach((b, i) => {
      sa.fromTo(b, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, i * 0.8)
        .fromTo(`.steps li:nth-child(${Math.min(i + 2, STEPS.length)})`, { '--on': 0 }, { '--on': 1, duration: 0.3 }, i * 0.8 + 0.2);
    });
    sa.fromTo('.summary', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6 }, CHAT.length * 0.8)
      .fromTo('.steps li:last-child', { '--on': 0 }, { '--on': 1, duration: 0.3 }, CHAT.length * 0.8 + 0.3)
      .fromTo('.vitals__beat', { x: 0 }, { x: -480, duration: CHAT.length * 0.8 + 0.8 }, 0);
    gsap.fromTo('.shot__frame', { rotateX: 24, scale: 0.86 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.shot', start: 'top bottom', end: 'center center', scrub: true } });

    // AutoDiag : enregistrer, analyser, conclure
    const sec = { v: 0 }, conf = { v: 0 };
    const secEl = q('.ad-rec__sec')[0], confEl = q('.ad-res__pct')[0];
    pin('.ad-demo', '+=300%')
      .fromTo('.ad-step:nth-child(1)', { '--on': 0.3 }, { '--on': 1, duration: 0.1 }, 0)
      .fromTo('.ad-rec__ring', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0)
      .fromTo(sec, { v: 0 }, { v: 15, duration: 1, onUpdate: () => { secEl.textContent = String(Math.round(sec.v)).padStart(2, '0'); } }, 0)
      .fromTo('.ad-bar', { scaleY: 0.04 }, { scaleY: 1, stagger: 1 / BARS.length, duration: 0.15 }, 0)
      .fromTo('.ad-step:nth-child(2)', { '--on': 0.3 }, { '--on': 1, duration: 0.1 }, 1.1)
      .fromTo('.ad-scan', { left: '0%', opacity: 1 }, { left: '100%', duration: 0.9 }, 1.1)
      .fromTo('.ad-bar.is-knock', { backgroundColor: 'var(--cf)' }, { backgroundColor: 'var(--violet)', duration: 0.1, stagger: 0.02 }, 1.65)
      .fromTo('.ad-knock', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.15 }, 1.75)
      .fromTo('.ad-step:nth-child(3)', { '--on': 0.3 }, { '--on': 1, duration: 0.1 }, 2.1)
      .fromTo('.ad-res', { opacity: 0, y: 60, rotate: 4 }, { opacity: 1, y: 0, rotate: 0, duration: 0.35, ease: 'power3.out' }, 2.1)
      .fromTo('.ad-res__arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0.13, duration: 0.5 }, 2.25)
      .fromTo(conf, { v: 0 }, { v: 87, duration: 0.5, onUpdate: () => { confEl.textContent = Math.round(conf.v); } }, 2.25)
      .to({}, { duration: 0.3 });

    // Agent KYC : la carte passe sous l'œil de l'agent, recto puis verso
    const kt = pin('.kyc-demo', '+=320%');
    kt.fromTo('.kyc-card', { y: 120, rotate: -8, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, 0)
      .fromTo('.kyc-tab:nth-child(1)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 0.2)
      .fromTo('.kyc-scan', { top: '0%' }, { top: '100%', duration: 0.8 }, 0.4)
      .fromTo('.kyc-scan', { top: '0%' }, { top: '100%', duration: 0.7, immediateRender: false }, 2.2);
    q('.kyc-check').forEach((c, i) => {
      const at = i < 4 ? 0.5 + i * 0.32 : 2.6;
      kt.fromTo(c, { '--on': 0 }, { '--on': 1, duration: 0.12 }, at)
        .fromTo(c.querySelector('.kyc-tick path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14 }, at + 0.04);
    });
    kt.fromTo('.kyc-flip', { rotateY: 0 }, { rotateY: 180, duration: 0.5, ease: 'power2.inOut' }, 1.75)
      .fromTo('.kyc-tab:nth-child(2)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 1.9)
      .fromTo('.kyc-tab:nth-child(3)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 3)
      .fromTo('.kyc-ok', { scale: 2.4, opacity: 0, rotate: -24 }, { scale: 1, opacity: 1, rotate: -8, duration: 0.25, ease: 'back.out(2)' }, 3.05)
      .to({}, { duration: 0.35 });

    // Allô Planteur : la photo, le tri, le diagnostic, la fiche
    pin('.ap-demo', '+=320%')
      .fromTo('.ap-leaf path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.05 }, 0)
      .fromTo('.ap-spot', { scale: 0 }, { scale: 1, transformOrigin: '50% 50%', stagger: 0.05, duration: 0.2, ease: 'back.out(3)' }, 0.5)
      .fromTo('.ap-shutter', { opacity: 0 }, { opacity: 1, duration: 0.04, yoyo: true, repeat: 1 }, 0.85)
      .fromTo('.ap-frame', { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)' }, 0.9)
      .fromTo('.ap-node:nth-child(1)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 0.95)
      .fromTo('.ap-node:nth-child(2)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 1.3)
      .fromTo('.ap-crop', { opacity: 0.25 }, { opacity: 1, stagger: 0.1, duration: 0.1 }, 1.35)
      .fromTo('.ap-crop.is-pick', { backgroundColor: 'transparent', color: 'var(--cf)' }, { backgroundColor: 'var(--violet)', color: 'var(--ardoise)', duration: 0.1 }, 1.7)
      .fromTo('.ap-node:nth-child(3)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 1.95)
      .fromTo('.ap-cls__bar i', { scaleX: 0 }, { scaleX: 1, stagger: 0.08, duration: 0.4, ease: 'power2.out' }, 2)
      .fromTo('.ap-node:nth-child(4)', { '--on': 0 }, { '--on': 1, duration: 0.1 }, 2.6)
      .fromTo('.ap-fiche', { opacity: 0, y: 60, rotate: -3 }, { opacity: 1, y: 0, rotate: 0, duration: 0.35, ease: 'power3.out' }, 2.6)
      .fromTo('.ap-fiche li', { opacity: 0, x: -20 }, { opacity: 1, x: 0, stagger: 0.08, duration: 0.15 }, 2.8)
      .to({}, { duration: 0.35 });
    gsap.fromTo('.ap-vine__stem', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.ch--allo', start: 'top 60%', end: 'bottom bottom', scrub: true } });
    gsap.fromTo('.ap-vine__leaf', { scale: 0 }, { scale: 1, ease: 'back.out(2)', stagger: 0.1, scrollTrigger: { trigger: '.ch--allo', start: 'top 60%', end: 'bottom bottom', scrub: true } });
  }, { scope: root });

  // l'index mène à la chambre déjà ouverte (fin de son intro), par Lenis : pas de défilement natif concurrent
  const go = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const intro = ScrollTrigger.getAll().find((t) => t.pin && el.contains(t.pin));
    const y = intro ? intro.end - 1 : el.getBoundingClientRect().top + scrollY;
    const l = getLenis();
    l ? l.scrollTo(y, { duration: 1.8 }) : scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <>
      <WorldBg kind="blueprint" />
      <main className="dim dim--projets" ref={root} data-dim="projets">
        <header className="dim-head pjx-head">
          <p className="dim-head__coord">Dimension 04 / 05<br />Les projets · 4 hackathons</p>
          <h1 className="dim-head__title">
            <span className="mask"><span>Quatre projets,</span></span>
            <span className="mask"><span>quatre <em>mondes.</em></span></span>
          </h1>
          <p className="dim-head__lede">Un hackathon, un problème réel, un prototype. Descendez : chaque projet s'ouvre comme un portail.</p>
          <nav className="pjx-index" aria-label="Les projets">
            {projects.map((p, i) => (
              <a key={p.id} href={`#${p.id}`} onClick={go(p.id)} className="pjx-index__item" data-hover>
                <span className="pjx-index__ring"><Glyph name={['pulse', 'path', 'orbit', 'podium'][i]} className="glyph" /></span>
                <span className="pjx-index__num">{p.num}</span>
                <span className="pjx-index__name">{p.name}</span>
                <span className="pjx-index__ev">{p.event}</span>
              </a>
            ))}
          </nav>
        </header>

        {/* 01 — SanteAI */}
        <div className="ch ch--santeai" id="santeai">
          <Intro p={santeai} />
          <section className="ch__demo sa-demo" aria-label="Une consultation simulée">
            <aside className="vitals" aria-hidden="true">
              <p className="ch__k">Séance en cours</p>
              <svg className="vitals__svg" viewBox="0 0 480 120" preserveAspectRatio="none">
                <g className="vitals__beat"><path d={`M0 70 ${Array.from({ length: 10 }, () => BEAT).join(' ')}`} /></g>
              </svg>
              <ol className="steps">{STEPS.map((s, i) => <li key={s} style={{ '--on': i === 0 ? 1 : 0 }}><span>0{i + 1}</span>{s}</li>)}</ol>
              <p className="ch__note">Démo simulée. SanteAI aide le personnel soignant : il ne remplace pas un médecin.</p>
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
          <Facts p={santeai}>
            <div className="shot">
              <figure className="shot__frame">
                <p className="shot__bar"><span /><span /><span /><b>santeai · assistant de diagnostic</b></p>
                <img src={santeai.image} alt="Capture de l'interface de SanteAI" width="1266" height="644" decoding="async" />
              </figure>
            </div>
          </Facts>
        </div>

        {/* 02 — AutoDiag Sonore */}
        <div className="ch ch--autodiag" id="autodiag">
          <Intro p={autodiag} />
          <section className="ch__demo ad-demo" aria-label="Un diagnostic simulé">
            <ol className="ad-steps">
              {['Enregistrer', 'Analyser', 'Conclure'].map((s, i) => <li key={s} className="ad-step"><span>0{i + 1}</span>{s}</li>)}
            </ol>
            <div className="ad-rec" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" className="ad-rec__track" />
                <circle cx="60" cy="60" r="54" className="ad-rec__ring" pathLength="1" transform="rotate(-90 60 60)" />
                <circle cx="60" cy="60" r="30" className="ad-rec__btn" />
              </svg>
              <p className="ad-rec__t"><span className="ad-rec__sec">00</span> / 15 s</p>
            </div>
            <div className="ad-wave" aria-hidden="true">
              {BARS.map((b, i) => <i key={i} className={`ad-bar${b.knock ? ' is-knock' : ''}`} style={{ height: `${b.h * 100}%` }} />)}
              <span className="ad-scan" />
              <span className="ad-knock">Cliquetis inhabituel</span>
            </div>
            <div className="ad-res">
              <p className="ch__k">Exemple de résultat</p>
              <div className="ad-res__row">
                <svg viewBox="0 0 120 120" className="ad-res__gauge" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" className="ad-res__track" />
                  <circle cx="60" cy="60" r="50" className="ad-res__arc" pathLength="1" transform="rotate(-90 60 60)" />
                </svg>
                <p className="ad-res__conf"><span className="ad-res__pct">0</span>%<small>confiance</small></p>
              </div>
              <p className="ad-res__state">Anomalie détectée</p>
              <p className="ad-res__reco">Recommandation : faites contrôler le moteur par un mécanicien.</p>
            </div>
          </section>
          <Facts p={autodiag}>
            <figure className="gal gal--phones">
              {[[adRecord, "L'enregistrement"], [adResult, 'Une anomalie'], [adSain, 'Un moteur sain']].map(([src, c]) => (
                <div className="gal__phone" key={c}><img src={src} alt={`AutoDiag Sonore : ${c.toLowerCase()}`} width="600" height="1230" decoding="async" /><span>{c}</span></div>
              ))}
              <figcaption>L'interface web du projet, rendue depuis son code. Résultats de démonstration.</figcaption>
            </figure>
          </Facts>
        </div>

        {/* 03 — Agent KYC */}
        <div className="ch ch--kyc" id="kyc">
          <Intro p={kyc} />
          <section className="ch__demo kyc-demo" aria-label="Une vérification simulée">
            <div className="kyc-stage">
              <ol className="kyc-tabs">{['Recto', 'Verso', 'Décision'].map((t) => <li key={t} className="kyc-tab">{t}</li>)}</ol>
              <div className="kyc-view" aria-hidden="true">
                <span className="kyc-corner" /><span className="kyc-corner" /><span className="kyc-corner" /><span className="kyc-corner" />
                <div className="kyc-card">
                  <div className="kyc-flip">
                    <div className="kyc-face kyc-face--front">
                      <p className="kyc-face__h">Carte d'identité <b>· spécimen</b></p>
                      <span className="kyc-photo"><svg viewBox="0 0 60 72"><circle cx="30" cy="26" r="13" /><path d="M6 72c0-16 11-24 24-24s24 8 24 24" /></svg></span>
                      <span className="kyc-lines"><i /><i /><i /><i /><i /></span>
                      <span className="kyc-chip" />
                    </div>
                    <div className="kyc-face kyc-face--back">
                      <span className="kyc-lines kyc-lines--back"><i /><i /><i /></span>
                      <span className="kyc-mrz">IDCIV&lt;&lt;SPECIMEN&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br />0000000&lt;0CIV&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</span>
                    </div>
                  </div>
                  <span className="kyc-scan" />
                </div>
                <p className="kyc-ok">Identité<br />vérifiée</p>
              </div>
            </div>
            <ul className="kyc-checks">
              {CHECKS.map(([t, d]) => (
                <li key={t} className="kyc-check">
                  <svg className="kyc-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" /></svg>
                  <span><b>{t}</b>{d}</span>
                </li>
              ))}
            </ul>
          </section>
          <Facts p={kyc}>
            <figure className="gal gal--kyc">
              <div className="gal__browser"><p className="shot__bar"><span /><span /><span /><b>agent kyc · démo</b></p><img src={kycDesk} alt="Agent KYC : l'écran de capture, avant d'activer la caméra" width="1600" height="950" decoding="async" /></div>
              <div className="gal__phone"><img src={kycMob} alt="Agent KYC sur mobile" width="600" height="1230" decoding="async" /></div>
              <figcaption>L'interface de l'agent, rendue depuis son code : la caméra à gauche, les contrôles à droite.</figcaption>
            </figure>
          </Facts>
        </div>

        {/* 04 — Allô Planteur */}
        <div className="ch ch--allo" id="allo">
          <svg className="ap-vine" viewBox="0 0 200 1000" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
            <path className="ap-vine__stem" pathLength="1" d="M100 0 C60 120 140 220 100 330 S60 540 100 650 S140 860 100 1000" />
            {VINE.map((l, i) => (
              <ellipse key={i} className="ap-vine__leaf" cx={100 + l.side * 34} cy={l.y} rx={30 * l.s} ry={12 * l.s} transform={`rotate(${l.side * -30} ${100 + l.side * 34} ${l.y})`} />
            ))}
          </svg>
          <Intro p={allo} />
          <section className="ch__demo ap-demo" aria-label="Un diagnostic de plante simulé">
            <div className="ap-phone" aria-hidden="true">
              <svg className="ap-leaf" viewBox="0 0 200 260">
                <path pathLength="1" d="M100 18 C150 40 172 110 160 170 C150 220 120 246 100 246 C80 246 50 220 40 170 C28 110 50 40 100 18 Z" />
                <path pathLength="1" d="M100 22 V244" />
                <path pathLength="1" d="M70 40 C60 110 60 180 76 236" />
                <path pathLength="1" d="M130 40 C140 110 140 180 124 236" />
                <circle className="ap-spot" cx="132" cy="150" r="16" />
                <circle className="ap-spot" cx="118" cy="182" r="10" />
                <circle className="ap-spot" cx="146" cy="120" r="7" />
              </svg>
              <span className="ap-frame" />
              <span className="ap-shutter" />
              <span className="ap-snap">Photo</span>
            </div>
            <ol className="ap-flow">
              <li className="ap-node"><span>01</span><b>La photo</b><small>Une cabosse, prise sur le terrain.</small></li>
              <li className="ap-node"><span>02</span><b>Quelle culture&nbsp;?</b>
                <span className="ap-crops">{CROPS.map((c, i) => <em key={c} className={`ap-crop${i === 0 ? ' is-pick' : ''}`}>{c}</em>)}</span>
              </li>
              <li className="ap-node"><span>03</span><b>Le diagnostic</b>
                <span className="ap-cls">{CLASSES.map(([c, v]) => <span key={c} className="ap-cls__bar"><small>{c}</small><i style={{ width: `${Math.max(v * 100, 3)}%` }} /></span>)}</span>
              </li>
              <li className="ap-node"><span>04</span><b>La fiche conseil</b></li>
            </ol>
            <div className="ap-fiche">
              <p className="ch__k">Fiche conseil · validée par un conseiller</p>
              <p className="ap-fiche__t">Pourriture brune</p>
              <ul>{ADVICE.map((a) => <li key={a}>{a}</li>)}</ul>
              <p className="ch__note">Exemple illustratif.</p>
            </div>
          </section>
          <Facts p={allo}>
            <dl className="ap-stats">
              <div><dt>3</dt><dd>cultures : cacao, anacarde, manioc</dd></div>
              <div><dt>11</dt><dd>états reconnus, maladies et plantes saines</dd></div>
              <div><dt>≈ 96 %</dt><dd>de bons diagnostics sur le jeu de test</dd></div>
            </dl>
            <figure className="gal gal--reports">
              <div className="gal__report"><p className="shot__bar"><span /><span /><span /><b>diagnostic · 11 classes · 495 images de test</b></p><img src={alloDiag} alt="Rapport d'évaluation du modèle de diagnostic : précision par maladie" width="654" height="345" decoding="async" /></div>
              <div className="gal__report"><p className="shot__bar"><span /><span /><span /><b>filtre de culture · 300 images de test</b></p><img src={alloFiltre} alt="Rapport d'évaluation du filtre de culture" width="716" height="256" decoding="async" /></div>
              <figcaption>Les rapports d'entraînement des deux modèles, tels que sortis par l'équipe.</figcaption>
            </figure>
          </Facts>
        </div>

        <Next from="projets" />
      </main>
    </>
  );
}
