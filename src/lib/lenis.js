import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduceMotion } from './gsap';

let lenis = null;

/** Défilement doux, synchronisé avec ScrollTrigger. Démarre à l'arrêt (l'intro le lance). */
export function initLenis() {
  if (lenis || reduceMotion()) return lenis;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  return lenis;
}

export const getLenis = () => lenis;

export function scrollToTarget(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
}
