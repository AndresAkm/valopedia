import { useEffect, useRef, useState } from 'react'
import { agents } from '../content/agents'
import type { Agent, Role } from '../types/valorant'
import AgentCarousel from './AgentCarousel'
import AgentRoster from './AgentRoster'

const filters: Array<Role | 'Todos'> = [
  'Todos',
  'Duelista',
  'Controlador',
  'Iniciador',
  'Centinela',
]

type Props = {
  agentRequest?: { name: string; id: number } | null
}

export default function AgentsSection({ agentRequest }: Props) {
  const [filter, setFilter] = useState<Role | 'Todos'>('Todos')
  const [selected, setSelected] = useState<string | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)
  const visible =
    filter === 'Todos'
      ? agents
      : agents.filter((agent) => agent.role === filter)

  useEffect(() => {
    if (!selected) return
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selected])

  useEffect(() => {
    if (!agentRequest) return
    const agent = agents.find((entry) => entry.name === agentRequest.name)
    if (!agent) return
    setFilter(agent.role)
    setSelected(agent.name)
  }, [agentRequest])

  useEffect(() => {
    if (!agentRequest) return
    if (filter === 'Todos' || selected !== agentRequest.name) return
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [agentRequest, filter, selected])

  function changeFilter(next: Role | 'Todos') {
    setSelected(null)
    setFilter(next)
  }

  function openAgent(agent: Agent) {
    setFilter(agent.role)
    setSelected(agent.name)
  }

  function showAll() {
    setSelected(null)
    setFilter('Todos')
  }

  return (
    <section className="band band--agents" id="agentes">
      <div className="band__head" data-reveal>
        <h2 className="band__title">Agentes</h2>
        <p className="band__lede">
          Explora todo el plantel de un vistazo, o cambia el filtro para
          recorrer un rol agente por agente en un carrusel automático.
        </p>
      </div>

      <div
        className="filters"
        role="group"
        aria-label="Filtrar agentes por rol"
        data-reveal
      >
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => changeFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filter === 'Todos' ? (
        <AgentRoster agents={visible} onSelect={openAgent} />
      ) : (
        <div
          className="agent-detail"
          id="agente-detalle"
          ref={detailRef}
          data-reveal
        >
          <div className="agent-detail__bar">
            <button
              type="button"
              className="agent-detail__back"
              onClick={showAll}
            >
              ‹ Ver todos los agentes
            </button>
            <span className="agent-detail__hint">Rol: {filter}</span>
          </div>
          <AgentCarousel
            key={`${filter}-${selected ?? ''}`}
            agents={visible}
            initialName={selected ?? undefined}
          />
        </div>
      )}
    </section>
  )
}
