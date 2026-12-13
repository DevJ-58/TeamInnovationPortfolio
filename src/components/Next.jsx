import { nextOf } from '../data/dimensions';
import Gate from './Gate';

/** Fin de chaque monde : pas de pied de page, juste la porte vers le suivant. */
export default function Next({ from, to, kicker }) {
  const d = to || nextOf(from);
  return <Gate to={d.path} from={from || 'equipe'} num={d.num} name={d.name} glyph={d.glyph} kicker={kicker} />;
}
