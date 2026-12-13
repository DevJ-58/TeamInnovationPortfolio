import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import '../styles/domain.css';

/**
 * Le domaine d'un membre : une scène épinglée qui joue son métier au fil du défilement.
 * Chaque rôle a sa scène (pipeline, plan de travail, schéma, requête, modèle).
 */

/* ---------- Lead · DevOps : du commit à la mise en ligne ---------- */
const PIPE = ['Commit', 'Build', 'Tests', 'Déploiement', 'En ligne'];
const LOG = [
  ['$', 'git push origin main'],
  ['build', 'installation des dépendances', 'ok'],
  ['tests', 'suite complète', 'ok'],
  ['image', 'construction du conteneur', 'ok'],
  ['deploy', 'mise en ligne, sans coupure', 'ok'],
  ['✓', 'en production'],
];
function Pipeline() {
  return (
    <div className="dm-pipe">
      <ol className="dm-pipe__bar">
        {PIPE.map((p) => <li key={p} className="dm-pipe__node"><i /><span>{p}</span></li>)}
        <span className="dm-pipe__fill" aria-hidden="true" />
      </ol>
      <div className="dm-term">
        <p className="dm-term__bar"><span /><span /><span /><b>équipe · pipeline</b></p>
        <div className="dm-term__body">
          {LOG.map(([k, t, ok], i) => (
            <p className={`dm-term__line${k === '✓' ? ' is-done' : ''}`} key={i}>
              <span className="dm-term__k">{k}</span><span className="dm-term__t">{t}</span>{ok && <span className="dm-term__ok">{ok}</span>}
            </p>
          ))}
        </div>
      </div>
      <div className="dm-pipe__team" aria-hidden="true">
        {['M', 'F', 'D', 'J', 'S'].map((l) => <span key={l}>{l}</span>)}
        <em>5 sur la même branche</em>
      </div>
    </div>
  );
}
function pipelineTl(tl, q) {
  const nodes = q('.dm-pipe__node');
  tl.fromTo('.dm-pipe__fill', { scaleX: 0 }, { scaleX: 1, duration: 4, ease: 'none' }, 0.2);
  nodes.forEach((n, i) => tl.fromTo(n, { '--on': 0 }, { '--on': 1, duration: 0.2 }, 0.2 + i * 0.95));
  q('.dm-term__line').forEach((l, i) => tl.fromTo(l, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.25 }, 0.1 + i * 0.8));
  tl.fromTo('.dm-pipe__team span', { scale: 0 }, { scale: 1, stagger: 0.08, duration: 0.3, ease: 'back.out(2)' }, 3.6)
    .fromTo('.dm-pipe__team em', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 4);
}

