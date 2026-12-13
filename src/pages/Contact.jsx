import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/gsap';
import { useEnter } from '../lib/useEnter';
import { team } from '../data/team';
import { photo } from '../data/photos';
import PortalLink from '../components/PortalLink';
import Next from '../components/Next';
import WorldBg from '../components/WorldBg';
import '../styles/contact.css';

const MAIL = 'teaminnovation225@gmail.com';

/**
 * Le trait du visiteur : la souris (ou le doigt) laisse une ligne violette qui se rétracte.
 * Sans geste, le trait dessine seul une boucle lente.
 */
function useTrail(canvasRef) {
  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    let w, h, dpr, raf, last = 0;
    const pts = [];
    const resize = () => {
      dpr = Math.min(devicePixelRatio, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
    };
    resize();
    const add = (x, y) => { pts.push({ x, y, t: performance.now() }); last = performance.now(); };
    const onMove = (e) => {
      const b = c.getBoundingClientRect();
      if (e.clientY < b.top || e.clientY > b.bottom) return;
      add(e.clientX - b.left, e.clientY - b.top);
    };
    const color = () => getComputedStyle(document.documentElement).getPropertyValue('--violet').trim() || '#7B61FF';
    let col = color();
    const mo = new MutationObserver(() => { col = color(); });
    mo.observe(document.documentElement, { attributes: true });
    const loop = (now) => {
      // Boucle automatique quand personne ne dessine
      if (now - last > 1800) {
        const t = now / 1000;
        pts.push({ x: w / 2 + Math.sin(t * 0.9) * w * 0.32, y: h / 2 + Math.sin(t * 1.8) * h * 0.22, t: now });
      }
      while (pts.length && now - pts[0].t > 900) pts.shift();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (pts.length > 1) {
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(10, w * 0.012); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        const e = pts[pts.length - 1];
        ctx.lineTo(e.x, e.y); ctx.stroke();
        // le point du i, au bout du trait
        ctx.fillStyle = getComputedStyle(c).color;
        ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(9, w * 0.009), 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    if (!reduceMotion()) raf = requestAnimationFrame(loop);
    addEventListener('pointermove', onMove);
    addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('resize', resize); mo.disconnect(); };
  }, [canvasRef]);
}

/** Dimension 05 — Le contact */
export default function Contact() {
  const root = useRef(null);
  const canvas = useRef(null);
  const [copied, setCopied] = useState(false);
  useTrail(canvas);

  useEnter(root, (tl) => {
    tl.from('.mail', { opacity: 0, y: 40, duration: 1.2 }, 0.5);
  });

  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.fromTo('.crew-mini__item', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.crew-mini', start: 'top 80%', toggleActions: 'play none none reverse' } });
    gsap.fromTo('.sign__word', { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.sign', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }, { scope: root });

  const copy = async () => {
    try { await navigator.clipboard.writeText(MAIL); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { /* rien */ }
  };

  return (
    <>
    <WorldBg kind="ruled" />
    <main className="dim dim--contact" ref={root} data-dim="contact">
      <header className="dim-head ct-head">
        <canvas className="trail" ref={canvas} aria-hidden="true" />
        <p className="dim-head__coord">Dimension 05 / 05<br />Le contact · Yamoussoukro</p>
        <p className="ct-head__hint" aria-hidden="true">Bougez : laissez votre trait</p>
        <h1 className="dim-head__title">
          <span className="mask"><span>Construisons</span></span>
          <span className="mask"><span><em>ensemble.</em></span></span>
        </h1>
        <div className="mail">
          <a className="mail__link" href={`mailto:${MAIL}`} data-hover>{MAIL}</a>
          <button className="mail__copy" onClick={copy} data-hover>{copied ? 'Copié ✓' : "Copier l'adresse"}</button>
        </div>
      </header>

      <section className="ct-info">
        <div><p className="next__kicker">Base</p><p className="ct-info__v">Yamoussoukro,<br />Côte d'Ivoire</p></div>
        <div><p className="next__kicker">Disponibles pour</p><p className="ct-info__v">Hackathons<br />&amp; projets</p></div>
      </section>

      <section className="crew-mini" aria-label="Écrire à un membre">
        <p className="next__kicker">Ou parlez directement à l'un de nous</p>
        <div className="crew-mini__list">
          {team.map((m) => (
            <PortalLink key={m.id} to={`/equipe/${m.id}`} title={m.first} className="crew-mini__item">
              <img src={photo(m.id)} alt="" loading="lazy" />
              <span className="crew-mini__name">{m.first}</span>
              <span className="crew-mini__role">{m.role}</span>
            </PortalLink>
          ))}
        </div>
      </section>

      <section className="sign" aria-hidden="true">
        <p className="sign__word">team innovation</p>
      </section>

      <Next from="contact" kicker="Le voyage recommence" />
    </main>
    </>
  );
}
