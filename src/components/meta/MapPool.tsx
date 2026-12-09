import { useState } from 'react'
import { getMapImage } from '../../content/mapImages'
import type { MapMeta, SideBias } from '../../types/meta'
import { AgentAvatar } from './MetaAtoms'

type Props = {
  maps: MapMeta[]
  outOfRotation: string[]
}

const SIDE_LABEL: Record<SideBias, string> = {
  atk: 'ATK',
  def: 'DEF',
  even: 'EQ',
}

export default function MapPool({ maps, outOfRotation }: Props) {
  const [selectedName, setSelectedName] = useState(maps[0]?.name ?? '')
  const selectedIndex = Math.max(
    0,
    maps.findIndex((map) => map.name === selectedName),
  )
  const selected = maps[selectedIndex]
  const selectedImage = selected ? getMapImage(selected.name) : undefined

  return (
    <section
      className="metasec"
      id="meta-mapas"
      aria-labelledby="meta-mapas-title"
    >
      <div className="metasec__head" data-reveal>
        <div className="metasec__heading">
          <span className="metasec__index">SEC. 01</span>
          <h2 className="metasec__title" id="meta-mapas-title">
            Map pool activo
          </h2>
        </div>
        <p className="metasec__lede">
          Siete escenarios en rotación competitiva. Elige un mapa para desplegar
          su composición, notas tácticas y tips de ronda.
        </p>
        <span className="metasec__count">
          {String(maps.length).padStart(2, '0')} mapas
        </span>
      </div>

      <div className="mappool" data-reveal>
        <div className="maprail" role="group" aria-label="Seleccionar mapa">
          {maps.map((map, index) => {
            const image = getMapImage(map.name)
            const isActive = map.name === selected?.name

            return (
              <button
                className={
                  isActive ? 'maprail__card is-active' : 'maprail__card'
                }
                key={map.name}
                type="button"
                data-side={map.side}
                aria-pressed={isActive}
                aria-controls="map-detail"
                onClick={() => setSelectedName(map.name)}
              >
                <span className="maprail__media">
                  {image && <img src={image} alt="" loading="lazy" />}
                  <span className="maprail__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </span>

                <span className="maprail__meta">
                  <span className="maprail__name">{map.name}</span>
                  <span className="maprail__side">{SIDE_LABEL[map.side]}</span>
                </span>
              </button>
            )
          })}
        </div>

        {selected && (
          <article
            className="mapdetail"
            id="map-detail"
            key={selected.name}
            aria-label={`Detalle de ${selected.name}`}
          >
            <div className="mapdetail__head">
              <div className="mapdetail__media">
                {selectedImage && (
                  <img
                    src={selectedImage}
                    alt={`Vista de ${selected.name}`}
                    loading="lazy"
                  />
                )}
                <span className="mapdetail__index" aria-hidden="true">
                  {String(selectedIndex + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="mapdetail__intro">
                <div className="mapdetail__titleRow">
                  <h3 className="mapdetail__name">{selected.name}</h3>
                  <span className="mapdetail__side" data-side={selected.side}>
                    {SIDE_LABEL[selected.side]}
                  </span>
                </div>

                <p className="mapdetail__focus">{selected.focus}</p>

                <div className="sidetrend" data-side={selected.side}>
                  <span className="sidetrend__pill">
                    {SIDE_LABEL[selected.side]}
                  </span>
                  <span className="sidetrend__note">{selected.sideNote}</span>
                  <span className="sidetrend__track" aria-hidden="true">
                    <span className="sidetrend__marker" />
                  </span>
                </div>

                <span className="mapdetail__dominant">
                  Rol clave · {selected.dominantRole}
                </span>
              </div>
            </div>

            <div className="mapdetail__body">
              <section
                className="mapdetail__block mapdetail__block--comp"
                aria-labelledby="map-comp-title"
              >
                <h4 id="map-comp-title">Composición</h4>
                <ul className="mapcomp">
                  {selected.comp.map((slot, slotIndex) => (
                    <li
                      className="mapcomp__slot"
                      key={`${slot.role}-${slotIndex}`}
                      data-role={slot.role}
                      title={`${slot.role}: ${slot.agents.join(' / ')}`}
                    >
                      <span className="mapcomp__role">{slot.role}</span>
                      <span className="mapcomp__avatars">
                        {slot.agents.map((agent) => (
                          <AgentAvatar
                            key={agent}
                            name={agent}
                            role={slot.role}
                            size="sm"
                          />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section
                className="mapdetail__block"
                aria-labelledby="map-notes-title"
              >
                <h4 id="map-notes-title">Notas tácticas</h4>
                <ul className="mapdetail__list">
                  {selected.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </section>

              <section
                className="mapdetail__block"
                aria-labelledby="map-tips-title"
              >
                <h4 id="map-tips-title">Tips de ronda</h4>
                <ul className="mapdetail__list mapdetail__list--tips">
                  {selected.roundTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </section>
            </div>
          </article>
        )}

        <details className="mapout">
          <summary>
            Mapas fuera de rotación <span>({outOfRotation.length})</span>
          </summary>
          <ul>
            {outOfRotation.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
