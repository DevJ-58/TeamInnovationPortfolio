import { gsap, useGSAP, reduceMotion } from './gsap';
import { enterDelay } from './portal';

/**
 * Entrée commune d'une dimension : les lignes du titre montent de leur masque,
 * puis le reste apparaît. `extra(tl)` ajoute les gestes propres à chaque monde.
 */
export function useEnter(scope, extra) {
  useGSAP(() => {
    if (reduceMotion()) return;
    const tl = gsap.timeline({ delay: enterDelay(), defaults: { ease: 'expo.out' } });
    tl.from('.dim-head__title .mask > span', { yPercent: 110, duration: 1.3, stagger: 0.08 })
      .from('.dim-head__coord, .dim-head__lede', { opacity: 0, y: 24, duration: 1, stagger: 0.08 }, 0.3);
    extra?.(tl);
  }, { scope });
}
