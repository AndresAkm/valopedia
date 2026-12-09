import { useState } from 'react'
import { weapons } from '../content/weapons'
import type { WeaponStats } from '../types/valorant'

type StatKey = keyof WeaponStats
type BodyPart = 'head' | 'body' | 'legs'

const PEN_LABELS = ['Baja', 'Media', 'Alta']

const STATS: Array<{ key: StatKey; label: string; max: number }> = [
  { key: 'fireRate', label: 'Cadencia', max: 16 },
  { key: 'penetration', label: 'Penetración', max: 3 },
  { key: 'magazine', label: 'Cargador', max: 100 },
]

const BODY_PARTS: Array<{ key: BodyPart; label: string }> = [
  { key: 'head', label: 'Cabeza' },
  { key: 'body', label: 'Cuerpo' },
  { key: 'legs', label: 'Pies' },
]

function formatStat(key: StatKey, value: number) {
  if (key === 'penetration') return PEN_LABELS[value - 1] ?? 'Media'
  if (key === 'fireRate')
    return `${Number.isInteger(value) ? value : value.toFixed(1)}/s`
  return String(value)
}

export default function ArsenalSection() {
  const [selectedId, setSelectedId] = useState(weapons[0].id)
  const [part, setPart] = useState<BodyPart | null>(null)
  const selected =
    weapons.find((weapon) => weapon.id === selectedId) ?? weapons[0]
  const damage = selected.damage

  return (
    <section className="band band--arsenal" id="arsenal">
      <div className="band__head" data-reveal>
        <h2 className="band__title">Arsenal</h2>
        <p className="band__lede">
          Elige un arma para ver su ficha: daño por zona, cadencia, penetración
          y cargador, según presupuesto y distancia.
        </p>
      </div>

      <div className="arsenal" data-reveal>
        <div className="arsenal__detail" key={selected.id}>
          <div className="arsenal__info">
            <span className="arsenal__category">{selected.category}</span>
            <h3 className="arsenal__name">{selected.name}</h3>
            <span className="arsenal__price">
              {selected.price === 0 ? 'Gratis' : `${selected.price} cr.`}
            </span>
            <p className="arsenal__desc">{selected.description}</p>

            <div className="arsenal__dmg">
              <span className="arsenal__dmg-title">Daño por zona</span>
              <div className="arsenal__dmg-wrap">
                <svg
                  className="arsenal__mannequin"
                  viewBox="0 0 120 200"
                  role="img"
                  aria-label={`Daño por zona: cabeza ${damage.head}, cuerpo ${damage.body}, pies ${damage.legs}`}
                >
                  <g
                    className={`man-zone ${part === 'head' ? 'is-active' : ''}`}
                    onMouseEnter={() => setPart('head')}
                    onMouseLeave={() => setPart(null)}
                  >
                    <title>Cabeza: {damage.head}</title>
                    <circle className="man-shape" cx="60" cy="24" r="16" />
                  </g>
                  <g
                    className={`man-zone ${part === 'body' ? 'is-active' : ''}`}
                    onMouseEnter={() => setPart('body')}
                    onMouseLeave={() => setPart(null)}
                  >
                    <title>Cuerpo: {damage.body}</title>
                    <path
                      className="man-shape"
                      d="M42 58 L78 58 L84 112 L36 112 Z"
                    />
                  </g>
                  <g
                    className={`man-zone ${part === 'legs' ? 'is-active' : ''}`}
                    onMouseEnter={() => setPart('legs')}
                    onMouseLeave={() => setPart(null)}
                  >
                    <title>Pies: {damage.legs}</title>
                    <rect
                      className="man-shape"
                      x="40"
                      y="118"
                      width="15"
                      height="62"
                      rx="4"
                    />
                    <rect
                      className="man-shape"
                      x="65"
                      y="118"
                      width="15"
                      height="62"
                      rx="4"
                    />
                  </g>
                  <text
                    className="man-num man-num--head"
                    x="60"
                    y="29"
                    textAnchor="middle"
                  >
                    {damage.head}
                  </text>
                  <text
                    className="man-num man-num--body"
                    x="60"
                    y="92"
                    textAnchor="middle"
                  >
                    {damage.body}
                  </text>
                  <text
                    className="man-num man-num--legs"
                    x="60"
                    y="155"
                    textAnchor="middle"
                  >
                    {damage.legs}
                  </text>
                </svg>

                <ul className="arsenal__dmg-list">
                  {BODY_PARTS.map((item) => (
                    <li
                      key={item.key}
                      className={part === item.key ? 'is-active' : ''}
                      onMouseEnter={() => setPart(item.key)}
                      onMouseLeave={() => setPart(null)}
                    >
                      <span>{item.label}</span>
                      <b>{damage[item.key]}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ul className="arsenal__stats">
              {STATS.map((stat) => {
                const value = selected.stats[stat.key]
                const width = Math.min((value / stat.max) * 100, 100)
                return (
                  <li className="arsenal__stat" key={stat.key}>
                    <span className="arsenal__stat-label">{stat.label}</span>
                    <span className="arsenal__stat-bar">
                      <span
                        className="arsenal__stat-fill"
                        style={{ width: `${width}%` }}
                      />
                    </span>
                    <span className="arsenal__stat-value">
                      {formatStat(stat.key, value)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="arsenal__figure">
            <img
              className="arsenal__shadow"
              src={selected.image}
              alt=""
              aria-hidden="true"
            />
            <img
              className="arsenal__img"
              src={selected.image}
              alt={selected.name}
            />
          </div>
        </div>

        <div className="arsenal__grid">
          {weapons.map((weapon) => (
            <button
              key={weapon.id}
              type="button"
              className="arsenal__card"
              aria-pressed={selectedId === weapon.id}
              onClick={() => setSelectedId(weapon.id)}
            >
              <img src={weapon.image} alt={weapon.name} loading="lazy" />
              <span className="arsenal__card-name">{weapon.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
