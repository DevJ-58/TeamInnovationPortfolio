import { useEffect } from 'react';
import { LINKS } from './Nav';

/** Menu plein écran (mobile) */
export default function Menu({ open, onClose, onGo }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <nav className="menu__links" aria-label="Menu">
        {LINKS.map(([label, target], i) => (
          <a key={label} href={target} tabIndex={open ? 0 : -1} style={{ '--d': `${0.05 * i + 0.1}s` }}
            onClick={(e) => { e.preventDefault(); onGo(target); }}>
            <span className="ui__num">0{i + 1}</span>{label}
          </a>
        ))}
      </nav>
      <p className="menu__foot">teaminnovation225@gmail.com</p>
    </div>
  );
}
