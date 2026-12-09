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
          Proyecto fan no oficial. VALORANT y Riot Games son marcas de Riot
          Games, Inc. Esta página no está afiliada ni patrocinada por Riot
          Games. Consulta el{' '}
          <a
            href="https://www.riotgames.com/es/legal"
            target="_blank"
            rel="noreferrer noopener"
          >
            aviso legal de Riot Games
          </a>
          .
        </p>
        <p className="footer__meta">
          Datos de referencia de{' '}
          <a
            href="https://valorant-api.com"
            target="_blank"
            rel="noreferrer noopener"
          >
            valorant-api.com
          </a>
          . El juego cambia con cada parche.
        </p>
      </div>
    </footer>
  )
}