/* ---------- Frontend · Design : de la grille à l'écran ---------- */
const SWATCH = [['Ardoise', '#1C2430'], ['Pierre', '#E9EAE6'], ['Violet', '#7B61FF']];
function Canvas() {
  return (
    <div className="dm-canvas">
      <div className="dm-board">
        <div className="dm-board__cols" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <div className="dm-board__ui">
          <span className="dm-ui dm-ui--nav" />
          <span className="dm-ui dm-ui--title">Entrer dans le monde</span>
          <span className="dm-ui dm-ui--text" />
          <span className="dm-ui dm-ui--text dm-ui--short" />
          <span className="dm-ui dm-ui--btn">Entrer</span>
          <span className="dm-ui dm-ui--img" />
        </div>
        <span className="dm-red dm-red--a">24</span>
        <span className="dm-red dm-red--b">48</span>
      </div>
      <div className="dm-swatches">
        {SWATCH.map(([n, c]) => <span className="dm-sw" key={n}><i style={{ background: c }} /><b>{n}</b><code>{c}</code></span>)}
        <span className="dm-type">Aa</span>
      </div>
      <pre className="dm-code" aria-label="Le composant en code">
        <code>
          <span className="c-t">{'<Button'}</span> <span className="c-a">variant</span>=<span className="c-s">"violet"</span><span className="c-t">{'>'}</span>{'\n'}
          {'  '}Entrer{'\n'}
          <span className="c-t">{'</Button>'}</span>
        </code>
      </pre>
    </div>
  );
}
function canvasTl(tl) {
  tl.fromTo('.dm-board', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }, 0)
    .fromTo('.dm-board__cols i', { scaleY: 0 }, { scaleY: 1, stagger: 0.04, duration: 0.4, transformOrigin: '50% 0%' }, 0.2)
    .fromTo('.dm-ui', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.25, duration: 0.35 }, 0.9)
    .fromTo('.dm-red', { opacity: 0 }, { opacity: 1, stagger: 0.15, duration: 0.2 }, 2)
    .fromTo('.dm-sw', { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.15, duration: 0.3 }, 2.2)
    .fromTo('.dm-type', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3 }, 2.6)
    .fromTo('.dm-ui--btn', { backgroundColor: 'rgba(123,97,255,0)' }, { backgroundColor: '#7b61ff', duration: 0.3 }, 2.8)
    .fromTo('.dm-board__cols', { opacity: 1 }, { opacity: 0, duration: 0.4 }, 3.3)
    .fromTo('.dm-code', { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' }, 3.4);
}

/* ---------- Backend · Bases de données : modéliser, relier, interroger ---------- */
const TABLES = [
  ['planteur', [['id', 'PK'], ['nom'], ['region']]],
  ['diagnostic', [['id', 'PK'], ['planteur_id', 'FK'], ['maladie_id', 'FK'], ['confiance']]],
  ['maladie', [['id', 'PK'], ['culture'], ['fiche_conseil']]],
];
// Les relations relient la clé étrangère à la clé primaire, mesurées sur la page
const RELS = [['diagnostic', 'planteur_id', 'planteur'], ['diagnostic', 'maladie_id', 'maladie']];
function Schema() {
  const box = useRef(null);
  const [paths, setPaths] = useState([]);
  useLayoutEffect(() => {
    const el = box.current;
    const draw = () => {
      // positions de mise en page (sans les transformations de l'animation)
      const row = (t, c) => {
        const r = el.querySelector(`[data-t="${t}"] [data-c="${c}"]`);
        if (!r) return null;
        let left = 0, top = 0;
        for (let n = r; n && n !== el; n = n.offsetParent) { left += n.offsetLeft; top += n.offsetTop; }
        return { left, right: left + r.offsetWidth, top, height: r.offsetHeight };
      };
      const o = { left: 0, top: 0 };
      setPaths(RELS.map(([t, c, to]) => {
        const a = row(t, c), b = row(to, 'id');
        if (!a || !b) return '';
        const left = b.left < a.left;
        const x0 = (left ? a.left : a.right) - o.left, y0 = a.top + a.height / 2 - o.top;
        const x1 = (left ? b.right : b.left) - o.left, y1 = b.top + b.height / 2 - o.top;
        const mx = (x0 + x1) / 2;
        return `M${x0} ${y0}C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
      }));
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="dm-schema">
      <div className="dm-tables" ref={box}>
        {TABLES.map(([n, cols]) => (
          <div className="dm-table" key={n} data-t={n}>
            <p className="dm-table__name">{n}</p>
            {cols.map(([c, k]) => <p className="dm-table__col" key={c} data-c={c}><span>{c}</span>{k && <em className={`is-${k.toLowerCase()}`}>{k}</em>}</p>)}
          </div>
        ))}
        <svg className="dm-rel" aria-hidden="true">
          {RELS.map((_, i) => <path key={i} d={paths[i] || 'M0 0'} pathLength="1" />)}
        </svg>
      </div>
      <pre className="dm-sql"><code>
        <span className="c-t">SELECT</span> m.culture, m.fiche_conseil{'\n'}
        <span className="c-t">FROM</span> diagnostic d{'\n'}
        <span className="c-t">JOIN</span> maladie m <span className="c-t">ON</span> m.id = d.maladie_id{'\n'}
        <span className="c-t">WHERE</span> d.planteur_id = <span className="c-s">?</span>;
      </code></pre>
      <div className="dm-perf">
        <p><span>sans index</span><i className="dm-perf__bar dm-perf__bar--slow" /></p>
        <p><span>avec index</span><i className="dm-perf__bar dm-perf__bar--fast" /></p>
      </div>
    </div>
  );
}
function schemaTl(tl, q) {
  q('.dm-table').forEach((t, i) => tl.fromTo(t, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, i * 0.3));
  tl.fromTo('.dm-table__col', { opacity: 0 }, { opacity: 1, stagger: 0.05, duration: 0.2 }, 0.4)
    .fromTo('.dm-rel path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.3, duration: 0.6 }, 1.3)
    .fromTo('.dm-table__col em.is-fk', { backgroundColor: 'rgba(123,97,255,0)', color: 'currentColor' }, { backgroundColor: '#7b61ff', color: '#e9eae6', duration: 0.2 }, 1.6)
    .fromTo('.dm-sql', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 2.2)
    .fromTo('.dm-perf', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3)
    .fromTo('.dm-perf__bar--slow', { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'none' }, 3.1)
    .fromTo('.dm-perf__bar--fast', { scaleX: 0 }, { scaleX: 0.08, duration: 0.2 }, 3.7);
}

/* ---------- Backend : la requête traverse le serveur ---------- */
const LAYERS = [['Route', 'POST /analyse'], ['Contrôle', 'jeton · entrée validée'], ['Service', 'appel du modèle'], ['Base', 'résultat enregistré']];
function Api() {
  return (
    <div className="dm-api">
      <p className="dm-req"><b>POST</b> /analyse <span>image/jpeg · 1,2 Mo</span></p>
      <ol className="dm-layers">
        {LAYERS.map(([n, t], i) => (
          <li className="dm-layer" key={n}><span className="dm-layer__n">0{i + 1}</span><b>{n}</b><span>{t}</span><i className="dm-layer__ok" aria-hidden="true" /></li>
        ))}
        <span className="dm-packet" aria-hidden="true" />
      </ol>
      <pre className="dm-res"><code>
        <span className="c-t">200 OK</span>{'\n'}
        {'{'}{'\n'}
        {'  '}<span className="c-a">"culture"</span>: <span className="c-s">"cacao"</span>,{'\n'}
        {'  '}<span className="c-a">"etat"</span>: <span className="c-s">"pourriture brune"</span>,{'\n'}
        {'  '}<span className="c-a">"fiche"</span>: <span className="c-s">"/conseils/cacao-pb"</span>{'\n'}
        {'}'}
      </code></pre>
    </div>
  );
}
function apiTl(tl, q) {
  tl.fromTo('.dm-req', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.3 }, 0);
  q('.dm-layer').forEach((l, i) => {
    tl.fromTo(l, { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, 0.4 + i * 0.75)
      .fromTo(l.querySelector('.dm-layer__ok'), { scale: 0 }, { scale: 1, duration: 0.2, ease: 'back.out(3)' }, 0.65 + i * 0.75);
  });
  tl.fromTo('.dm-packet', { top: '0%' }, { top: '100%', duration: 3, ease: 'none' }, 0.3)
    .fromTo('.dm-res', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, 3.4);
}

/* ---------- Backend · IA : entraîner, mesurer ---------- */
// Courbes d'apprentissage illustratives ; la précision finale est celle du rapport d'Allô Planteur
const N = 24;
const curve = (f) => Array.from({ length: N + 1 }, (_, i) => `${i ? 'L' : 'M'}${(i / N) * 300} ${f(i / N)}`).join(' ');
const LOSS = curve((u) => 20 + 150 * Math.exp(-u * 4.2) + Math.sin(u * 40) * 3 * (1 - u));
const ACC = curve((u) => 180 - 165 * (1 - Math.exp(-u * 3.6)) + Math.sin(u * 33) * 2.5 * (1 - u));
function Model() {
  return (
    <div className="dm-model">
      <div className="dm-plot">
        <svg viewBox="-10 0 320 200" className="dm-plot__svg" aria-hidden="true">
          <path className="dm-plot__axis" d="M0 0V190H300" />
          <path className="dm-plot__loss" d={LOSS} pathLength="1" />
          <path className="dm-plot__acc" d={ACC} pathLength="1" />
        </svg>
        <p className="dm-plot__leg"><span className="is-acc">précision</span><span className="is-loss">perte</span><span>époques →</span></p>
        <p className="dm-score"><b className="dm-score__n">0,958</b><span>précision · 495 images de test · 11 classes</span></p>
      </div>
      <div className="dm-matrix" aria-hidden="true">
        {Array.from({ length: 121 }, (_, i) => <i key={i} className={i % 12 === 0 ? 'is-diag' : (i * 7) % 23 === 0 ? 'is-miss' : ''} />)}
      </div>
    </div>
  );
}
function modelTl(tl) {
  const n = { v: 0 };
  tl.fromTo('.dm-plot__loss', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'none' }, 0.2)
    .fromTo('.dm-plot__acc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'none' }, 0.2)
    .fromTo('.dm-matrix i', { opacity: 0 }, { opacity: 1, stagger: { each: 0.008, from: 'start' }, duration: 0.1 }, 1.6)
    .fromTo('.dm-score', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 }, 2.6)
    .fromTo(n, { v: 0 }, { v: 0.958, duration: 0.8, onUpdate() { const el = document.querySelector('.dm-score__n'); if (el) el.textContent = n.v.toFixed(3).replace('.', ','); } }, 2.6);
}

const SCENES = { pipeline: [Pipeline, pipelineTl], canvas: [Canvas, canvasTl], schema: [Schema, schemaTl], api: [Api, apiTl], model: [Model, modelTl] };

export default function Domain({ m }) {
  const root = useRef(null);
  const [Scene, build] = SCENES[m.domain.scene];

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const steps = q('.dm-steps li');
    if (reduceMotion()) { steps.forEach((s) => s.style.setProperty('--on', 1)); return; }
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: '+=240%', pin: true, scrub: 0.6, anticipatePin: 1 },
    });
    build(tl, q);
    const D = Math.max(4.2, tl.duration());
    steps.forEach((s, i) => tl.fromTo(s, { '--on': 0 }, { '--on': 1, duration: 0.2 }, (i / steps.length) * D));
    tl.to({}, { duration: 0.4 }, D);
  }, { scope: root });

  return (
    <section className={`dm dm--${m.domain.scene}`} ref={root} aria-label={`Le domaine de ${m.first}`}>
      <div className="dm__text">
        <p className="next__kicker">Le domaine de {m.first} · {m.domain.area}</p>
        <h2 className="dm__title">{m.domain.title}</h2>
        <ol className="dm-steps">
          {m.domain.steps.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
        </ol>
        <p className="dm__note">{m.domain.scene === 'model' ? "Chiffres du rapport d'entraînement d'Allô Planteur ; courbes illustratives." : 'Illustration du rôle, jouée au défilement.'}</p>
      </div>
      <div className="dm__stage"><Scene /></div>
    </section>
  );
}
