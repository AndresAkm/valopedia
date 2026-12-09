import { useState } from 'react'
import { agents } from '../content/agents'
import { maps } from '../content/maps'
import { ranks } from '../content/ranks'
import type { Role } from '../types/valorant'
import { getAgentImage } from '../content/agentImages'
import { getMapImage } from '../content/mapImages'
import { rankIcons, allRanks } from '../content/rankImages'

const roles: Array<{ role: Role; blurb: string; duty: string }> = [
  {
    role: 'Duelista',
    blurb: 'La punta de lanza.',
    duty: 'Entran primero al sitio, buscan la baja y abren espacio para el equipo. Su kit premia la agresividad y la puntería.',
  },
  {
    role: 'Controlador',
    blurb: 'Moldean el campo.',
    duty: 'Cortan líneas de visión con humo y muros, y obligan al rival a jugar donde ellos deciden.',
  },
  {
    role: 'Iniciador',
    blurb: 'Revelan y abren.',
    duty: 'Recogen información y despejan ángulos con destellos y drones para que el equipo entre con ventaja.',
  },
  {
    role: 'Centinela',
    blurb: 'Cierran los flancos.',
    duty: 'Protegen la retaguardia con trampas y vigilancia, y castigan a quien intenta rodear.',
  },
]

const flowSteps = [
  {
    n: '01',
    title: 'Compra',
    text: 'Cada ronda arranca con una fase de compra: invertís créditos en armas y habilidades. Si el equipo ahorra para la siguiente, hace un "eco".',
  },
  {
    n: '02',
    title: 'Ataque o defensa',
    text: 'Un equipo ataca y el otro defiende. El mapa tiene dos o tres sitios, y la información sobre dónde está el rival vale oro.',
  },
  {
    n: '03',
    title: 'La Spike',
    text: 'Los atacantes plantan la Spike y la protegen durante 45 segundos hasta que detona; los defensores intentan desactivarla antes.',
  },
  {
    n: '04',
    title: 'Primero a 13',
    text: 'Gana el equipo que llega a 13 rondas. Con un 12-12 hay prórroga: dos rondas extra para decidir la partida.',
  },
]

const innovations = [
  {
    key: 'Habilidades + puntería',
    text: 'Las habilidades ayudan, pero ninguna sustituye al disparo. Un tiro a la cabeza siempre es definitivo.',
  },
  {
    key: 'Gunplay limpio',
    text: 'Moverse penaliza la precisión: para acertar hay que detenerse y apuntar. Poca vida y un tiempo de muerte bajísimo.',
  },
  {
    key: 'Economía por rondas',
    text: 'Cada ronda comprás armas y habilidades con créditos ganados por rendimiento. Perder también paga: gestionar el dinero es parte de la estrategia.',
  },
  {
    key: 'Gratis y en evolución',
    text: 'Se actualiza por actos y episodios con agentes, mapas y modos nuevos. Solo se paga por cosméticos que no afectan a la partida.',
  },
]

