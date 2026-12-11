import type { BoardContent, BoardSide, BoardToken } from '../types/board'

export function defaultAgentSide(rotated: boolean): BoardSide {
  return rotated ? 'defensa' : 'ataque'
}

export function preferredAgentSide(
  tokens: BoardToken[],
  agentName: string,
  rotated: boolean,
): BoardSide {
  const existing = tokens.find(
    (token) => token.kind === 'agent' && token.label === agentName,
  )
  if (!existing) return defaultAgentSide(rotated)
  return (existing.side ?? 'ataque') === 'ataque' ? 'defensa' : 'ataque'
}

export function resolvePlacedAgentSide(
  tokens: BoardToken[],
  agentName: string,
  rotated: boolean,
): BoardSide {
  return preferredAgentSide(tokens, agentName, rotated)
}

export function resolveStrictAgentSide(
  tokens: BoardToken[],
  agentName: string,
  rotated: boolean,
  attackers: number,
  defenders: number,
  maxPerSide: number,
): BoardSide | null {
  const preferred = preferredAgentSide(tokens, agentName, rotated)
  const other: BoardSide = preferred === 'ataque' ? 'defensa' : 'ataque'
  const sameNameSides = tokens
    .filter((token) => token.kind === 'agent' && token.label === agentName)
    .map((token) => token.side ?? 'ataque')

  const canUse = (side: BoardSide) => {
    const count = side === 'ataque' ? attackers : defenders
    if (count >= maxPerSide) return false
    if (sameNameSides.includes(side)) return false
    return true
  }

  if (canUse(preferred)) return preferred
  if (canUse(other)) return other
  return null
}

export function hasStrictPlacementViolations(
  tokens: BoardToken[],
  maxPerAgent: number,
  maxPerSide: number,
  maxTotal: number,
  maxSpikes: number,
): boolean {
  let total = 0
  let attackers = 0
  let defenders = 0
  let spikes = 0
  const byName: Record<
    string,
    { total: number; ataque: number; defensa: number }
  > = {}

  for (const token of tokens) {
    if (token.kind === 'agent') {
      total += 1
      const side = (token.side ?? 'ataque') as BoardSide
      if (side === 'defensa') defenders += 1
      else attackers += 1
      const entry = byName[token.label] ?? { total: 0, ataque: 0, defensa: 0 }
      entry.total += 1
      entry[side] += 1
      byName[token.label] = entry
    } else if (token.kind === 'marker' && token.markerType === 'spike') {
      spikes += 1
    }
  }

  if (total > maxTotal) return true
  if (attackers > maxPerSide || defenders > maxPerSide) return true
  if (spikes > maxSpikes) return true
  for (const entry of Object.values(byName)) {
    if (entry.total > maxPerAgent) return true
    if (entry.ataque > 1 || entry.defensa > 1) return true
  }
  return false
}

export function hasStrictContentViolations(
  content: BoardContent,
  maxPerAgent: number,
  maxPerSide: number,
  maxTotal: number,
  maxSpikes: number,
): boolean {
  return content.steps.some((step) =>
    hasStrictPlacementViolations(
      [...step.agents, ...step.abilities, ...step.markers],
      maxPerAgent,
      maxPerSide,
      maxTotal,
      maxSpikes,
    ),
  )
}
