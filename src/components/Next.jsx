import { nextOf } from '../data/dimensions';
import Footer from './Footer';
import Gate from './Gate';

/** Fin de chaque monde : la signature, puis la porte qui s'ouvre en continuant à défiler. */
export default function Next({ from, to, kicker }) {
  const d = to || nextOf(from);
  return (
    <>
      <Footer />
      <Gate to={d.path} num={d.num} name={d.name} glyph={d.glyph} kicker={kicker} />
    </>
  );
}
