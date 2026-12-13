import { Fragment } from 'react';

/** Découpe un texte en mots masqués, prêts à monter (class .sw > .sw__i). */
export default function SplitWords({ text, className = '' }) {
  const words = text.split(' ');
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className={`sw ${className}`}><span className="sw__i">{w}</span></span>
      {i < words.length - 1 ? ' ' : ''}
    </Fragment>
  ));
}
