import { portalTo } from '../lib/portal';

/** Lien vers une autre dimension : passe par le portail au lieu d'un simple saut de page. */
export default function PortalLink({ to, title, children, onClick, ...rest }) {
  const go = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    onClick?.(e);
    let { clientX: x, clientY: y } = e;
    if (!e.detail) {
      const b = e.currentTarget.getBoundingClientRect();
      x = b.left + b.width / 2; y = b.top + b.height / 2;
    }
    portalTo(to, { x, y, title });
  };
  return <a href={to} onClick={go} data-hover {...rest}>{children}</a>;
}
