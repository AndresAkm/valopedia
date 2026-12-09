import { useState } from 'react'
import type { CSSProperties } from 'react'
import { getAgentImage } from '../content/agentImages'
import { valorantLogo } from '../content/images'
import { getWeaponImage } from '../content/weapons'
import {
  agentStats,
  focusFilters,
  focusRead,
  mapPool,
  mapsOutOfRotation,
  patchNotes,
  rankFilters,
  rankRead,
  seasonHighlights,
  seasonMeta,
  synergies,
  tierLists,
} from '../content/meta'
import type { FocusFilter, RankFilter, TierId } from '../types/meta'
import MapPool from './meta/MapPool'
import SkipLink from './SkipLink'
import MetaStrategyPromo from './meta/MetaStrategyPromo'
import AgentPulse from './meta/AgentPulse'
import TacticalInsights from './meta/TacticalInsights'

export default function MetaPage() {
  const [rank, setRank] = useState<RankFilter>('todos')
  const [focus, setFocus] = useState<FocusFilter>('resumen')

  const rankLabel =
    rankFilters.find((item) => item.id === rank)?.label ?? 'Todos'
  const focusLabel =
    focusFilters.find((item) => item.id === focus)?.label ?? 'Resumen'

  const focusTier: TierId | null =
    focus === 'soloq' ? 'soloq' : focus === 'coordinado' ? 'coordinated' : null

  const recommended: TierId | null =
    focus === 'soloq'
      ? 'soloq'
      : focus === 'coordinado'
        ? 'coordinated'
        : rank === 'alto'
          ? 'coordinated'
          : rank === 'medios'
            ? 'soloq'
            : null

  const pulseFocus = focusTier ?? recommended

  function selectTier(id: TierId) {
    setFocus(id === 'soloq' ? 'soloq' : 'coordinado')
  }

  return (
    <div className="metapage" data-focus={focus} data-rank={rank}>
      <SkipLink targetId="main">Saltar al contenido</SkipLink>
      <header className="metabar">
        <a className="metabar__brand" href="#top">
          <img src={valorantLogo} alt="Valorant" />
          <span>Valopedia</span>
        </a>
        <span className="metabar__section">
          Meta <b>{seasonMeta.version}</b>
        </span>
        <nav className="metabar__nav" aria-label="Navegación de Meta">
          <a href="#top">Inicio</a>
          <a className="metabar__board" href="#/tablero">
            Tablero táctico
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main className="meta" id="main" data-route-focus tabIndex={-1}>
        <section className="metahero" aria-labelledby="meta-title">
          <div className="metahero__top">
            <p className="metahero__eyebrow">
              <span className="metahero__pulse" aria-hidden="true" />
              Pulso competitivo · snapshot no oficial
            </p>
            <h1 className="metahero__title" id="meta-title">
              Meta
            </h1>
            <p className="metahero__season">
              {seasonMeta.season} <b>{seasonMeta.version}</b>
              <span aria-hidden="true">·</span>
              {seasonMeta.act}
            </p>
            <p className="metahero__lede">
              El estado del juego en un solo expediente: map pool, agentes que
              mueven la aguja y lecturas tácticas para la Season 2026.
            </p>
          </div>

          <div className="metahero__lower">
            <ul className="metahero__badges">
              <li>
                <span>Temporada</span>
                <b>
                  {seasonMeta.season} · {seasonMeta.version}
                </b>
              </li>
              <li>
                <span>Acto</span>
                <b>{seasonMeta.act}</b>
              </li>
              <li>
                <span>Parche vigente</span>
                <b>{seasonMeta.patch}</b>
                <small>{seasonMeta.patchDate}</small>
              </li>
              <li>
                <span>Cierre del acto</span>
                <b>{seasonMeta.reset}</b>
                <small>Inicio de {seasonMeta.next}</small>
              </li>
            </ul>

            <p className="metahero__timeline">
              Inicio del acto: <b>{seasonMeta.actStart}</b>
              <span aria-hidden="true">·</span>
              Reset: <b>{seasonMeta.reset}</b>
              <span aria-hidden="true">·</span>
              Próxima temporada: <b>{seasonMeta.next}</b>
            </p>

            <div className="metahero__highlights">
              {seasonHighlights.map((item, index) => {
                const image =
                  item.id === 'agent'
                    ? getAgentImage(item.value)
                    : item.id === 'weapon'
                      ? getWeaponImage(item.value)
                      : undefined

                return (
                  <article
                    className={`metahl metahl--${item.id}`}
                    key={item.id}
                    data-reveal
                    style={
                      { '--reveal-delay': `${index * 60}ms` } as CSSProperties
                    }
                  >
                    {image && (
                      <div className="metahl__media" aria-hidden="true">
                        <img
                          src={image}
                          alt=""
                          loading={item.id === 'agent' ? 'eager' : 'lazy'}
                        />
                      </div>
                    )}
                    <span className="metahl__index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="metahl__content">
                      <span className="metahl__label">{item.label}</span>
                      <strong className="metahl__value">{item.value}</strong>
                      <span className="metahl__detail">{item.detail}</span>
                      <span className="metahl__meta">{item.meta}</span>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          <aside
            className="metalens"
            data-reveal
            aria-label="Filtros y contexto"
          >
            <div className="metalens__head">
              <span className="metalens__eyebrow">Lente de análisis</span>
              <h2 className="metalens__title">Ajusta la lectura</h2>
            </div>

            <div className="metalens__group">
              <span className="metalens__label">Rango</span>
              <div
                className="metalens__seg"
                role="group"
                aria-label="Filtrar por rango"
              >
                {rankFilters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={rank === item.id}
                    onClick={() => setRank(item.id)}
                  >
                    <span>{item.label}</span>
                    {item.hint && <small>{item.hint}</small>}
                  </button>
                ))}
              </div>
            </div>

            <div className="metalens__group">
              <span className="metalens__label">Enfoque</span>
              <div
                className="metalens__seg"
                role="group"
                aria-label="Filtrar por enfoque"
              >
                {focusFilters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={focus === item.id}
                    onClick={() => setFocus(item.id)}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="metalens__read">
              <span className="metalens__readlabel">Vista actual</span>
              <p className="metalens__readline">
                <b>{rankLabel}</b>
                <span aria-hidden="true">·</span>
                <b>{focusLabel}</b>
              </p>
              <p className="metalens__readtext">{rankRead[rank]}</p>
              <p className="metalens__readtext">{focusRead[focus]}</p>
            </div>

            <a className="metalens__board" href="#/tablero">
              <span className="metalens__boardtop">
                <span>Abrir Tablero táctico</span>
                <span className="metalens__arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
              <small>Sección independiente · sin estado compartido</small>
            </a>
          </aside>
        </section>

        <MapPool maps={mapPool} outOfRotation={mapsOutOfRotation} />
        <MetaStrategyPromo />
        <AgentPulse stats={agentStats} focusTier={pulseFocus} />
        <TacticalInsights
          tierLists={tierLists}
          synergies={synergies}
          patchNotes={patchNotes}
          recommended={recommended}
          onSelectTier={selectTier}
        />
      </main>

      <footer className="metafooter">
        <div className="metafooter__inner">
          <p className="metafooter__brand">
            <b>Valopedia · Meta</b>
            <span>Archivo de campo no oficial</span>
          </p>
          <p className="metafooter__note">
            Snapshot del parche {seasonMeta.patch} ({seasonMeta.patchDate}). Los
            porcentajes son datos agregados de referencia y no cifras oficiales
            de Riot Games.
          </p>
          <div className="metafooter__links">
            <a href="#top">Volver arriba</a>
            <a href="#/tablero">Tablero táctico ↗</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
