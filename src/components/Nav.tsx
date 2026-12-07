import { valorantLogo } from '../content/images'

const links = [
  { href: '#que-es', label: 'El juego' },
  { href: '#agentes', label: 'Agentes' },
  { href: '#mapas', label: 'Mapas' },
  { href: '#arsenal', label: 'Arsenal' },
  { href: '#rangos', label: 'Rangos' },
  { href: '#descargar', label: 'Descargar' },
]

export default function Nav() {
  return (
    <header className="nav">
      <a className="nav__brand" href="#top">
        <img className="nav__logo" src={valorantLogo} alt="Valorant" />
        <span className="nav__word">Valopedia</span>
      </a>
      <nav className="nav__links" aria-label="Secciones">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <a className="nav__meta" href="#/meta">
        Meta
      </a>
      <a className="nav__cta" href="#/tablero">
        Crear estrategia
      </a>
      <span className="nav__tag">Archivo no oficial</span>
    </header>
  )
}
