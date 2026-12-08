import type { BoardContent, BoardToken, Vec2 } from '../types/board'

function normalizeAngle(value: number) {
  return ((value % 360) + 360) % 360
}

function rotate180(point: Vec2): Vec2 {
  return { x: 1 - point.x, y: 1 - point.y }
}

function invertToken(token: BoardToken): BoardToken {
  const x = token.xPercent ?? token.pos.x
  const y = token.yPercent ?? token.pos.y
  const pos = rotate180({ x, y })
  const rotation = normalizeAngle((token.rotationDeg ?? token.rotation ?? 0) + 180)

  return {
    ...token,
    pos,
    xPercent: pos.x,
    yPercent: pos.y,
    rotation,
    rotationDeg: rotation,
    shape: token.shape
      ? { ...token.shape, rotation: normalizeAngle(token.shape.rotation + 180) }
      : token.shape,
  }
}

export function invertBoardContent(content: BoardContent): BoardContent {
  return {
    ...content,
    rotated: !content.rotated,
    tokens: content.tokens.map(invertToken),
    strokes: content.strokes.map((stroke) => ({
      ...stroke,
      points: stroke.points.map(rotate180),
    })),
  }
}
