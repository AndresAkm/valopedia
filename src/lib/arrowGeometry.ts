export type ArrowPoint = { x: number; y: number }

export type ArrowGeometry = {
  head: [ArrowPoint, ArrowPoint, ArrowPoint]
  shaftEnd: ArrowPoint
}

export function getArrowGeometry(
  points: readonly ArrowPoint[],
  size: ArrowPoint,
  strokeWidth: number,
): ArrowGeometry | null {
  if (points.length < 2) return null

  const a = points[points.length - 2]
  const b = points[points.length - 1]
  const ax = a.x * size.x
  const ay = a.y * size.y
  const bx = b.x * size.x
  const by = b.y * size.y
  const segment = Math.hypot(bx - ax, by - ay)
  if (segment === 0) return null

  const angle = Math.atan2(by - ay, bx - ax)
  const len = Math.max(Math.min(size.x, size.y) * 0.022, strokeWidth * 3.2)
  const spread = Math.PI / 7
  const trim = Math.min(len * 0.55, segment * 0.75)
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)

  return {
    head: [
      { x: bx, y: by },
      {
        x: bx - len * Math.cos(angle - spread),
        y: by - len * Math.sin(angle - spread),
      },
      {
        x: bx - len * Math.cos(angle + spread),
        y: by - len * Math.sin(angle + spread),
      },
    ],
    shaftEnd: { x: bx - ux * trim, y: by - uy * trim },
  }
}
