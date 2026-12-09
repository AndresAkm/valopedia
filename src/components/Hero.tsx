import { lazy, Suspense, useMemo, useState } from 'react'
import { agents } from '../content/agents'
import type { Role } from '../types/valorant'
import { valorantLogo } from '../content/images'

const HeroOrbit = lazy(() => import('./HeroOrbit'))

const roles: Role[] = ['Duelista', 'Controlador', 'Iniciador', 'Centinela']

type Props = {
  onOpenAgent: (name: string) => void
}

export default function Hero({ onOpenAgent }: Props) {
  const [role, setRole] = useState<Role>('Duelista')
  const [selected, setSelected] = useState('Jett')

  const roleAgents = useMemo(
    () => agents.filter((agent) => agent.role === role),
    [role],
  )
  const featured =
    roleAgents.find((agent) => agent.name === selected) ?? roleAgents[0]
  const featuredIndex = featured
    ? roleAgents.findIndex((agent) => agent.name === featured.name)
    : 0

  function chooseRole(next: Role) {
    setRole(next)
    const first = agents.find((agent) => agent.role === next)
    if (first) setSelected(first.name)
  }

  function cycle(direction: 1 | -1) {
    if (roleAgents.length === 0) return
    const next =
      (featuredIndex + direction + roleAgents.length) % roleAgents.length
    setSelected(roleAgents[next].name)
  }

  return (
    <section className="hero" id="top" data-role={featured?.role}>
      <div className="hero__copy">
        <img className="hero__logo" src={valorantLogo} alt="Valorant" />
        <p className="hero__status">
          <span className="hero__status-dot" aria-hidden="true" />
          Temporada 25 · Archivo de campo no oficial
        </p>
        <h1 className="hero__wordmark">Valopedia</h1>
        <p className="hero__lede">
          Agentes, mapas y arsenal de VALORANT, reunidos como un expediente de
          campo. Consulta roles, habilidades y economía antes de la próxima
          partida.
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#/tablero">
            Crear estrategia
          </a>
          <a className="btn btn--ghost" href="#agentes">
            Explorar agentes
          </a>
          <a className="btn btn--ghost" href="#mapas">
            Ver mapas
          </a>
        </div>
        <ul className="hero__stats" aria-label="Datos rápidos">
          <li>
            <span>5v5</span>
            <small>equipos</small>
          </li>
          <li>
            <span>13</span>
            <small>rondas</small>
          </li>
          <li>
            <span>{agents.length}</span>
            <small>agentes</small>
          </li>
        </ul>
      </div>

      <aside className="orbit" aria-label="Agentes destacados en 3D">
        <div
          className="orbit__tabs"
          role="tablist"
          aria-label="Filtrar por rol"
        >
          {roles.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={role === item}
              onClick={() => chooseRole(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="orbit__stage">
          <Suspense
            fallback={<div className="orbit__canvas" aria-hidden="true" />}
          >
            <HeroOrbit
              agents={roleAgents}
              selectedName={featured?.name ?? ''}
              onSelect={setSelected}
              onActivate={onOpenAgent}
            />
          </Suspense>
          <span className="orbit__hint">
            Arrastra para girar · clic para abrir
          </span>
        </div>

        {featured && (
          <div className="orbit__caption">
            <div className="orbit__meta">
              <span className="orbit__role">{featured.role}</span>
              <div className="orbit__nameRow">
                <button
                  type="button"
                  className="orbit__nav"
                  onClick={() => cycle(-1)}
                  aria-label="Agente anterior"
                >
                  ‹
                </button>
                <h2 className="orbit__name">{featured.name}</h2>
                <button
                  type="button"
                  className="orbit__nav"
                  onClick={() => cycle(1)}
                  aria-label="Agente siguiente"
                >
                  ›
                </button>
              </div>
              <span className="orbit__origin">{featured.origin}</span>
            </div>
            <a
              className="orbit__link"
              href="#agentes"
              onClick={(event) => {
                event.preventDefault()
                onOpenAgent(featured.name)
              }}
            >
              Ver ficha completa <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </aside>
    </section>
  )
}
