import { ScrollTrigger } from './gsap';
import { portalBusy } from './portal';
import { getLenis } from './lenis';

/**
 * Les positions des pins sont calculées une fois. Si la page grandit ensuite (polices, images,
 * contenu chargé tard), elles deviennent fausses : une section démarre dans la précédente.
 * On surveille donc la hauteur réelle du document et on recalcule, une seule fois, quand elle bouge.
 */
let lastH = 0, timer = 0, started = false;

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (portalBusy()) return schedule(); // le portail recalcule lui-même pendant la traversée
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastH) < 2) return;
    ScrollTrigger.refresh();
    lastH = document.documentElement.scrollHeight;
  }, 180);
}

export const markLayout = () => { lastH = document.documentElement.scrollHeight; getLenis()?.resize(); };

export function watchLayout() {
  if (started) return; started = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  markLayout();
  new ResizeObserver(schedule).observe(document.body);
  document.fonts?.ready.then(schedule);
  // une image qui finit de charger (capture, portrait) : on vérifie la hauteur
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') schedule(); }, true);
  ScrollTrigger.addEventListener('refresh', markLayout);
}

/** Attend que les images et les polices du monde affiché soient prêtes (borné dans le temps). */
export function layoutReady(root, max = 900) {
  const imgs = [...(root || document).querySelectorAll('img')].filter((i) => !i.complete);
  const all = Promise.all([document.fonts?.ready, ...imgs.map((i) => i.decode().catch(() => {}))]);
  return Promise.race([all, new Promise((r) => setTimeout(r, max))]);
}
