import type { BoardToken } from '../../types/board'

export type AnimatedToken = BoardToken & {
  opacity?: number
  scale?: number
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

function shortestDelta(from: number, to: number) {
  let delta = (to - from) % 360
  if (delta > 180) delta -= 360
  if (delta < -180) delta += 360
  return delta
}

export function interpolateTokens(
  from: AnimatedToken[],
  to: BoardToken[],
  t: number,
): AnimatedToken[] {
  const fromById = new Map(from.map((token) => [token.id, token]))
  const seen = new Set<string>()
  const result: AnimatedToken[] = []

  for (const target of to) {
    seen.add(target.id)
    const source = fromById.get(target.id)

    if (!source) {
      result.push({ ...target, opacity: t, scale: 0.85 + 0.15 * t })
      continue
    }

    const pos = {
      x: lerp(source.pos.x, target.pos.x, t),
      y: lerp(source.pos.y, target.pos.y, t),
    }
    const merged: AnimatedToken = {
      ...target,
      pos,
      xPercent: pos.x,
      yPercent: pos.y,
    }

    if (source.kind === 'ability' || target.kind === 'ability') {
      const fromRot = source.rotationDeg ?? source.rotation ?? 0
      const toRot = target.rotationDeg ?? target.rotation ?? 0
      const rotation = fromRot + shortestDelta(fromRot, toRot) * t
      merged.rotation = rotation
      merged.rotationDeg = rotation
    }

    if (
      source.scaleMultiplier !== undefined ||
      target.scaleMultiplier !== undefined
    ) {
      merged.scaleMultiplier = lerp(
        source.scaleMultiplier ?? 1,
        target.scaleMultiplier ?? 1,
        t,
      )
    }

    if (
      source.widthMultiplier !== undefined ||
      target.widthMultiplier !== undefined
    ) {
      merged.widthMultiplier = lerp(
        source.widthMultiplier ?? 1,
        target.widthMultiplier ?? 1,
        t,
      )
    }

    result.push(merged)
  }

  for (const source of from) {
    if (seen.has(source.id)) continue
    const { opacity: _opacity, scale: _scale, ...clean } = source
    result.push({ ...clean, opacity: 1 - t })
  }

  return result
}
