import { memo, useEffect, useRef, useState } from 'react'
import type { EphemeralSubscribe } from '../../hooks/useBoardSync'
import type { RemoteCursor } from '../../types/room'

type Point = { x: number; y: number }

type CursorMeta = {
  id: string
  name: string
  color: string
}

type CursorPosState = {
  x: number
  y: number
  tx: number
  ty: number
}

type Props = {
  size: Point
  zoom: number
  activeStepIndex: number
  locked: boolean
  subscribeCursors?: EphemeralSubscribe
  getCursors?: () => Record<string, RemoteCursor>
}

function sameMetaList(a: CursorMeta[], b: CursorMeta[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (
      a[i].id !== b[i].id ||
      a[i].name !== b[i].name ||
      a[i].color !== b[i].color
    ) {
      return false
    }
  }
  return true
}

function RemoteCursorsLayer({
  size,
  zoom,
  activeStepIndex,
  locked,
  subscribeCursors,
  getCursors,
}: Props) {
  const [visibleMeta, setVisibleMeta] = useState<CursorMeta[]>([])
  const nodeMapRef = useRef<Map<string, SVGGElement>>(new Map())
  const posMapRef = useRef<Map<string, CursorPosState>>(new Map())
  const rafRef = useRef<number | null>(null)
  const cursorScale = (Math.min(size.x, size.y) * 0.0011) / zoom

  useEffect(() => {
    if (!subscribeCursors || !getCursors || locked) {
      setVisibleMeta((prev) => (prev.length === 0 ? prev : []))
      posMapRef.current.clear()
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      return
    }

    let lastFrameTime = performance.now()

    const applyTransform = (id: string, x: number, y: number) => {
      const el = nodeMapRef.current.get(id)
      if (el) {
        el.setAttribute(
          'transform',
          `translate(${x} ${y}) scale(${cursorScale})`,
        )
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000))
      lastFrameTime = now
      const alpha = 1 - Math.exp(-24 * dt)
      let needsMore = false

      for (const [id, state] of posMapRef.current.entries()) {
        const dx = state.tx - state.x
        const dy = state.ty - state.y
        if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
          state.x = state.tx
          state.y = state.ty
        } else {
          state.x += dx * alpha
          state.y += dy * alpha
          needsMore = true
        }
        applyTransform(id, state.x, state.y)
      }

      if (needsMore) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    const startLoop = () => {
      if (rafRef.current === null && posMapRef.current.size > 0) {
        lastFrameTime = performance.now()
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    const syncFromStore = () => {
      const all = Object.values(getCursors())
      const visible = all
        .filter((cursor) => cursor.stepIndex === activeStepIndex)
        .sort((a, b) => a.id.localeCompare(b.id))

      const nextMeta: CursorMeta[] = visible.map((cursor) => ({
        id: cursor.id,
        name: cursor.name,
        color: cursor.color,
      }))
      setVisibleMeta((prev) => (sameMetaList(prev, nextMeta) ? prev : nextMeta))

      const nextIds = new Set(visible.map((c) => c.id))
      for (const id of posMapRef.current.keys()) {
        if (!nextIds.has(id)) posMapRef.current.delete(id)
      }

      for (const cursor of visible) {
        const tx = cursor.x * size.x
        const ty = cursor.y * size.y
        const existing = posMapRef.current.get(cursor.id)
        if (existing) {
          existing.tx = tx
          existing.ty = ty
        } else {
          posMapRef.current.set(cursor.id, { x: tx, y: ty, tx, ty })
          applyTransform(cursor.id, tx, ty)
        }
      }

      startLoop()
    }

    syncFromStore()
    const unsubscribe = subscribeCursors(syncFromStore)

    return () => {
      unsubscribe()
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [
    activeStepIndex,
    cursorScale,
    getCursors,
    locked,
    size.x,
    size.y,
    subscribeCursors,
  ])

  useEffect(() => {
    for (const meta of visibleMeta) {
      const state = posMapRef.current.get(meta.id)
      const el = nodeMapRef.current.get(meta.id)
      if (state && el) {
        el.setAttribute(
          'transform',
          `translate(${state.x} ${state.y}) scale(${cursorScale})`,
        )
      }
    }
  }, [cursorScale, visibleMeta])

  if (visibleMeta.length === 0) return null

  return (
    <g pointerEvents="none">
      {visibleMeta.map((cursor) => (
        <g
          key={cursor.id}
          ref={(node) => {
            if (node) nodeMapRef.current.set(cursor.id, node)
            else nodeMapRef.current.delete(cursor.id)
          }}
        >
          <path
            d="M0 0 L0 18 L5 14 L9 22 L12 20 L8 12 L14 12 Z"
            fill={cursor.color}
            stroke="#0c0e11"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <g transform="translate(13 15)">
            <rect
              x={0}
              y={0}
              width={Math.max(44, cursor.name.length * 7.2 + 12)}
              height={18}
              rx={4}
              fill={cursor.color}
              stroke="#0c0e11"
              strokeWidth={1.2}
            />
            <text x={6} y={12.5} fontSize={11} fontWeight={700} fill="#0c0e11">
              {cursor.name}
            </text>
          </g>
        </g>
      ))}
    </g>
  )
}

export default memo(RemoteCursorsLayer)
