import { valorantLogo } from '../content/images'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner" data-reveal>
        <div className="footer__brand">
          <img className="footer__logo" src={valorantLogo} alt="Valorant" />
          <span>Valopedia</span>
        </div>
        <p className="footer__note">
          Proyecto fan no oficial. VALORANT y Riot Games son marcas de Riot Games,
          Inc. Esta página no está afiliada ni patrocinada por Riot Games.
        </p>
        <p className="footer__meta">
          Datos de referencia; el juego cambia con cada parche.
        </p>
      </div>
    </footer>
  )
}
