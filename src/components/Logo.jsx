/** Le monogramme « ti » : un seul trait (violet) et un point (contraste du mode). */
export default function Logo({ className = 'logo', title }) {
  return (
    <svg className={className} viewBox="0 0 256 256" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <g transform="translate(10 4)">
        <g className="logo__stroke">
          <path d="M96 40V164A40 40 0 0 0 176 164V96" />
          <path d="M60 96H136" />
        </g>
        <circle className="logo__dot" cx="176" cy="48" r="18" />
      </g>
    </svg>
  );
}
