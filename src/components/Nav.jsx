import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { scrollToTarget } from '../lib/lenis';

const LINKS = ['Histoire', 'Équipe', 'Projets', 'Hackathons', 'Contact'];

export default function Nav({ solid }) {
  const go = (e, target) => { e.preventDefault(); scrollToTarget(target); };
  return (
    <header className={`nav${solid ? ' is-solid' : ''}`}>
      <a href="#entree" className="nav__brand" aria-label="Team Innovation, accueil" onClick={(e) => go(e, '#entree')}>
        <Logo />
        <span>team innovation</span>
      </a>
      <nav className="nav__links" aria-label="Navigation principale">
        {LINKS.map((l) => (
          <a key={l} href="#chapitre-01" data-hover onClick={(e) => go(e, '#chapitre-01')}>{l}</a>
        ))}
      </nav>
      <div className="nav__actions">
        <ThemeToggle />
        <button className="nav__menu" aria-label="Ouvrir le menu" data-hover><span /><span /></button>
      </div>
    </header>
  );
}
