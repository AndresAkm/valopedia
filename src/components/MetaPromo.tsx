import { getAgentImage } from '../content/agentImages'
import { mapPool, seasonMeta, tierLists } from '../content/meta'

export default function MetaPromo() {
  const maps = mapPool.slice(0, 4)

  return (
    <section className="strategy strategy--meta" id="meta-promo">
      <div className="strategy__inner">
        <div className="strategy__copy" data-reveal>
          <span className="strategy__eyebrow">
            Meta competitiva · Parche {seasonMeta.patch}
          </span>
          <h2 className="strategy__title">Domina la meta</h2>
          <p className="strategy__lede">
            Revisa el pulso de agentes, el map pool y las composiciones
            recomendadas para cada rango y estilo de juego, actualizado al
            parche actual.
          </p>
          <ul className="strategy__list">
            <li>Tier lists de SoloQ y coordinado</li>
            <li>Map pool con bando y composición ideal</li>
            <li>Sinergias y ajustes del parche</li>
          </ul>
          <a className="btn btn--primary strategy__cta" href="#/meta">
            Explorar la meta <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="strategy__visual" aria-hidden="true" data-reveal>
          <div className="metaPromo__mock">
            <div className="metaPromo__head">
              <span>Meta / {seasonMeta.version}</span>
              <span>Parche {seasonMeta.patch}</span>
            </div>

            <div className="metaPromo__tiers">
              {tierLists.map((tier) => (
                <div className="metaPromo__row" key={tier.id}>
                  <div className="metaPromo__rowhead">
                    <b>{tier.label}</b>
                    <span>{tier.caption}</span>
                  </div>
                  <div className="metaPromo__agents">
                    {tier.agents.map((agent) => {
                      const image = getAgentImage(agent.name)
                      if (!image) return null
                      return (
                        <span className="metaPromo__agent" key={agent.name}>
                          <img src={image} alt="" loading="lazy" />
                        </span>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="metaPromo__maps">
              {maps.map((map) => (
                <span key={map.name}>{map.name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
