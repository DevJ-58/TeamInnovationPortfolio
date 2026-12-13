import { dimensions } from '../data/dimensions';
import { team } from '../data/team';
import Logo from './Logo';
import PortalLink from './PortalLink';

/** Le pied de chaque monde : la signature de l'équipe, avant la porte suivante. */
export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot__top">
        <div className="foot__brand">
          <Logo className="foot__logo" />
          <p className="foot__tag">Construire l'avenir de la technologie, <em>un projet à la fois.</em></p>
        </div>
        <nav className="foot__col" aria-label="Dimensions">
          <p className="foot__h">Dimensions</p>
          {dimensions.map((d) => (
            <PortalLink key={d.id} to={d.path} title={d.name}><span className="foot__n">{d.num}</span>{d.name}</PortalLink>
          ))}
        </nav>
        <nav className="foot__col" aria-label="L'équipe">
          <p className="foot__h">L'équipe</p>
          {team.map((m) => (
            <PortalLink key={m.id} to={`/equipe/${m.id}`} title={m.first}>{m.first}</PortalLink>
          ))}
        </nav>
        <div className="foot__col">
          <p className="foot__h">Écrire</p>
          <a href="mailto:teaminnovation225@gmail.com" data-hover>teaminnovation225@gmail.com</a>
          <p className="foot__h foot__h--gap">Base</p>
          <p>Yamoussoukro, Côte d'Ivoire</p>
        </div>
      </div>
      <p className="foot__word" aria-hidden="true">team innovation</p>
      <p className="foot__legal"><span>© 2026 Team Innovation</span><span>Fait à Yamoussoukro, avec soin.</span></p>
    </footer>
  );
}
