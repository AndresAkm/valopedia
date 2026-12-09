import type { CSSProperties } from 'react'
import type { Agent } from '../types/valorant'
import { getAgentImage } from '../content/agentImages'

type Props = {
  agents: Agent[]
  onSelect: (agent: Agent) => void
}

function initials(name: string) {
  return name
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 2)
    .toUpperCase()
}

export default function AgentRoster({ agents, onSelect }: Props) {
  return (
    <div className="agent-roster">
      {agents.map((agent, index) => {
        const image = getAgentImage(agent.name)
        return (
          <article
            className="agent-tile"
            key={agent.name}
            data-role={agent.role}
            data-reveal
            style={
              {
                '--reveal-delay': `${Math.min(index, 12) * 28}ms`,
              } as CSSProperties
            }
          >
            <div className="agent-tile__portrait">
              {image ? (
                <img
                  src={image}
                  alt={`Retrato de ${agent.name}`}
                  loading="lazy"
                />
              ) : (
                <span className="agent-tile__fallback" aria-hidden="true">
                  {initials(agent.name)}
                </span>
              )}
            </div>
            <div className="agent-tile__info">
              <h3 className="agent-tile__name">{agent.name}</h3>
              <p className="agent-tile__role">{agent.role}</p>
            </div>
            <button
              type="button"
              className="agent-tile__action"
              onClick={() => onSelect(agent)}
            >
              <span className="visually-hidden">Ver ficha de {agent.name}</span>
              <span className="agent-tile__go" aria-hidden="true">
                ↗
              </span>
            </button>
          </article>
        )
      })}
    </div>
  )
}
