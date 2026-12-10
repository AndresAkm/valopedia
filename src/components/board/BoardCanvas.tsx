import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type {
  BoardSide,
  BoardStroke,
  BoardToken,
  BoardTool,
  TacticalShapeType,
  Vec2,
} from '../../types/board'
import {
  AGENT_TOKEN_SCALE,
  MARKER_TOKEN_SCALE,
  SIDE_HEX,
  TOKEN_SCALE,
} from '../../content/boardAssets'
import {
  TACTICAL_SHAPES,
  getAbilityShapeForToken,
} from '../../content/abilityShapes'
import {
  ABILITY_LENGTH_LIMITS,
  ABILITY_SCALE_LIMITS,
  ABILITY_WIDTH_LIMITS,
  measureAbility,
} from '../../content/abilityGeometry'
import { createId } from '../../lib/id'
import { getArrowGeometry } from '../../lib/arrowGeometry'
import { useAgentAbilities } from '../../hooks/useAgentAbilities'
import { useMapScale } from '../../hooks/useMapScale'
import type { AgentAbility } from '../../lib/valorantApi'
import type { Agent } from '../../types/valorant'
import type { RemoteCursor, RemoteDragPreview } from '../../types/room'
import type {
  DragPreviewInput,
  EphemeralSubscribe,
} from '../../hooks/useBoardSync'
import { isRepeatableMarker, type MarkerPreset } from '../../content/markers'
import { getSiteLabels } from '../../content/siteLabels'
import AbilityProjection from './AbilityProjection'
import MarkerGlyph from './MarkerGlyph'
import RemoteCursorsLayer from './RemoteCursorsLayer'
import {
  easeInOutCubic,
  interpolateTokens,
  type AnimatedToken,
} from './stepTransition'

type Point = { x: number; y: number }
type View = { zoom: number; pan: Point }

type Drag =
  | { mode: 'pan'; pointerId: number; startUser: Point; startPan: Point }
  | { mode: 'token'; pointerId: number; id: string; offset: Point }
  | {
      mode: 'rotate'
      pointerId: number
      id: string
      center: Point
      startAngle: number
      startRotation: number
    }
  | {
      mode: 'scale'
      pointerId: number
      id: string
      center: Point
      startDistance: number
      startScale: number
    }
  | {
      mode: 'wall-end'
      pointerId: number
      id: string
      center: Point
      baseLength: number
      rotationDeg: number
    }
  | {
      mode: 'wall-width'
      pointerId: number
      id: string
      center: Point
      baseThickness: number
      rotationDeg: number
    }
  | { mode: 'draw'; pointerId: number }
  | { mode: 'erase'; pointerId: number }

export type PlaceTarget =
  | { kind: 'ability'; agentId: string; ability: AgentAbility }
  | { kind: 'marker'; preset: MarkerPreset }
  | { kind: 'agent'; agent: Agent }

const MIN_ZOOM = 0.5
const MAX_ZOOM = 12
const WHEEL_SENS = 0.0015
const SELECT_COLOR = '#b98b4e'

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len2 = dx * dx + dy * dy
  if (len2 === 0) return Math.hypot(px - x1, py - y1)
  let t = ((px - x1) * dx + (py - y1) * dy) / len2
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

function strokeHit(
  stroke: BoardStroke,
  mx: number,
  my: number,
  size: Point,
  tol: number,
) {
  const pts = stroke.points
  if (pts.length === 1) {
    return Math.hypot(mx - pts[0].x * size.x, my - pts[0].y * size.y) <= tol
  }
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    if (
      distanceToSegment(
        mx,
        my,
        a.x * size.x,
        a.y * size.y,
        b.x * size.x,
        b.y * size.y,
      ) <= tol
    ) {
      return true
    }
  }
  return false
}

function lerpAngleDeg(current: number, target: number, alpha: number): number {
  const delta = ((target - current + 540) % 360) - 180
  return Math.abs(delta) < 0.2 ? target : current + delta * alpha
}

