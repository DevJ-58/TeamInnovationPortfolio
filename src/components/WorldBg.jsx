import { useEffect, useRef } from 'react';
import { Field } from '../lib/fields';
import { reduceMotion } from '../lib/gsap';

/** Le fond vivant d'un monde : posé derrière la page, il ne capte jamais le pointeur. */
export default function WorldBg({ kind, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const f = new Field(ref.current, kind);
    if (reduceMotion()) f.frame(0.016); else f.start();
    return () => f.dispose();
  }, [kind]);
  return <canvas ref={ref} className={`world-bg world-bg--${kind} ${className}`} aria-hidden="true" />;
}