export default function AboutSection() {
  const [activeRole, setActiveRole] = useState<Role>('Duelista')
  const [activeStep, setActiveStep] = useState(0)
  const [activeRank, setActiveRank] = useState(ranks[0].name)

  const active = roles.find((role) => role.role === activeRole) ?? roles[0]
  const roleAgents = agents
    .filter((agent) => agent.role === activeRole)
    .slice(0, 3)
  const rank = ranks.find((entry) => entry.name === activeRank) ?? ranks[0]

  return (
    <section className="band band--about" id="que-es">
      <div className="band__head" data-reveal>
        <h2 className="band__title">¿Qué es Valorant?</h2>
        <p className="band__lede">
          Un shooter táctico 5v5 por equipos de Riot Games. Dos escuadras, una
          bomba y el primer equipo que llegue a 13 rondas.
        </p>
      </div>

      <div className="about__intro" data-reveal>
        <div className="about__lead">
          <p>
            VALORANT es un <strong>shooter táctico por equipos</strong>: dos
            escuadras de cinco jugadores se enfrentan ronda tras ronda con un
            único objetivo entre las dos. Un equipo ataca para plantar la Spike,
            una bomba de radianita; el otro defiende e intenta desactivarla.
          </p>
          <p>
            No se trata solo de apuntar. Cada agente aporta habilidades únicas y
            cada ronda se decide con información, economía y reflejos. Es
            rápido, cerebral y no perdona un solo error.
          </p>
        </div>

        <dl className="about__facts">
          <div>
            <dt>5v5</dt>
            <dd>equipos por partida</dd>
          </div>
          <div>
            <dt>13</dt>
            <dd>rondas para ganar</dd>
          </div>
          <div>
            <dt>{agents.length}</dt>
            <dd>agentes para elegir</dd>
          </div>
          <div>
            <dt>Gratis</dt>
            <dd>para todo el mundo</dd>
          </div>
        </dl>
      </div>

      <div className="about__why" data-reveal>
        <h3 className="about__h">Qué lo hace distinto</h3>
        <ul className="about__why-grid">
          {innovations.map((item) => (
            <li key={item.key}>
              <span className="about__why-key">{item.key}</span>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="roles" data-role={activeRole} data-reveal>
        <h3 className="about__h">Los cuatro roles</h3>
        <p className="about__sub">
          Cada agente pertenece a un rol que define su trabajo dentro del
          equipo.
        </p>
        <div
          className="roles__tabs"
          role="tablist"
          aria-label="Roles de agente"
        >
          {roles.map((role) => (
            <button
              key={role.role}
              type="button"
              role="tab"
              aria-selected={activeRole === role.role}
              onClick={() => setActiveRole(role.role)}
            >
              {role.role}
            </button>
          ))}
        </div>
        <div className="roles__panel">
          <div className="roles__info">
            <strong className="roles__blurb">{active.blurb}</strong>
            <p className="roles__duty">{active.duty}</p>
          </div>
          <div className="roles__agents">
            {roleAgents.map((agent) => {
              const image = getAgentImage(agent.name)
              return (
                <figure className="roles__agent" key={agent.name}>
                  {image ? (
                    <img
                      src={image}
                      alt={`Retrato de ${agent.name}`}
                      loading="lazy"
                    />
                  ) : (
                    <span className="roles__agent-fallback">{agent.name}</span>
                  )}
                  <figcaption>{agent.name}</figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </div>

      <div className="flow" data-reveal>
        <h3 className="about__h">Cómo se gana una partida</h3>
        <ol className="flow__list">
          {flowSteps.map((step, index) => (
            <li
              key={step.n}
              className={activeStep === index ? 'is-active' : ''}
            >
              <button
                type="button"
                aria-pressed={activeStep === index}
                onClick={() => setActiveStep(index)}
              >
                <span className="flow__n" aria-hidden="true">
                  {step.n}
                </span>
                <span className="flow__title">{step.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="flow__detail">{flowSteps[activeStep].text}</p>
      </div>

      <div className="elo" data-reveal>
        <h3 className="about__h">El sistema clasificatorio</h3>
        <div className="elo__grid">
          <figure className="elo__fig">
            <img
              src={allRanks}
              alt="Escalera completa de rangos de VALORANT, de Hierro a Radiante"
              loading="lazy"
            />
          </figure>
          <div className="elo__body">
            <p className="elo__copy">
              El competitivo usa puntos de clasificación (RR). Jugás cinco
              partidas de colocación, recibís un rango y cada victoria te da RR
              mientras cada derrota te lo quita. Al ascender de nivel volvés a
              empezar en 0 RR, y cada nuevo acto reajusta tu posición.
            </p>
            <div className="elo__ladder" role="tablist" aria-label="Rangos">
              {ranks.map((entry) => (
                <button
                  key={entry.name}
                  type="button"
                  role="tab"
                  aria-selected={activeRank === entry.name}
                  onClick={() => setActiveRank(entry.name)}
                >
                  <img src={rankIcons[entry.name]} alt="" />
                  <span>{entry.name}</span>
                </button>
              ))}
            </div>
            <div className="elo__detail">
              <img src={rankIcons[rank.name]} alt="" aria-hidden="true" />
              <div className="elo__detail-main">
                <strong>{rank.name}</strong>
                <p>{rank.note}</p>
                <span className="elo__sub">
                  {rank.subtiers}{' '}
                  {rank.subtiers === 1 ? 'división' : 'divisiones'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="maps-teaser" data-reveal>
        <h3 className="about__h">Cada mapa, una lógica distinta</h3>
        <p className="about__sub">
          Dos o tres sitios, pasillos y mecánicas propias. Elegí bien tu agente
          según el escenario.
        </p>
        <div className="maps-teaser__grid">
          {maps.slice(0, 6).map((map) => {
            const image = getMapImage(map.name)
            return (
              <a className="maps-teaser__card" href="#mapas" key={map.name}>
                {image && (
                  <img
                    src={image}
                    alt={`${map.name}, ${map.location}`}
                    loading="lazy"
                  />
                )}
                <span className="maps-teaser__meta">
                  <span className="maps-teaser__name">{map.name}</span>
                  <span className="maps-teaser__loc">{map.location}</span>
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
