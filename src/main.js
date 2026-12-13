import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/inter';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------------------------------------------------
   Défilement doux (Lenis) synchronisé avec ScrollTrigger
   --------------------------------------------------------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* ---------------------------------------------------------
   Thème clair / sombre — ouverture circulaire depuis le bouton
   --------------------------------------------------------- */
const root = document.documentElement;
const metaTheme = $('meta[name="theme-color"]');
const syncMeta = () => metaTheme.setAttribute('content', root.dataset.theme === 'light' ? '#E9EAE6' : '#1C2430');
syncMeta();

$('#theme-toggle').addEventListener('click', (e) => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const apply = () => { root.dataset.theme = next; localStorage.setItem('ti-theme', next); syncMeta(); };
  if (!document.startViewTransition || reduce) return apply();
  const { clientX: x, clientY: y } = e;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  });
});

/* ---------------------------------------------------------
   Intro : le trait « ti » se dessine, le point ouvre le monde
   --------------------------------------------------------- */
const intro = $('#intro');
const wipe = $('#wipe');

function heroEntrance() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('#w-team', { yPercent: 110, duration: 1.4 }, 0)
    .from('#w-inno', { yPercent: 110, duration: 1.4 }, 0.08)
    .from('.people', { y: '18vh', scale: 0.92, opacity: 0, duration: 1.6, transformOrigin: '50% 100%' }, 0.15)
    .from('.floor', { opacity: 0, duration: 2 }, 0)
    .from('.nav > *', { y: -20, opacity: 0, duration: 1, stagger: 0.08 }, 0.4)
    .from('.hero__ui .ui, .badge', { y: 24, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.55);
  return tl;
}

function runIntro() {
  if (reduce) {
    intro.remove(); wipe.remove();
    document.body.classList.remove('is-loading');
    return;
  }
  const dot = $('.intro__dot');
  gsap.set(dot, { scale: 0, transformOrigin: '50% 50%' });
  const tl = gsap.timeline({ delay: 0.25 });
  tl.to('.intro__stroke:not(.intro__stroke--bar)', { strokeDashoffset: 0, duration: 1.1, ease: 'power3.inOut' })
    .to('.intro__stroke--bar', { strokeDashoffset: 0, duration: 0.6, ease: 'power3.out' }, '-=0.45')
    .to(dot, { scale: 1, duration: 0.7, ease: 'back.out(3)' }, '-=0.2')
    .from('.intro__label span', { y: 12, opacity: 0, stagger: 0.1, duration: 0.6 }, 0.3)
    .add(() => {
      // Le point violet devient le portail d'entrée
      const b = dot.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
      wipe.style.setProperty('--x', `${x}px`);
      wipe.style.setProperty('--y', `${y}px`);
      gsap.timeline()
        .fromTo(wipe, { '--r': `${b.width / 2}px` }, { '--r': `${R}px`, duration: 0.9, ease: 'expo.inOut' })
        .add(() => { intro.remove(); heroEntrance(); }, '-=0.05')
        .to(wipe, { '--h': `${R}px`, duration: 1.1, ease: 'expo.inOut' }, '-=0.02')
        .add(() => {
          wipe.remove();
          document.body.classList.remove('is-loading');
          lenis && lenis.start();
          ScrollTrigger.refresh();
        });
    }, '+=0.25');
}

/* ---------------------------------------------------------
   Profondeur : la scène réagit au pointeur (parallaxe 3D)
   --------------------------------------------------------- */
function initParallax() {
  if (reduce || !finePointer) return;
  const world = $('#world');
  const rotX = gsap.quickTo(world, 'rotationX', { duration: 1.2, ease: 'power3.out' });
  const rotY = gsap.quickTo(world, 'rotationY', { duration: 1.2, ease: 'power3.out' });
  const layers = [...document.querySelectorAll('[data-depth]')].map((el) => ({
    d: parseFloat(el.dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }),
  }));
  addEventListener('pointermove', (e) => {
    const nx = e.clientX / innerWidth - 0.5;
    const ny = e.clientY / innerHeight - 0.5;
    rotY(nx * 6); rotX(-ny * 4);
    layers.forEach((l) => { l.x(nx * 40 * l.d); l.y(ny * 24 * l.d); });
  });
}

/* ---------------------------------------------------------
   Loupe : la vraie couleur de l'équipe sous le curseur
   --------------------------------------------------------- */
