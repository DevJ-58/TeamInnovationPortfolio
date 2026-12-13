export default function Kicker({ num, children }) {
  return <p className="kicker"><span className="ui__num">{num}</span><span>{children}</span></p>;
}
