import { getAgentImage } from '../../content/agentImages'
import { getMapImage } from '../../content/mapImages'
import { mapPool, seasonMeta, tierLists } from '../../content/meta'
import type { SideBias } from '../../types/meta'

const SIDE_LABEL: Record<SideBias, string> = {
  atk: 'ATK',
  def: 'DEF',
  even: 'EQ',
}

const featuredMap = mapPool.find((map) => map.name === 'Bind') ?? mapPool[0]
const soloqTier = tierLists.find((tier) => tier.id === 'soloq')

export default function MetaStrategyPromo() {
  const mapImage = featuredMap ? getMapImage(featuredMap.name) : undefined
  const compAgents = featuredMap?.comp.map((slot) => slot.agents[0]) ?? []

  function scrollToMapPool() {
    document
      .getElementById('meta-mapas')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      className="metastrategy"
      id="meta-estrategia"
      aria-labelledby="meta-estrategia-title"
    >
      <div className="metastrategy__inner">
        <div className="metastrategy__copy" data-reveal>
          <span className="metastrategy__eyebrow">
            Del dato al plan
            <span className="metastrategy__patch">
              Parche {seasonMeta.patch}
            </span>
          </span>
          <h2 className="metastrategy__title" id="meta-estrategia-title">
            Convierte el meta en estrategia
          </h2>
          <p className="metastrategy__lede">
            Cruza el map pool, el pulso de agentes y las sinergias del parche
            para elegir qué jugar y cómo plantear la ronda.
          </p>
          <ul className="metastrategy__list">
            <li>Mapa, bando y composición en una sola lectura</li>
            <li>Win rate, pick rate y tiers cruzados</li>
            <li>Del análisis al tablero táctico</li>
          </ul>
          <div className="metastrategy__actions">
            <a className="btn btn--primary metastrategy__cta" href="#/tablero">
              Abrir el tablero <span aria-hidden="true">↗</span>
            </a>
            <button
              className="metastrategy__link"
              type="button"
              onClick={scrollToMapPool}
            >
              Ver el map pool
            </button>
          </div>
        </div>

        <div className="metastrategy__visual" aria-hidden="true" data-reveal>
          <div className="metastrategy__mock">
            <div className="metastrategy__mockhead">
              <span>Meta / {seasonMeta.version}</span>
              <span>Parche {seasonMeta.patch}</span>
            </div>

            {featuredMap && (
              <>
                <div className="metastrategy__mapwrap">
                  {mapImage && (
                    <img
                      className="metastrategy__map"
                      src={mapImage}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  <span
                    className="metastrategy__side"
                    data-side={featuredMap.side}
                  >
                    {SIDE_LABEL[featuredMap.side]}
                  </span>
                  <div className="metastrategy__tokens">
                    {compAgents.map((name, index) => {
                      const image = getAgentImage(name)
                      if (!image) return null
                      return (
                        <span
                          className="metastrategy__token"
                          key={`${name}-${index}`}
                        >
                          <img src={image} alt="" loading="lazy" />
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div className="metastrategy__mockfoot">
                  <div className="metastrategy__mockline">
                    <span className="metastrategy__mocklabel">Mapa</span>
                    <b>{featuredMap.name}</b>
                    <span className="metastrategy__mocknote">
                      Comp recomendada
                    </span>
                  </div>
                  {soloqTier && (
                    <div className="metastrategy__mockline">
                      <span className="metastrategy__mocklabel">SoloQ</span>
                      <div className="metastrategy__tieravatars">
                        {soloqTier.agents.map((agent) => {
                          const image = getAgentImage(agent.name)
                          if (!image) return null
                          return (
                            <span
                              className="metastrategy__token metastrategy__token--tier"
                              key={agent.name}
                            >
                              <img src={image} alt="" loading="lazy" />
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
