import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import Menu from './Menu';
import { scrollToTarget, getLenis } from '../lib/lenis';

export const LINKS = [
  ['Histoire', '#chapitre-01'],
  ['Équipe', '#equipe'],
  ['Hackathons', '#hackathons'],
  ['Projets', '#projets'],
  ['Contact', '#contact'],
];

export default function Nav({ solid }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const go = (target) => {
    setOpen(false);
    getLenis()?.start();
    if (pathname !== '/') navigate(`/${target}`);
    else scrollToTarget(target);
  };
  const toggle = () => {
    setOpen((o) => { const n = !o; const l = getLenis(); n ? l?.stop() : l?.start(); return n; });
  };

  return (
    <>
      <header className={`nav${solid || pathname !== '/' ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
        <a href="/" className="nav__brand" aria-label="Team Innovation, accueil" onClick={(e) => { e.preventDefault(); go('#entree'); }}>
          <Logo />
          <span>team innovation</span>
        </a>
        <nav className="nav__links" aria-label="Navigation principale">
          {LINKS.map(([l, t]) => (
            <a key={l} href={t} data-hover onClick={(e) => { e.preventDefault(); go(t); }}>{l}</a>
          ))}
        </nav>
        <div className="nav__actions">
          <ThemeToggle />
          <button className="nav__menu" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} onClick={toggle} data-hover><span /><span /></button>
        </div>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} onGo={go} />
    </>
  );
}