function initLens() {
  if (!finePointer) return;
  const img = $('#lens-img');
  const lens = $('#lens');
  const people = $('#people');
  const R = 130;
  let active = false;
  const lx = gsap.quickTo(lens, 'x', { duration: 0.5, ease: 'power3.out' });
  const ly = gsap.quickTo(lens, 'y', { duration: 0.5, ease: 'power3.out' });
  const state = { r: 0, mx: -999, my: -999 };
  const render = () => {
    img.style.setProperty('--lr', `${state.r}px`);
    img.style.setProperty('--mx', `${state.mx}px`);
    img.style.setProperty('--my', `${state.my}px`);
  };
  const toMx = gsap.quickTo(state, 'mx', { duration: 0.5, ease: 'power3.out', onUpdate: render });
  const toMy = gsap.quickTo(state, 'my', { duration: 0.5, ease: 'power3.out', onUpdate: render });

  people.addEventListener('pointerenter', () => {
    active = true;
    gsap.to(state, { r: R, duration: 0.7, ease: 'expo.out', onUpdate: render });
    gsap.to(lens, { scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out' });
    $('#cursor').classList.add('is-hidden');
  });
  people.addEventListener('pointerleave', () => {
    active = false;
    gsap.to(state, { r: 0, duration: 0.5, ease: 'expo.out', onUpdate: render });
    gsap.to(lens, { scale: 0, opacity: 0, duration: 0.5, ease: 'expo.out' });
    $('#cursor').classList.remove('is-hidden');
  });
  people.addEventListener('pointermove', (e) => {
    if (!active) return;
    const b = img.getBoundingClientRect();
    // la taille affichée peut différer de la taille de la boîte (object-fit) : on rapporte au rendu
    toMx(e.clientX - b.left);
    toMy(e.clientY - b.top);
    lx(e.clientX); ly(e.clientY);
  });
}

/* ---------------------------------------------------------
   Défilement : on traverse la scène, puis on passe le portail
   --------------------------------------------------------- */
function initScrollScene() {
  if (reduce) return;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=220%',
      scrub: 1,
      pin: '.hero__stage',
      anticipatePin: 1,
    },
  });

  tl.to('.line--team', { xPercent: -38, opacity: 0.15 }, 0)
    .to('.hero__title .line--inno', { xPercent: 30, opacity: 0.15 }, 0)
    .to('#people', { scale: 1.32, yPercent: 10, transformOrigin: '50% 30%' }, 0)
    .to('.floor__grid', { backgroundPosition: '0px 640px' }, 0)
    .to('.hero__ui', { opacity: 0, y: -40, duration: 0.35 }, 0)
    // le portail s'ouvre au cœur de l'équipe
    .to('#portal', { scale: 1, duration: 0.25, ease: 'power2.out' }, 0.38)
    .to('.portal__inside', { opacity: 1, duration: 0.15 }, 0.52)
    .to('#portal', { scale: 9, duration: 0.45, ease: 'power2.in' }, 0.6)
    .to('.portal__inside', { scale: 0.32, duration: 0.45, ease: 'power2.in' }, 0.6)
    .to('.portal__inside', { opacity: 0, duration: 0.12 }, 0.9)
    .set('.hero__world', { autoAlpha: 0 }, 0.98);

  // La navigation devient pleine une fois le monde traversé
  ScrollTrigger.create({
    trigger: '#chapitre-01', start: 'top 80px',
    onEnter: () => $('#nav').classList.add('is-solid'),
    onLeaveBack: () => $('#nav').classList.remove('is-solid'),
  });

  // Défilement en continu du sol (on avance dans le monde)
  gsap.to('.floor__grid', { backgroundPosition: '+=0px 80px', duration: 4, repeat: -1, ease: 'none' });
}

/* ---------------------------------------------------------
   Chapitre 01 : le texte s'allume mot à mot
   --------------------------------------------------------- */
function initStatement() {
  const el = $('#statement');
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  if (reduce) return;
  gsap.to('#statement .w', {
    opacity: 1, stagger: 0.05, ease: 'none',
    scrollTrigger: { trigger: '#statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });
}

/* ---------------------------------------------------------
   Curseur
   --------------------------------------------------------- */
function initCursor() {
  const c = $('#cursor');
  if (!finePointer || reduce) { c.remove(); return; }
  const x = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' });
  const y = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });
  document.querySelectorAll('[data-hover]').forEach((el) => {
    el.addEventListener('pointerenter', () => c.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => c.classList.remove('is-hover'));
  });
}

/* ---------------------------------------------------------
   Ancres (passent par Lenis)
   --------------------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView();
  });
});

initParallax();
initLens();
initScrollScene();
initStatement();
initCursor();

// on attend les polices pour des mesures justes, puis on lance l'intro
(document.fonts ? document.fonts.ready : Promise.resolve()).then(runIntro);
