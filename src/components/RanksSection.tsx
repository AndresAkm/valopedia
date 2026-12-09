import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ranks } from '../content/ranks'
import { rankIcons } from '../content/rankImages'
import { rankOrder, rankRegions } from '../content/rankStats'

function fmt(pct: number) {
  return pct >= 1 ? pct.toFixed(1) : pct.toFixed(2)
}

export default function RanksSection() {
  const [region, setRegion] = useState('global')
  const lower = ranks.filter((rank) => rank.name !== 'Radiante')
  const summit = ranks.find((rank) => rank.name === 'Radiante')

  const active =
    rankRegions.find((entry) => entry.id === region) ?? rankRegions[0]
  const maxPct = Math.max(...rankOrder.map((name) => active.values[name] ?? 0))
  const mostCommon = rankOrder.reduce(
    (best, name) =>
      (active.values[name] ?? 0) > (active.values[best] ?? 0) ? name : best,
    rankOrder[0],
  )
  const immortalOrAbove =
    (active.values['Inmortal'] ?? 0) + (active.values['Radiante'] ?? 0)

  return (
    <section className="band" id="rangos">
      <div className="band__head" data-reveal>
        <h2 className="band__title">Rangos</h2>
        <p className="band__lede">
          Nueve divisiones, de Hierro a Radiante. Cada una se divide en tres
          subniveles, salvo Radiante, que es un único grupo en la cima.
        </p>
      </div>

      <div className="ranks__ladder">
        {lower.map((rank, index) => (
          <article
            className="rank"
            key={rank.name}
            data-reveal
            style={
              {
                '--reveal-delay': `${Math.min(index, 8) * 30}ms`,
              } as CSSProperties
            }
          >
            <img
              className="rank__emblem"
              src={rankIcons[rank.name]}
              alt=""
              loading="lazy"
            />
            <div className="rank__main">
              <h3>{rank.name}</h3>
              <p>{rank.note}</p>
            </div>
            <span
              className="rank__pips"
              aria-label={`${rank.subtiers} divisiones`}
            >
              {Array.from({ length: rank.subtiers }).map((_, pip) => (
                <span className="rank__pip" key={pip} />
              ))}
            </span>
          </article>
        ))}
      </div>

      {summit && (
        <div className="rank-summit" data-reveal>
          <img
            className="rank-summit__emblem"
            src={rankIcons[summit.name]}
            alt=""
          />
          <div className="rank-summit__main">
            <span className="rank-summit__tag">La cima</span>
            <h3>{summit.name}</h3>
            <p>{summit.note}</p>
          </div>
          <span className="rank-summit__pip" aria-hidden="true" />
        </div>
      )}

      <div className="rank-stats" data-reveal>
        <div className="rank-stats__head">
          <h3 className="rank-stats__title">Distribución de jugadores</h3>
          <p className="rank-stats__note">
            Porcentaje de la población clasificatoria (V26 · Acto 6, datos no
            oficiales).
          </p>
        </div>

        <div className="rank-stats__summary">
          <span>
            Rank más común{' '}
            <strong>
              {mostCommon} · {fmt(active.values[mostCommon])}%
            </strong>
          </span>
          <span>
            Inmortal o superior <strong>{fmt(immortalOrAbove)}%</strong>
          </span>
        </div>

        <div className="rank-stats__regions" role="tablist" aria-label="Región">
          {rankRegions.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={region === entry.id}
              onClick={() => setRegion(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>

        <ul className="rank-stats__bars">
          {rankOrder.map((name) => {
            const pct = active.values[name] ?? 0
            const width = Math.max((pct / maxPct) * 100, 0.7)
            return (
              <li className="rank-stats__row" key={name}>
                <img
                  className="rank-stats__emblem"
                  src={rankIcons[name]}
                  alt=""
                  loading="lazy"
                />
                <span className="rank-stats__name">{name}</span>
                <span className="rank-stats__bar">
                  <span
                    className="rank-stats__fill"
                    style={{ width: `${width}%` }}
                  />
                </span>
                <span className="rank-stats__value">{fmt(pct)}%</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
