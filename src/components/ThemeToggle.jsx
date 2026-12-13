import { reduceMotion } from '../lib/gsap';

const META = { light: '#E9EAE6', dark: '#1C2430' };

export function syncThemeMeta() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[document.documentElement.dataset.theme]);
}

/** Bascule clair / sombre : le nouveau mode s'ouvre en cercle depuis le bouton. */
export default function ThemeToggle() {
  const onClick = (e) => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const apply = () => { root.dataset.theme = next; localStorage.setItem('ti-theme', next); syncThemeMeta(); };
    if (!document.startViewTransition || reduceMotion()) return apply();
    const { clientX: x, clientY: y } = e;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  };
  return (
    <button className="theme" onClick={onClick} aria-label="Changer de mode clair / sombre" data-hover>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18Z" className="theme__half" /></svg>
    </button>
  );
}
