import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { TransitionEvent } from 'react'
import type { Agent } from '../types/valorant'
import { getAgentImage } from '../content/agentImages'
import AgentAbilities from './AgentAbilities'

type Props = {
  agents: Agent[]
  initialName?: string
}

const AUTOPLAY_MS = 4000

function initials(name: string) {
  return name
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 2)
    .toUpperCase()
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

export default function AgentCarousel({ agents, initialName }: Props) {
  const count = agents.length
  const reduced = useReducedMotion()
  const initialIndex = initialName
    ? agents.findIndex((agent) => agent.name === initialName)
    : -1
  const [position, setPosition] = useState(() =>
    count > 1 ? (initialIndex >= 0 ? initialIndex + 1 : 1) : 0,
  )
  const [instant, setInstant] = useState(false)
  const [paused, setPaused] = useState(false)
  const positionRef = useRef(position)

  useEffect(() => {
    positionRef.current = position
  }, [position])

  const slides = useMemo(() => {
    if (count <= 1) return agents
    return [agents[count - 1], ...agents, agents[0]]
  }, [agents, count])

  const go = useCallback(
    (direction: 1 | -1) => {
      setInstant(false)
      setPosition((current) => {
        const next = current + direction
        return Math.min(Math.max(next, 0), count + 1)
      })
    },
    [count],
  )

  useEffect(() => {
    if (reduced || count <= 1 || paused) return
    const id = window.setInterval(() => go(1), AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [reduced, count, go, position, paused])

  useEffect(() => {
    if (!instant) return
    const id = requestAnimationFrame(() => setInstant(false))
    return () => cancelAnimationFrame(id)
  }, [instant])

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== 'transform'
    )
      return
    const current = positionRef.current
    if (current === 0) {
      setInstant(true)
      setPosition(count)
    } else if (current === count + 1) {
      setInstant(true)
      setPosition(1)
    }
  }

  const realIndex = count > 0 ? (((position - 1) % count) + count) % count : 0

  if (count === 0) return null

  return (
    <div
      className="agents-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="carousel__viewport">
        <div
          className="carousel__track"
          style={{
            transform: `translateX(-${position * 100}%)`,
            transition: instant
              ? 'none'
              : 'transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {slides.map((agent, index) => {
            const image = getAgentImage(agent.name)
            return (
              <article
                className="carousel__slide"
                key={`${agent.name}-${index}`}
                data-role={agent.role}
              >
                <div className="agent-portrait">
                  {image ? (
                    <img
                      src={image}
                      alt={`Retrato de ${agent.name}`}
                      loading="lazy"
                    />
                  ) : (
                    <span
                      className="agent-portrait__fallback"
                      aria-hidden="true"
                    >
                      {initials(agent.name)}
                    </span>
                  )}
                </div>
                <div className="carousel__info">
                  <p className="carousel__role">{agent.role}</p>
                  <h3 className="carousel__name">{agent.name}</h3>
                  <p className="carousel__origin">{agent.origin}</p>
                  <blockquote className="carousel__quote">
                    “{agent.quote}”
                  </blockquote>
                  <p className="carousel__sig">{agent.signature}</p>
                  <p className="carousel__lore">{agent.lore}</p>
                  <AgentAbilities agent={agent} />
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <div className="carousel__meta">
        <span className="carousel__count">
          Agente {realIndex + 1} de {count}
        </span>
        <div className="carousel__controls">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={count <= 1}
            aria-label="Agente anterior"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={count <= 1}
            aria-label="Agente siguiente"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  )
}
