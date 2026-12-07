import { getAgentImage } from '../../content/agentImages'
import type { MetaTrend } from '../../types/meta'
import type { Role } from '../../types/valorant'

type AvatarSize = 'xs' | 'sm' | 'md'

type AgentAvatarProps = {
  name: string
  role: Role
  size?: AvatarSize
}

export function AgentAvatar({ name, role, size = 'sm' }: AgentAvatarProps) {
  const image = getAgentImage(name)

  return (
    <span
      className={`meta-avatar meta-avatar--${size}`}
      data-role={role}
      title={name}
    >
      {image ? (
        <img src={image} alt="" loading="lazy" />
      ) : (
        <span className="meta-avatar__fallback" aria-hidden="true">
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  )
}

export function RoleTag({ role }: { role: Role }) {
  return (
    <span className="meta-roletag" data-role={role}>
      {role}
    </span>
  )
}

const TREND_META: Record<MetaTrend, { glyph: string; label: string }> = {
  up: { glyph: '▲', label: 'Tendencia al alza' },
  down: { glyph: '▼', label: 'Tendencia a la baja' },
  flat: { glyph: '—', label: 'Tendencia estable' },
}

export function Trend({ trend }: { trend: MetaTrend }) {
  const meta = TREND_META[trend]
  return (
    <span className="meta-trend" data-trend={trend}>
      <span aria-hidden="true">{meta.glyph}</span>
      <span className="visually-hidden">{meta.label}</span>
    </span>
  )
}
