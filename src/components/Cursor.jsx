import { useEffect, useRef } from 'react';
import { gsap, finePointer, reduceMotion } from '../lib/gsap';

export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!finePointer() || reduceMotion()) { c.style.display = 'none'; return; }
    const x = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' });
    const move = (e) => {
      x(e.clientX); y(e.clientY);
      const t = e.target.closest?.('[data-hover]');
      c.classList.toggle('is-hover', !!t);
      c.classList.toggle('is-hidden', !!e.target.closest?.('[data-lens]'));
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);
  return <div className="cursor" ref={ref} aria-hidden="true" />;
}
