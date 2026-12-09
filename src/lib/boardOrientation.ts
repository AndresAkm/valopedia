import type {
  BoardContent,
  BoardStroke,
  BoardToken,
  StrategyStep,
  Vec2,
} from '../types/board'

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

function invertStep(step: StrategyStep): StrategyStep {
  return {
    ...step,
    agents: step.agents.map(invertToken),
    abilities: step.abilities.map(invertToken),
    markers: step.markers.map(invertToken),
    drawings: step.drawings.map(
      (stroke): BoardStroke => ({
        ...stroke,
        points: stroke.points.map(rotate180),
      }),
    ),
  }
}

export function invertBoardContent(content: BoardContent): BoardContent {
  return {
    ...content,
    rotated: !content.rotated,
    steps: content.steps.map(invertStep),
  }
}