function renderStrokeNode(stroke: BoardStroke, size: Point, isDraft: boolean) {
  const sw = stroke.width * Math.min(size.x, size.y)
  const arrow =
    stroke.tool === 'arrow' ? getArrowGeometry(stroke.points, size, sw) : null
  const linePoints = stroke.points.map((p) => ({
    x: p.x * size.x,
    y: p.y * size.y,
  }))
  if (arrow) linePoints[linePoints.length - 1] = arrow.shaftEnd
  const pts = linePoints.map((p) => `${p.x},${p.y}`).join(' ')
  return (
    <g key={stroke.id} opacity={isDraft ? 0.8 : 1}>
      <polyline
        points={pts}
        fill="none"
        stroke={stroke.color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {arrow && (
        <polygon
          points={arrow.head.map((p) => `${p.x},${p.y}`).join(' ')}
          fill={stroke.color}
        />
      )}
    </g>
  )
}

const ConfirmedStrokesLayer = memo(function ConfirmedStrokesLayer({
  strokes,
  size,
}: {
  strokes: BoardStroke[]
  size: Point
}) {
  return <>{strokes.map((stroke) => renderStrokeNode(stroke, size, false))}</>
})

type Props = {
  imageUrl: string
  mapName: string
  tokens: BoardToken[]
  strokes: BoardStroke[]
  rotated: boolean
  selectedId: string | null
  tool: BoardTool
  strokeColor: string
  strokeWidth: number
  placing: PlaceTarget | null
  onMoveToken: (id: string, pos: Vec2) => void
  onUpdateToken: (id: string, patch: Partial<BoardToken>) => void
  onSelectToken: (id: string | null) => void
  onBeginGesture: () => void
  onEndGesture: () => void
  onAddStroke: (stroke: BoardStroke) => void
  onEraseStroke: (id: string) => void
  onPickAbility: (agentId: string, ability: AgentAbility) => void
  onPlace: (target: PlaceTarget, pos: Vec2) => void
  onCancelPlace: () => void
  onDeleteToken: (id: string) => void
  onChangeSide: (id: string, side: BoardSide) => void
  onChangeShape: (id: string, shape: TacticalShapeType) => void
  activeStepIndex: number
  playing: boolean
  locked?: boolean
  subscribeCursors?: EphemeralSubscribe
  getCursors?: () => Record<string, RemoteCursor>
  subscribePreviews?: EphemeralSubscribe
  getPreviews?: () => Record<string, RemoteDragPreview>
  onCursorMove?: (pos: Vec2 | null) => void
  onDragPreview?: (preview: DragPreviewInput) => void
  onDragPreviewEnd?: (tokenId: string) => void
}

export default function BoardCanvas({
  imageUrl,
  mapName,
  tokens,
  strokes,
  rotated,
  selectedId,
  tool,
  strokeColor,
  strokeWidth,
  placing,
  onMoveToken,
  onUpdateToken,
  onSelectToken,
  onBeginGesture,
  onEndGesture,
  onAddStroke,
  onEraseStroke,
  onPickAbility,
  onPlace,
  onCancelPlace,
  onDeleteToken,
  onChangeSide,
  onChangeShape,
  activeStepIndex,
  playing,
  locked = false,
  subscribeCursors,
  getCursors,
  subscribePreviews,
  getPreviews,
  onCursorMove,
  onDragPreview,
  onDragPreviewEnd,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState<Point | null>(null)
  const [view, setView] = useState<View>({ zoom: 1, pan: { x: 0, y: 0 } })
  const [panning, setPanning] = useState(false)
  const [gesturing, setGesturing] = useState(false)
  const [draft, setDraft] = useState<BoardStroke | null>(null)
  const [remotePreviews, setRemotePreviews] = useState<
    Record<string, RemoteDragPreview>
  >({})
  const draftRef = useRef<BoardStroke | null>(null)
  const dragRef = useRef<Drag | null>(null)
  const previewTargetsRef = useRef<Record<string, RemoteDragPreview>>({})
  const previewCurrentRef = useRef<Record<string, RemoteDragPreview>>({})
  const previewRafRef = useRef<number | null>(null)

  const [transition, setTransition] = useState<AnimatedToken[] | null>(null)
  const transitionRafRef = useRef<number | null>(null)
  const displayRef = useRef<AnimatedToken[]>(tokens)
  const stepIndexRef = useRef(activeStepIndex)
  const gesturingRef = useRef(false)
  const playingRef = useRef(playing)

  const selectedAgent =
    tokens.find((token) => token.id === selectedId && token.kind === 'agent') ??
    null
  const selectedAbility =
    tokens.find(
      (token) => token.id === selectedId && token.kind === 'ability',
    ) ?? null
  const { abilities, status } = useAgentAbilities(selectedAgent?.label ?? null)
  const mapScale = useMapScale(mapName)
  const siteLabels = getSiteLabels(mapName)

  useEffect(() => {
    let alive = true
    setSize(null)
    const img = new window.Image()
    img.onload = () => {
      if (alive) setSize({ x: img.naturalWidth, y: img.naturalHeight })
    }
    img.src = imageUrl
    return () => {
      alive = false
    }
  }, [imageUrl])

  useEffect(() => {
    setView({ zoom: 1, pan: { x: 0, y: 0 } })
  }, [imageUrl])

  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    if (!subscribePreviews || !getPreviews || locked) {
      previewTargetsRef.current = {}
      previewCurrentRef.current = {}
      setRemotePreviews((prev) => (Object.keys(prev).length === 0 ? prev : {}))
      if (previewRafRef.current !== null) {
        cancelAnimationFrame(previewRafRef.current)
        previewRafRef.current = null
      }
      return
    }

    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const alpha = 1 - Math.exp(-26 * dt)
      const targets = previewTargetsRef.current
      const current = previewCurrentRef.current
      const nextSnapshot: Record<string, RemoteDragPreview> = {}
      let needsMore = false

      for (const [tokenId, target] of Object.entries(targets)) {
        const cur = current[tokenId]
        if (!cur) {
          nextSnapshot[tokenId] = target
          continue
        }

        const next: RemoteDragPreview = { ...target }
        if (target.x !== undefined) {
          const cx = cur.x ?? target.x
          const dx = target.x - cx
          if (Math.abs(dx) < 0.0005) next.x = target.x
          else {
            next.x = cx + dx * alpha
            needsMore = true
          }
        }
        if (target.y !== undefined) {
          const cy = cur.y ?? target.y
          const dy = target.y - cy
          if (Math.abs(dy) < 0.0005) next.y = target.y
          else {
            next.y = cy + dy * alpha
            needsMore = true
          }
        }
        if (target.rotationDeg !== undefined) {
          const cr = cur.rotationDeg ?? target.rotationDeg
          const nr = lerpAngleDeg(cr, target.rotationDeg, alpha)
          next.rotationDeg = nr
          if (nr !== target.rotationDeg) needsMore = true
        }
        if (target.scaleMultiplier !== undefined) {
          const cs = cur.scaleMultiplier ?? target.scaleMultiplier
          const ds = target.scaleMultiplier - cs
          if (Math.abs(ds) < 0.002)
            next.scaleMultiplier = target.scaleMultiplier
          else {
            next.scaleMultiplier = cs + ds * alpha
            needsMore = true
          }
        }
        if (target.widthMultiplier !== undefined) {
          const cw = cur.widthMultiplier ?? target.widthMultiplier
          const dw = target.widthMultiplier - cw
          if (Math.abs(dw) < 0.002)
            next.widthMultiplier = target.widthMultiplier
          else {
            next.widthMultiplier = cw + dw * alpha
            needsMore = true
          }
        }
        nextSnapshot[tokenId] = next
      }

      previewCurrentRef.current = nextSnapshot
      setRemotePreviews(nextSnapshot)

      if (needsMore) {
        previewRafRef.current = requestAnimationFrame(tick)
      } else {
        previewRafRef.current = null
      }
    }

    const syncPreviews = () => {
      const raw = getPreviews()
      const filtered: Record<string, RemoteDragPreview> = {}
      for (const [tokenId, preview] of Object.entries(raw)) {
        if (preview.stepIndex === activeStepIndex) {
          filtered[tokenId] = preview
        }
      }
      previewTargetsRef.current = filtered

      const nextCurrent: Record<string, RemoteDragPreview> = {}
      let hasTargets = false
      for (const [tokenId, target] of Object.entries(filtered)) {
        hasTargets = true
        const existing = previewCurrentRef.current[tokenId]
        nextCurrent[tokenId] = existing
          ? {
              ...existing,
              senderId: target.senderId,
              stepIndex: target.stepIndex,
              updatedAt: target.updatedAt,
            }
          : target
      }
      previewCurrentRef.current = nextCurrent

      if (!hasTargets) {
        if (previewRafRef.current !== null) {
          cancelAnimationFrame(previewRafRef.current)
          previewRafRef.current = null
        }
        setRemotePreviews((prev) =>
          Object.keys(prev).length === 0 ? prev : {},
        )
        return
      }

      if (previewRafRef.current === null) {
        lastTime = performance.now()
        previewRafRef.current = requestAnimationFrame(tick)
      }
    }

    syncPreviews()
    const unsubscribe = subscribePreviews(syncPreviews)

    return () => {
      unsubscribe()
      if (previewRafRef.current !== null) {
        cancelAnimationFrame(previewRafRef.current)
        previewRafRef.current = null
      }
    }
  }, [activeStepIndex, getPreviews, locked, subscribePreviews])

  function cancelTransitionAnimation() {
    if (transitionRafRef.current !== null) {
      cancelAnimationFrame(transitionRafRef.current)
      transitionRafRef.current = null
    }
  }

  function snapToTokens(target: BoardToken[]) {
    cancelTransitionAnimation()
    displayRef.current = target
    setTransition(null)
  }

  function startTransition(from: AnimatedToken[], to: BoardToken[]) {
    cancelTransitionAnimation()
    const duration = playingRef.current ? 850 : 320
    const startTime = performance.now()

    const initial = interpolateTokens(from, to, 0)
    displayRef.current = initial
    setTransition(initial)

    const frame = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration)
      const eased = easeInOutCubic(raw)
      const next = interpolateTokens(from, to, eased)
      displayRef.current = next
      setTransition(next)
      if (raw < 1) {
        transitionRafRef.current = requestAnimationFrame(frame)
      } else {
        displayRef.current = to
        setTransition(null)
        transitionRafRef.current = null
      }
    }
    transitionRafRef.current = requestAnimationFrame(frame)
  }

  useLayoutEffect(() => {
    stepIndexRef.current = activeStepIndex
    snapToTokens(tokens)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapName])

  useLayoutEffect(() => {
    const stepChanged = stepIndexRef.current !== activeStepIndex
    stepIndexRef.current = activeStepIndex

    if (stepChanged && !gesturingRef.current) {
      startTransition(displayRef.current, tokens)
    } else {
      snapToTokens(tokens)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStepIndex, tokens])

  useEffect(() => {
    return () => cancelTransitionAnimation()
  }, [])

  const clientToUser = useCallback(
    (clientX: number, clientY: number): Point => {
      const svg = svgRef.current
      if (!svg) return { x: 0, y: 0 }
      const pt = svg.createSVGPoint()
      pt.x = clientX
      pt.y = clientY
      const ctm = svg.getScreenCTM()
      if (!ctm) return { x: 0, y: 0 }
      const mapped = pt.matrixTransform(ctm.inverse())
      return { x: mapped.x, y: mapped.y }
    },
    [],
  )

  const clientToMap = useCallback(
    (clientX: number, clientY: number): Point => {
      const user = clientToUser(clientX, clientY)
      return {
        x: (user.x - view.pan.x) / view.zoom,
        y: (user.y - view.pan.y) / view.zoom,
      }
    },
    [clientToUser, view],
  )

  const zoomAt = useCallback(
    (factor: number, clientX: number, clientY: number) => {
      const cursor = clientToUser(clientX, clientY)
      setView((prev) => {
        const zoom = clamp(prev.zoom * factor, MIN_ZOOM, MAX_ZOOM)
        const px = (cursor.x - prev.pan.x) / prev.zoom
        const py = (cursor.y - prev.pan.y) / prev.zoom
        return {
          zoom,
          pan: { x: cursor.x - zoom * px, y: cursor.y - zoom * py },
        }
      })
    },
    [clientToUser],
  )

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    function onWheel(event: WheelEvent) {
      event.preventDefault()
      const factor = Math.exp(-event.deltaY * WHEEL_SENS)
      zoomAt(factor, event.clientX, event.clientY)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [zoomAt, size])

  function normalize(point: Point): Vec2 {
    if (!size) return { x: 0, y: 0 }
    return {
      x: clamp(point.x / size.x, 0, 1),
      y: clamp(point.y / size.y, 0, 1),
    }
  }

  function eraseAt(point: Vec2) {
    if (!size) return
    const mx = point.x * size.x
    const my = point.y * size.y
    const tol = Math.min(size.x, size.y) * 0.016
    for (let i = strokes.length - 1; i >= 0; i--) {
      const stroke = strokes[i]
      const sw = stroke.width * Math.min(size.x, size.y)
      if (strokeHit(stroke, mx, my, size, tol + sw / 2)) {
        onEraseStroke(stroke.id)
        return
      }
    }
  }

  function startTokenDrag(event: React.PointerEvent, token: BoardToken) {
    if (tool !== 'select' || placing || !size) return
    event.stopPropagation()
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const svg = svgRef.current
    if (!svg) return
    svg.setPointerCapture(event.pointerId)
    gesturingRef.current = true
    setGesturing(true)
    cancelTransitionAnimation()
    onSelectToken(token.id)
    onBeginGesture()
    const map = clientToMap(event.clientX, event.clientY)
    dragRef.current = {
      mode: 'token',
      pointerId: event.pointerId,
      id: token.id,
      offset: {
        x: token.pos.x * size.x - map.x,
        y: token.pos.y * size.y - map.y,
      },
    }
  }

  function tokenCenter(token: BoardToken) {
    if (!size) return { x: 0, y: 0 }
    return {
      x: (token.xPercent ?? token.pos.x) * size.x,
      y: (token.yPercent ?? token.pos.y) * size.y,
    }
  }

  function beginProjectionHandle(
    event: React.PointerEvent<SVGElement>,
    token: BoardToken,
  ) {
    if (tool !== 'select' || placing || !size) return
    const svg = svgRef.current
    if (!svg) return
    event.stopPropagation()
    event.preventDefault()
    svg.setPointerCapture(event.pointerId)
    gesturingRef.current = true
    setGesturing(true)
    cancelTransitionAnimation()
    onSelectToken(token.id)
    onBeginGesture()
  }

  function startRotate(
    event: React.PointerEvent<SVGElement>,
    token: BoardToken,
  ) {
    beginProjectionHandle(event, token)
    const center = tokenCenter(token)
    const map = clientToMap(event.clientX, event.clientY)
    dragRef.current = {
      mode: 'rotate',
      pointerId: event.pointerId,
      id: token.id,
      center,
      startAngle: Math.atan2(map.y - center.y, map.x - center.x),
      startRotation: token.rotationDeg ?? token.rotation ?? 0,
    }
  }

  function startScale(
    event: React.PointerEvent<SVGElement>,
    token: BoardToken,
  ) {
    beginProjectionHandle(event, token)
    const center = tokenCenter(token)
    const map = clientToMap(event.clientX, event.clientY)
    dragRef.current = {
      mode: 'scale',
      pointerId: event.pointerId,
      id: token.id,
      center,
      startDistance: Math.max(
        Math.hypot(map.x - center.x, map.y - center.y),
        1,
      ),
      startScale: token.scaleMultiplier ?? 1,
    }
  }

  function startWallEnd(
    event: React.PointerEvent<SVGElement>,
    token: BoardToken,
    _end: -1 | 1,
  ) {
    if (!size) return
    beginProjectionHandle(event, token)
    const config = getAbilityShapeForToken(token)
    const metrics = measureAbility(config, size, mapScale)
    const center = tokenCenter(token)
    dragRef.current = {
      mode: 'wall-end',
      pointerId: event.pointerId,
      id: token.id,
      center,
      baseLength: Math.max(metrics.baseLength, 1),
      rotationDeg: token.rotationDeg ?? token.rotation ?? 0,
    }
  }

  function startWallWidth(
    event: React.PointerEvent<SVGElement>,
    token: BoardToken,
  ) {
    if (!size) return
    beginProjectionHandle(event, token)
    const config = getAbilityShapeForToken(token)
    const metrics = measureAbility(config, size, mapScale)
    const center = tokenCenter(token)
    dragRef.current = {
      mode: 'wall-width',
      pointerId: event.pointerId,
      id: token.id,
      center,
      baseThickness: Math.max(metrics.baseWidth, 1),
      rotationDeg: token.rotationDeg ?? token.rotation ?? 0,
    }
  }

  function handlePointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const svg = svgRef.current
    if (!svg) return

    if (tool === 'select') {
      if (placing && size) {
        const point = normalize(clientToMap(event.clientX, event.clientY))
        onPlace(placing, point)
        return
      }
      svg.setPointerCapture(event.pointerId)
      dragRef.current = {
        mode: 'pan',
        pointerId: event.pointerId,
        startUser: clientToUser(event.clientX, event.clientY),
        startPan: view.pan,
      }
      onSelectToken(null)
      setPanning(true)
      return
    }

    if (!size) return
    const point = normalize(clientToMap(event.clientX, event.clientY))

    if (tool === 'eraser') {
      svg.setPointerCapture(event.pointerId)
      dragRef.current = { mode: 'erase', pointerId: event.pointerId }
      eraseAt(point)
      return
    }

    svg.setPointerCapture(event.pointerId)
    const stroke: BoardStroke = {
      id: createId('s'),
      tool: tool === 'pencil' ? 'pencil' : tool === 'arrow' ? 'arrow' : 'line',
      color: strokeColor,
      width: strokeWidth,
      points: tool === 'pencil' ? [point] : [point, point],
    }
    dragRef.current = { mode: 'draw', pointerId: event.pointerId }
    draftRef.current = stroke
    setDraft(stroke)
  }

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current
    const isTokenGesture =
      drag !== null &&
      drag.pointerId === event.pointerId &&
      (drag.mode === 'token' ||
        drag.mode === 'rotate' ||
        drag.mode === 'scale' ||
        drag.mode === 'wall-end' ||
        drag.mode === 'wall-width')

    if (size && !locked && onCursorMove && !isTokenGesture) {
      onCursorMove(normalize(clientToMap(event.clientX, event.clientY)))
    }

    if (!drag || drag.pointerId !== event.pointerId) return

    if (drag.mode === 'pan') {
      const current = clientToUser(event.clientX, event.clientY)
      setView((prev) => ({
        ...prev,
        pan: {
          x: drag.startPan.x + (current.x - drag.startUser.x),
          y: drag.startPan.y + (current.y - drag.startUser.y),
        },
      }))
      return
    }

    if (drag.mode === 'token') {
      if (!size) return
      const map = clientToMap(event.clientX, event.clientY)
      const cursor = normalize(map)
      const nextPos = {
        x: clamp((map.x + drag.offset.x) / size.x, 0.02, 0.98),
        y: clamp((map.y + drag.offset.y) / size.y, 0.02, 0.98),
      }
      onMoveToken(drag.id, nextPos)
      onDragPreview?.({
        tokenId: drag.id,
        x: nextPos.x,
        y: nextPos.y,
        cx: cursor.x,
        cy: cursor.y,
      })
      return
    }

    if (drag.mode === 'rotate') {
      const map = clientToMap(event.clientX, event.clientY)
      const cursor = normalize(map)
      const angle = Math.atan2(map.y - drag.center.y, map.x - drag.center.x)
      const delta = ((angle - drag.startAngle) * 180) / Math.PI
      const rotationDeg = drag.startRotation + delta
      onUpdateToken(drag.id, { rotationDeg })
      onDragPreview?.({
        tokenId: drag.id,
        rotationDeg,
        cx: cursor.x,
        cy: cursor.y,
      })
      return
    }

    if (drag.mode === 'scale') {
      const map = clientToMap(event.clientX, event.clientY)
      const cursor = normalize(map)
      const distance = Math.hypot(map.x - drag.center.x, map.y - drag.center.y)
      const scaleMultiplier = clamp(
        drag.startScale * (distance / drag.startDistance),
        ABILITY_SCALE_LIMITS.min,
        ABILITY_SCALE_LIMITS.max,
      )
      onUpdateToken(drag.id, { scaleMultiplier })
      onDragPreview?.({
        tokenId: drag.id,
        scaleMultiplier,
        cx: cursor.x,
        cy: cursor.y,
      })
      return
    }

    if (drag.mode === 'wall-end') {
      const map = clientToMap(event.clientX, event.clientY)
      const cursor = normalize(map)
      const dx = map.x - drag.center.x
      const dy = map.y - drag.center.y
      const rot = (drag.rotationDeg * Math.PI) / 180
      const projected = Math.abs(dx * Math.cos(rot) + dy * Math.sin(rot))
      const scaleMultiplier = clamp(
        (projected * 2) / drag.baseLength,
        ABILITY_LENGTH_LIMITS.min,
        ABILITY_LENGTH_LIMITS.max,
      )
      onUpdateToken(drag.id, { scaleMultiplier })
      onDragPreview?.({
        tokenId: drag.id,
        scaleMultiplier,
        cx: cursor.x,
        cy: cursor.y,
      })
      return
    }

    if (drag.mode === 'wall-width') {
      const map = clientToMap(event.clientX, event.clientY)
      const cursor = normalize(map)
      const dx = map.x - drag.center.x
      const dy = map.y - drag.center.y
      const rot = (drag.rotationDeg * Math.PI) / 180
      const projected = Math.abs(-dx * Math.sin(rot) + dy * Math.cos(rot))
      const widthMultiplier = clamp(
        (projected * 2) / drag.baseThickness,
        ABILITY_WIDTH_LIMITS.min,
        ABILITY_WIDTH_LIMITS.max,
      )
      onUpdateToken(drag.id, { widthMultiplier })
      onDragPreview?.({
        tokenId: drag.id,
        widthMultiplier,
        cx: cursor.x,
        cy: cursor.y,
      })
      return
    }

    if (drag.mode === 'erase') {
      eraseAt(normalize(clientToMap(event.clientX, event.clientY)))
      return
    }

    if (drag.mode === 'draw') {
      if (!size) return
      const current = draftRef.current
      if (!current) return
      const point = normalize(clientToMap(event.clientX, event.clientY))
      let points: Vec2[]
      if (current.tool === 'pencil') {
        const last = current.points[current.points.length - 1]
        const dx = (point.x - last.x) * size.x
        const dy = (point.y - last.y) * size.y
        if (Math.hypot(dx, dy) < Math.min(size.x, size.y) * 0.004) return
        points = [...current.points, point]
      } else {
        points = [current.points[0], point]
      }
      const next = { ...current, points }
      draftRef.current = next
      setDraft(next)
    }
  }

  function endDrag(event: React.PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (
      drag.mode === 'token' ||
      drag.mode === 'rotate' ||
      drag.mode === 'scale' ||
      drag.mode === 'wall-end' ||
      drag.mode === 'wall-width'
    ) {
      onEndGesture()
      onDragPreviewEnd?.(drag.id)
    }

    if (drag.mode === 'draw') {
      const stroke = draftRef.current
      draftRef.current = null
      setDraft(null)
      if (stroke) {
        if (stroke.tool === 'pencil') {
          if (stroke.points.length >= 2) onAddStroke(stroke)
        } else {
          const a = stroke.points[0]
          const b = stroke.points[stroke.points.length - 1]
          if (Math.abs(a.x - b.x) > 0.001 || Math.abs(a.y - b.y) > 0.001) {
            onAddStroke(stroke)
          }
        }
      }
    }

    const wasGesturing = gesturingRef.current
    dragRef.current = null
    gesturingRef.current = false
    setGesturing(false)
    setPanning(false)
    try {
      svgRef.current?.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
    if (wasGesturing) snapToTokens(tokens)
  }

  function handleDrop(event: React.DragEvent<SVGSVGElement>) {
    event.preventDefault()
    if (!size) return
    const point = normalize(clientToMap(event.clientX, event.clientY))

    const agentRaw = event.dataTransfer.getData('application/x-agent')
    if (agentRaw) {
      try {
        const agent = JSON.parse(agentRaw) as Agent
        onPlace({ kind: 'agent', agent }, point)
      } catch {
        /* invalid payload */
      }
      return
    }

    const markerRaw = event.dataTransfer.getData('application/x-marker')
    if (markerRaw) {
      try {
        const preset = JSON.parse(markerRaw) as MarkerPreset
        onPlace({ kind: 'marker', preset }, point)
      } catch {
        /* invalid payload */
      }
      return
    }

    const raw = event.dataTransfer.getData('application/x-ability')
    if (!raw) return
    try {
      const data = JSON.parse(raw) as {
        agentId: string
        slot: AgentAbility['slot']
        name: string
        description: string
        icon: string | null
      }
      const ability: AgentAbility = {
        slot: data.slot,
        name: data.name,
        description: data.description ?? '',
        icon: data.icon ?? null,
      }
      onPlace({ kind: 'ability', agentId: data.agentId, ability }, point)
    } catch {
      /* invalid payload */
    }
  }

  function zoomByButton(factor: number) {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  function resetView() {
    setView({ zoom: 1, pan: { x: 0, y: 0 } })
  }

  function handleCanvasKeyDown(event: React.KeyboardEvent<SVGSVGElement>) {
    const step = 40
    switch (event.key) {
      case 'ArrowLeft':
        setView((prev) => ({
          ...prev,
          pan: { ...prev.pan, x: prev.pan.x - step },
        }))
        break
      case 'ArrowRight':
        setView((prev) => ({
          ...prev,
          pan: { ...prev.pan, x: prev.pan.x + step },
        }))
        break
      case 'ArrowUp':
        setView((prev) => ({
          ...prev,
          pan: { ...prev.pan, y: prev.pan.y - step },
        }))
        break
      case 'ArrowDown':
        setView((prev) => ({
          ...prev,
          pan: { ...prev.pan, y: prev.pan.y + step },
        }))
        break
      case '+':
      case '=':
        zoomByButton(1.2)
        break
      case '-':
      case '_':
        zoomByButton(0.8)
        break
      case '0':
        resetView()
        break
      default:
        return
    }
    event.preventDefault()
  }

  const baseRadius = size ? Math.min(size.x, size.y) * TOKEN_SCALE : 0
  const agentRadius = size ? Math.min(size.x, size.y) * AGENT_TOKEN_SCALE : 0
  const markerRadius = size ? Math.min(size.x, size.y) * MARKER_TOKEN_SCALE : 0

  function renderAbilityProjection(token: AnimatedToken) {
    if (!size) return null
    const selected = token.id === selectedId
    const interactive = tool === 'select' && !placing
    const opacity = token.opacity ?? 1
    const scale = token.scale ?? 1
    const cx = (token.xPercent ?? token.pos.x) * size.x
    const cy = (token.yPercent ?? token.pos.y) * size.y
    return (
      <g
        key={token.id}
        opacity={opacity}
        transform={
          scale !== 1
            ? `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`
            : undefined
        }
      >
        <AbilityProjection
          token={token}
          size={size}
          selected={selected}
          interactive={interactive}
          config={getAbilityShapeForToken(token)}
          mapScale={mapScale}
          onPointerDown={startTokenDrag}
          onDelete={onDeleteToken}
          onStartRotate={startRotate}
          onStartScale={startScale}
          onStartWallEnd={startWallEnd}
          onStartWallWidth={startWallWidth}
        />
      </g>
    )
  }

  const baseTokens: AnimatedToken[] = transition ?? tokens
  const hasRemotePreviews = Object.keys(remotePreviews).length > 0
  const renderedTokens: AnimatedToken[] =
    !transition && !gesturing && !locked && hasRemotePreviews
      ? baseTokens.map((token) => {
          const preview = remotePreviews[token.id]
          if (!preview || preview.stepIndex !== activeStepIndex) return token
          const nextX = preview.x ?? token.pos.x
          const nextY = preview.y ?? token.pos.y
          const nextRot =
            preview.rotationDeg ?? token.rotationDeg ?? token.rotation
          return {
            ...token,
            pos: { x: nextX, y: nextY },
            xPercent: preview.x !== undefined ? preview.x : token.xPercent,
            yPercent: preview.y !== undefined ? preview.y : token.yPercent,
            rotation: nextRot,
            rotationDeg: nextRot,
            scaleMultiplier: preview.scaleMultiplier ?? token.scaleMultiplier,
            widthMultiplier: preview.widthMultiplier ?? token.widthMultiplier,
          }
        })
      : baseTokens
  const dockVisible = selectedAgent !== null

  return (
    <div className="board__stage" data-locked={locked ? 'true' : undefined}>
      {size ? (
        <svg
          ref={svgRef}
          className={panning ? 'board__svg is-panning' : 'board__svg'}
          data-tool={tool}
          data-placing={placing ? 'true' : undefined}
          viewBox={`0 0 ${size.x} ${size.y}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Tablero táctico del mapa ${mapName}. Usa las flechas para desplazar y + / - para hacer zoom.`}
          tabIndex={0}
          onKeyDown={handleCanvasKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={(event) => {
            onCursorMove?.(null)
            endDrag(event)
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <g
            transform={`translate(${view.pan.x} ${view.pan.y}) scale(${view.zoom})`}
          >
            <rect x={0} y={0} width={size.x} height={size.y} fill="#0c0e11" />
            <g
              transform={
                rotated ? `rotate(180 ${size.x / 2} ${size.y / 2})` : undefined
              }
            >
              <image
                href={imageUrl}
                x={0}
                y={0}
                width={size.x}
                height={size.y}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>

            {siteLabels.map((site) => {
              const px = (rotated ? 1 - site.x : site.x) * size.x
              const py = (rotated ? 1 - site.y : site.y) * size.y
              const fontSize = Math.min(size.x, size.y) * 0.026
              return (
                <text
                  key={site.label}
                  x={px}
                  y={py}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fontWeight={800}
                  fill="#ffffff"
                  stroke="rgba(0, 0, 0, 0.55)"
                  strokeWidth={fontSize * 0.09}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {site.label}
                </text>
              )
            })}

            <ConfirmedStrokesLayer strokes={strokes} size={size} />
            {draft && renderStrokeNode(draft, size, true)}

            {renderedTokens
              .filter((token) => token.kind === 'ability')
              .map((token) => renderAbilityProjection(token))}

            {renderedTokens
              .filter((token) => token.kind !== 'ability')
              .map((token) => {
                const r =
                  token.kind === 'agent'
                    ? agentRadius
                    : token.kind === 'marker'
                      ? markerRadius
                      : baseRadius
                const ax = token.pos.x * size.x
                const ay = token.pos.y * size.y
                const clipId = `board-clip-${token.id}`
                const selected = token.id === selectedId
                const interactive = tool === 'select' && !placing
                const opacity = token.opacity ?? 1
                const scale = token.scale ?? 1
                const auraColor =
                  token.kind === 'agent'
                    ? SIDE_HEX[token.side ?? 'ataque']
                    : null
                return (
                  <g
                    key={token.id}
                    className="board__token"
                    transform={`translate(${ax} ${ay}) scale(${scale})`}
                    opacity={opacity}
                    pointerEvents={interactive ? 'auto' : 'none'}
                    onPointerDown={(event) => startTokenDrag(event, token)}
                  >
                    {token.kind === 'agent' ? (
                      <>
                        <circle
                          r={r}
                          fill="#0c0e11"
                          stroke={auraColor ?? token.color}
                          strokeWidth={r * 0.14}
                        />
                        {token.image ? (
                          <>
                            <clipPath id={clipId}>
                              <circle r={r * 0.84} />
                            </clipPath>
                            <image
                              href={token.image}
                              x={-r * 1.5}
                              y={-r * 0.9}
                              width={r * 3}
                              height={r * 4}
                              clipPath={`url(#${clipId})`}
                              preserveAspectRatio="none"
                              pointerEvents="none"
                            />
                          </>
                        ) : (
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={r}
                            fill={auraColor ?? token.color}
                            pointerEvents="none"
                          >
                            {token.label.slice(0, 2).toUpperCase()}
                          </text>
                        )}
                      </>
                    ) : token.kind === 'marker' ? (
                      <>
                        <circle r={r} fill="transparent" />
                        {token.markerType ? (
                          <g
                            transform={`translate(${-r} ${-r})`}
                            pointerEvents="none"
                          >
                            <MarkerGlyph
                              type={token.markerType}
                              color={token.color}
                              size={r * 2}
                            />
                          </g>
                        ) : (
                          <polygon
                            points={`0,${-r * 0.55} ${r * 0.55},0 0,${r * 0.55} ${-r * 0.55},0`}
                            fill={token.color}
                            pointerEvents="none"
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <circle
                          r={r}
                          fill="#0c0e11"
                          stroke={token.color}
                          strokeWidth={r * 0.14}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={r}
                          fill={token.color}
                          pointerEvents="none"
                        >
                          {token.label.slice(0, 2).toUpperCase()}
                        </text>
                      </>
                    )}
                    {selected && (
                      <circle
                        r={r * 1.14}
                        fill="none"
                        stroke={SELECT_COLOR}
                        strokeWidth={r * 0.09}
                        strokeDasharray={`${r * 0.32} ${r * 0.2}`}
                        pointerEvents="none"
                      />
                    )}
                  </g>
                )
              })}

            <RemoteCursorsLayer
              size={size}
              zoom={view.zoom}
              activeStepIndex={activeStepIndex}
              locked={locked}
              subscribeCursors={subscribeCursors}
              getCursors={getCursors}
            />
          </g>
        </svg>
      ) : (
        <span className="board__loading">Cargando {mapName}…</span>
      )}

      <div className="board__controls">
        <button
          type="button"
          onClick={() => zoomByButton(1.25)}
          aria-label="Acercar"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomByButton(0.8)}
          aria-label="Alejar"
        >
          −
        </button>
        <button type="button" onClick={resetView} aria-label="Ajustar mapa">
          ⤢
        </button>
      </div>

      {selectedAbility && !placing && tool === 'select' && (
        <div
          className="board__shapepanel"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
        >
          <span className="board__shapelabel">Forma</span>
          {TACTICAL_SHAPES.map((item) => {
            const active =
              getAbilityShapeForToken(selectedAbility).shape === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={
                  active ? 'board__shapebtn is-active' : 'board__shapebtn'
                }
                onClick={() => onChangeShape(selectedAbility.id, item.id)}
                title={item.label}
                aria-label={item.label}
                aria-pressed={active}
              >
                <span aria-hidden="true">{item.glyph}</span>
                <span className="board__shapetext">{item.label}</span>
              </button>
            )
          })}
          <button
            type="button"
            className="board__shapedel"
            onClick={() => onDeleteToken(selectedAbility.id)}
            title="Eliminar habilidad"
            aria-label="Eliminar habilidad"
          >
            ✕
          </button>
        </div>
      )}

      {dockVisible && (
        <div
          className="board__abilitydock"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
        >
          <div className="board__dockagent">
            {selectedAgent.image ? (
              <img src={selectedAgent.image} alt="" />
            ) : (
              <span aria-hidden="true">{selectedAgent.label.slice(0, 2)}</span>
            )}
          </div>
          <div className="board__dockside">
            {(['ataque', 'defensa'] as const).map((side) => {
              const active = (selectedAgent.side ?? 'ataque') === side
              return (
                <button
                  key={side}
                  type="button"
                  className={
                    active ? 'board__sidebtn is-active' : 'board__sidebtn'
                  }
                  data-side={side}
                  onClick={() => onChangeSide(selectedAgent.id, side)}
                  title={
                    side === 'ataque'
                      ? 'Marcar agente como ataque'
                      : 'Marcar agente como defensa'
                  }
                  aria-pressed={active}
                >
                  {side === 'ataque' ? 'ATK' : 'DEF'}
                </button>
              )
            })}
          </div>
          <div className="board__dockslots">
            {status === 'loading' && (
              <span className="board__dockstate">Cargando…</span>
            )}
            {status === 'error' && (
              <button
                type="button"
                className="board__dockstate"
                onClick={() => onCancelPlace()}
                title="Sin datos de habilidades"
              >
                Sin datos
              </button>
            )}
            {status === 'ready' &&
              abilities.map((ability) => {
                const active =
                  placing?.kind === 'ability' &&
                  placing.agentId === selectedAgent.id &&
                  placing.ability.slot === ability.slot
                return (
                  <button
                    key={ability.slot}
                    type="button"
                    className={
                      active
                        ? 'board__abilitybtn is-active'
                        : 'board__abilitybtn'
                    }
                    onClick={() => onPickAbility(selectedAgent.id, ability)}
                    title={`${ability.name} (${ability.slot})`}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(
                        'application/x-ability',
                        JSON.stringify({
                          agentId: selectedAgent.id,
                          slot: ability.slot,
                          name: ability.name,
                          description: ability.description,
                          icon: ability.icon,
                        }),
                      )
                      event.dataTransfer.effectAllowed = 'copy'
                    }}
                  >
                    {ability.icon ? (
                      <img src={ability.icon} alt="" draggable={false} />
                    ) : (
                      <span aria-hidden="true">{ability.slot}</span>
                    )}
                  </button>
                )
              })}
          </div>
        </div>
      )}

      <span className="board__hint">
        {placing
          ? placing.kind === 'ability'
            ? 'Haz clic en el mapa para colocar la habilidad · Esc para cancelar'
            : placing.kind === 'marker'
              ? `Haz clic para colocar ${placing.preset.label}${
                  isRepeatableMarker(placing.preset.type)
                    ? ' · Puedes colocar varios'
                    : ''
                } · Esc para cancelar`
              : `Haz clic para colocar a ${placing.agent.name} · Esc para cancelar`
          : tool === 'select'
            ? 'Arrastra para mover · Rueda para zoom'
            : tool === 'eraser'
              ? 'Clic sobre un trazo para borrarlo'
              : 'Dibuja sobre el mapa'}
      </span>
    </div>
  )
}
