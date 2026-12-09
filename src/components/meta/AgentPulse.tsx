import { useMemo, useState } from 'react'
import { tierLists } from '../../content/meta'
import type { AgentStat, TierId } from '../../types/meta'
import { AgentAvatar, RoleTag, Trend } from './MetaAtoms'

type TabId = 'winRate' | 'pickRate' | 'leastPicked'

type Props = {
  stats: Record<TabId, AgentStat[]>
  focusTier: TierId | null
}

const TABS: Array<{ id: TabId; label: string; caption: string }> = [
  {
    id: 'winRate',
    label: 'Mayor win rate',
    caption: 'Los cinco agentes que convierten más rondas en victoria.',
  },
  {
    id: 'pickRate',
    label: 'Más jugados',
    caption: 'El top de presencia en partidas clasificatorias.',
  },
  {
    id: 'leastPicked',
    label: 'Menos jugados',
    caption: 'Los picks con menor presencia del parche.',
  },
]

function fmt(value: number) {
  return value.toFixed(2).replace('.', ',')
}

export default function AgentPulse({ stats, focusTier }: Props) {
  const [tab, setTab] = useState<TabId>('winRate')
  const active = TABS.find((item) => item.id === tab) ?? TABS[0]
  const rows = stats[tab]

  const focusNames = useMemo(() => {
    if (!focusTier) return new Set<string>()
    const list = tierLists.find((tier) => tier.id === focusTier)
    return new Set(list?.agents.map((agent) => agent.name) ?? [])
  }, [focusTier])

  const focusList = tierLists.find((tier) => tier.id === focusTier)
  const focusMatches = rows.filter((row) => focusNames.has(row.name)).length

  return (
    <section
      className="metasec"
      id="meta-agentes"
      aria-labelledby="meta-agentes-title"
    >
      <div className="metasec__head" data-reveal>
        <div className="metasec__heading">
          <span className="metasec__index">SEC. 02</span>
          <h2 className="metasec__title" id="meta-agentes-title">
            Pulso de agentes
          </h2>
        </div>
        <p className="metasec__lede">
          Rankings de win rate, pick rate y ausencias del parche 13.11. Cambia
          de pestaña para leer cada cara del mismo meta.
        </p>
        <span className="metasec__count">Top 05</span>
      </div>

      <div className="pulse" data-reveal>
        <div
          className="pulse__tabs"
          role="tablist"
          aria-label="Ranking de agentes"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`pulse-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls="pulse-panel"
              className={tab === item.id ? 'is-active' : ''}
              onClick={() => setTab(item.id)}
            >
              <span>{item.label}</span>
              <b>{String(stats[item.id].length).padStart(2, '0')}</b>
            </button>
          ))}
        </div>

        <div className="pulse__bar">
          <p>{active.caption}</p>
          <span className="pulse__barright">
            {focusList && (
              <span className="pulse__focusnote">
                {focusMatches > 0
                  ? `${focusList.label} · ${focusMatches} en foco`
                  : `Sin picks de ${focusList.label} aquí`}
              </span>
            )}
            <span className="pulse__hint">WR · PR · K/D</span>
          </span>
        </div>

        <div
          className="pulse__body"
          id="pulse-panel"
          role="tabpanel"
          aria-labelledby={`pulse-tab-${active.id}`}
          key={active.id}
        >
          <div className="pulse__header" aria-hidden="true">
            <span>#</span>
            <span>Agente</span>
            <span className="pulse__metrichead">
              <span>Win rate</span>
              <span>Pick rate</span>
              <span>K/D</span>
              <span>Tend.</span>
            </span>
          </div>

          <ul className="pulse__list">
            {rows.map((row, index) => {
              const isFocus = focusNames.has(row.name)
              return (
                <li
                  className={isFocus ? 'pulse__row is-focus' : 'pulse__row'}
                  key={row.name}
                  data-role={row.role}
                >
                  <span className="pulse__rank">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="pulse__agent">
                    <AgentAvatar name={row.name} role={row.role} size="sm" />
                    <span className="pulse__ident">
                      <span className="pulse__name">{row.name}</span>
                      <span className="pulse__role">
                        <RoleTag role={row.role} />
                      </span>
                    </span>
                    {isFocus && <span className="pulse__focus">En foco</span>}
                  </span>

                  <span className="pulse__metrics">
                    <span className="pulse__metric">
                      <b>{fmt(row.winRate)}%</b>
                      <span className="pulse__meter">
                        <span
                          style={{ width: `${Math.min(row.winRate, 100)}%` }}
                        />
                      </span>
                    </span>
                    <span className="pulse__metric">
                      <b>{fmt(row.pickRate)}%</b>
                      <span className="pulse__meter">
                        <span
                          style={{ width: `${Math.min(row.pickRate, 100)}%` }}
                        />
                      </span>
                    </span>
                    <span className="pulse__metric pulse__metric--kd">
                      <b>{fmt(row.kd)}</b>
                    </span>
                    <Trend trend={row.trend} />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
