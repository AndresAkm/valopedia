import { useState } from 'react'
import { maps } from '../content/maps'
import { getMapImage } from '../content/mapImages'

export default function MapsSection() {
  const [selected, setSelected] = useState(maps[0].name)
  const current = maps.find((map) => map.name === selected) ?? maps[0]
  const image = getMapImage(current.name)
  const index = maps.findIndex((map) => map.name === current.name)

  return (
    <section className="band band--maps" id="mapas">
      <div className="band__head" data-reveal>
        <h2 className="band__title">Mapas</h2>
        <p className="band__lede">
          Trece escenarios con su propia lógica de rotación. Elegí un mapa para
          ver su detalle y qué lo hace distinto.
        </p>
      </div>

      <div className="mapviewer" data-reveal>
        <div className="mapviewer__detail">
          <figure className="mapviewer__figure">
            {image && <img src={image} alt={`Vista de ${current.name}`} />}
          </figure>
          <div className="mapviewer__info">
            <span className="mapviewer__count">
              Mapa {String(index + 1).padStart(2, '0')} /{' '}
              {String(maps.length).padStart(2, '0')}
            </span>
            <span className="mapviewer__loc">{current.location}</span>
            <h3 className="mapviewer__name">{current.name}</h3>
            <div
              className="mapviewer__sites"
              aria-label={`Sitios ${current.sites.join(', ')}`}
            >
              {current.sites.map((site) => (
                <span className="mapviewer__site" key={site}>
                  {site}
                </span>
              ))}
            </div>
            <p className="mapviewer__note">{current.note}</p>
            <p className="mapviewer__desc">{current.description}</p>
          </div>
        </div>

        <div
          className="mapviewer__picker"
          role="tablist"
          aria-label="Elegir mapa"
        >
          {maps.map((map) => {
            const thumb = getMapImage(map.name)
            const active = map.name === current.name
            return (
              <button
                key={map.name}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'is-active' : ''}
                onClick={() => setSelected(map.name)}
              >
                {thumb && <img src={thumb} alt="" loading="lazy" />}
                <span>{map.name}</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
