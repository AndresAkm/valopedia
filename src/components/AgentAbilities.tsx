import type { Agent } from '../types/valorant'
import { useAgentAbilities } from '../hooks/useAgentAbilities'

export default function AgentAbilities({ agent }: { agent: Agent }) {
  const { abilities } = useAgentAbilities(agent.name)
  const metaBySlot = new Map(abilities.map((entry) => [entry.slot, entry]))

  return (
    <ul className="carousel__abilities">
      {agent.abilities.map((ability) => {
        const meta = metaBySlot.get(ability.slot)
        const icon = meta?.icon
        const slot = meta?.slot ?? ability.slot
        return (
          <li key={ability.slot} className="ability" tabIndex={0}>
            <span className="ability__icon">
              {icon ? (
                <img src={icon} alt="" loading="lazy" />
              ) : (
                <span className="ability__key" aria-hidden="true">
                  {slot ?? '•'}
                </span>
              )}
              {slot && <span className="ability__slot">{slot}</span>}
            </span>
            <span className="ability__name">{ability.name}</span>
            <span className="ability__desc" role="tooltip">
              {ability.description}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
