import { Fragment } from 'react'
import type { PatchNote, Synergy, TierId, TierList } from '../../types/meta'
import { AgentAvatar, RoleTag } from './MetaAtoms'

type Props = {
  tierLists: TierList[]
  synergies: Synergy[]
  patchNotes: PatchNote[]
  recommended: TierId | null
  onSelectTier: (id: TierId) => void
}

export default function TacticalInsights({
  tierLists,
  synergies,
  patchNotes,
  recommended,
  onSelectTier,
}: Props) {
  return (
    <section
      className="metasec"
      id="meta-insights"
      aria-labelledby="meta-insights-title"
    >
      <div className="metasec__head" data-reveal>
        <div className="metasec__heading">
          <span className="metasec__index">SEC. 03</span>
          <h2 className="metasec__title" id="meta-insights-title">
            Insights tácticos
          </h2>
        </div>
        <p className="metasec__lede">
          La letra pequeña del parche: qué cambia según el contexto, qué dúos
          sostienen las ejecuciones y qué conviene vigilar.
        </p>
        <span className="metasec__count">3 lecturas</span>
      </div>

      <div className="insights">
        <article className="insight insight--tiers" data-reveal>
          <header className="insight__head">
            <span className="insight__index">4.1</span>
            <div>
              <h3 className="insight__title">Tier list por contexto</h3>
              <p className="insight__caption">
                Elige una lectura para marcarla en el pulso de agentes.
              </p>
            </div>
          </header>

          <div className="tiers">
            {tierLists.map((list) => {
              const active = recommended === list.id
              return (
                <div
                  className={active ? 'tier is-recommended' : 'tier'}
                  key={list.id}
                >
                  <button
                    type="button"
                    className="tier__tab"
                    aria-pressed={active}
                    onClick={() => onSelectTier(list.id)}
                  >
                    <span className="tier__label">{list.label}</span>
                    {active && <span className="tier__tag">En foco</span>}
                  </button>
                  <p className="tier__caption">{list.caption}</p>
                  <ol className="tier__list">
                    {list.agents.map((agent, index) => (
                      <li
                        className="tier__row"
                        key={agent.name}
                        data-role={agent.role}
                      >
                        <span className="tier__rank">{index + 1}</span>
                        <AgentAvatar
                          name={agent.name}
                          role={agent.role}
                          size="xs"
                        />
                        <span className="tier__name">{agent.name}</span>
                        <RoleTag role={agent.role} />
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })}
          </div>
        </article>

        <article className="insight insight--synergy" data-reveal>
          <header className="insight__head">
            <span className="insight__index">4.2</span>
            <div>
              <h3 className="insight__title">Sinergias y dúos clave</h3>
              <p className="insight__caption">
                Combinaciones que multiplican la utilidad del equipo.
              </p>
            </div>
          </header>

          <div className="synergies">
            {synergies.map((synergy) => (
              <div className="synergy" key={synergy.id}>
                <div className="synergy__agents">
                  {synergy.groups.map((group, index) => (
                    <Fragment key={`${synergy.id}-${group.role}-${index}`}>
                      {index > 0 && (
                        <span className="synergy__plus" aria-hidden="true">
                          +
                        </span>
                      )}
                      <div className="synergy__group" data-role={group.role}>
                        <span className="synergy__role">{group.role}</span>
                        <div className="synergy__avatars">
                          {group.agents.map((agent) => (
                            <AgentAvatar
                              key={agent}
                              name={agent}
                              role={group.role}
                              size="sm"
                            />
                          ))}
                        </div>
                        <span className="synergy__names">
                          {group.agents.join(' / ')}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
                <h4 className="synergy__title">{synergy.title}</h4>
                <p className="synergy__note">{synergy.note}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="insight insight--patch" data-reveal>
          <header className="insight__head">
            <span className="insight__index">4.3</span>
            <div>
              <h3 className="insight__title">Notas del parche 13.11</h3>
              <p className="insight__caption">
                Cuatro puntos para leer la rotación.
              </p>
            </div>
          </header>

          <ol className="patchnotes">
            {patchNotes.map((note, index) => (
              <li className="patchnote" key={note.title}>
                <span className="patchnote__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="patchnote__body">
                  <span className="patchnote__tag">{note.tag}</span>
                  <h4 className="patchnote__title">{note.title}</h4>
                  <p className="patchnote__text">{note.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  )
}
