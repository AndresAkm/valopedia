import { getCenitalImage } from '../content/cenitalImages'
import { getAgentImage } from '../content/agentImages'

const previewTokens = [
  { name: 'Jett', color: '#b23a36', left: '26%', top: '66%' },
  { name: 'Sova', color: '#b98b4e', left: '54%', top: '38%' },
  { name: 'Brimstone', color: '#4c7a8c', left: '72%', top: '68%' },
]

export default function StrategyPromo() {
  const map = getCenitalImage('Bind')

  return (
    <section className="strategy" id="estrategia">
      <div className="strategy__inner">
        <div className="strategy__copy" data-reveal>
          <span className="strategy__eyebrow">Nuevo · Tablero táctico</span>
          <h2 className="strategy__title">Crea tu estrategia</h2>
          <p className="strategy__lede">
            Abre el tablero, arrastra a los agentes sobre la vista cenital y
            prepara cada ejecución antes de entrar a la partida.
          </p>
          <ul className="strategy__list">
            <li>Vista cenital de los mapas</li>
            <li>Coloca agentes y marca posiciones</li>
            <li>Ideal para executes, retakes y lineups</li>
          </ul>
          <a className="btn btn--primary strategy__cta" href="#/tablero">
            Abrir el tablero <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="strategy__visual" aria-hidden="true" data-reveal>
          <div className="strategy__mock">
            {map && (
              <img className="strategy__map" src={map} alt="" loading="lazy" />
            )}
            {previewTokens.map((token) => {
              const image = getAgentImage(token.name)
              if (!image) return null
              return (
                <span
                  key={token.name}
                  className="strategy__token"
                  style={{
                    left: token.left,
                    top: token.top,
                    borderColor: token.color,
                  }}
                >
                  <img src={image} alt="" loading="lazy" />
                </span>
              )
            })}
            <span className="strategy__spike" />
          </div>
        </div>
      </div>
    </section>
  )
}
