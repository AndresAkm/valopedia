import type { PointerEvent as ReactPointerEvent } from 'react'
import type { BoardToken } from '../../types/board'
import type { MapScale } from '../../lib/valorantMaps'
import {
  metersToPixels,
  type AbilityShapeConfig,
} from '../../content/abilityShapes'
import {
  ABILITY_ICON_SCALE,
  ABILITY_NODE_SCALE,
  AGENT_TOKEN_SCALE,
} from '../../content/boardAssets'

type Point = { x: number; y: number }

type Props = {
  token: BoardToken
  size: Point
  selected: boolean
  interactive: boolean
  config: AbilityShapeConfig
  mapScale: MapScale
  onPointerDown: (
    event: ReactPointerEvent<SVGElement>,
    token: BoardToken,
  ) => void
  onDelete: (id: string) => void
  onStartRotate: (
    event: ReactPointerEvent<SVGElement>,
    token: BoardToken,
  ) => void
  onStartScale: (
    event: ReactPointerEvent<SVGElement>,
    token: BoardToken,
  ) => void
  onStartWallEnd: (
    event: ReactPointerEvent<SVGElement>,
    token: BoardToken,
    end: -1 | 1,
  ) => void
  onStartWallWidth: (
    event: ReactPointerEvent<SVGElement>,
    token: BoardToken,
  ) => void
}

const SELECT_COLOR = '#b98b4e'
const NODE_FILL = '#0c0e11'

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function sectorPath(length: number, angleDeg: number) {
  const half = (clamp(angleDeg, 6, 120) * Math.PI) / 360
  const x1 = length * Math.cos(-half)
  const y1 = length * Math.sin(-half)
  const x2 = length * Math.cos(half)
  const y2 = length * Math.sin(half)
  return `M0 0 L${x1} ${y1} A${length} ${length} 0 0 1 ${x2} ${y2} Z`
}

export default function AbilityProjection({
  token,
  size,
  selected,
  interactive,
  config,
  mapScale,
  onPointerDown,
  onDelete,
  onStartRotate,
  onStartScale,
  onStartWallEnd,
  onStartWallWidth,
}: Props) {
  const minDim = Math.min(size.x, size.y)
  const ax = (token.xPercent ?? token.pos.x) * size.x
  const ay = (token.yPercent ?? token.pos.y) * size.y
  const rotation = token.rotationDeg ?? token.rotation ?? 0
  const scale = clamp(token.scaleMultiplier ?? 1, 0.3, 6)
  const color = token.color
  const iconUrl = token.displayIcon ?? token.image
  const slot = token.abilitySlot ?? token.slot
  const iconClipId = `proj-icon-${token.id}`
  const handleR = Math.max(minDim * 0.008, 4.5)
  const outlineWidth = Math.max(minDim * 0.0025, 1.5)
  const meter = (value: number) => metersToPixels(value, size, mapScale) * scale

  const iconR = Math.min(
    clamp(minDim * ABILITY_ICON_SCALE, 6, 22),
    minDim * AGENT_TOKEN_SCALE * 0.9,
  )

  function iconNode(cx: number, cy: number, r: number) {
    return (
      <g transform={`translate(${cx} ${cy})`} pointerEvents="none">
        <circle
          r={r}
          fill={NODE_FILL}
          stroke={color}
          strokeWidth={Math.max(1.5, r * 0.16)}
        />
        {iconUrl && (
          <>
            <clipPath id={iconClipId}>
              <circle r={r * 0.84} />
            </clipPath>
            <image
              href={iconUrl}
              x={-r * 0.84}
              y={-r * 0.84}
              width={r * 1.68}
              height={r * 1.68}
              clipPath={`url(#${iconClipId})`}
              preserveAspectRatio="none"
            />
          </>
        )}
        {slot && (
          <g transform={`translate(${r * 0.62} ${r * 0.62})`}>
            <circle
              r={r * 0.46}
              fill={NODE_FILL}
              stroke={color}
              strokeWidth={r * 0.09}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={r * 0.56}
              fill={color}
            >
              {slot}
            </text>
          </g>
        )}
      </g>
    )
  }

  function handle(
    x: number,
    y: number,
    glyph: string,
    onStart: (event: ReactPointerEvent<SVGElement>) => void,
  ) {
    return (
      <g
        transform={`translate(${x} ${y})`}
        className="board__projhandle"
        pointerEvents="auto"
        onPointerDown={onStart}
        onContextMenu={(event) => event.stopPropagation()}
      >
        <circle r={handleR * 2.3} fill="transparent" />
        <circle
          r={handleR}
          fill={NODE_FILL}
          stroke={SELECT_COLOR}
          strokeWidth={handleR * 0.32}
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={handleR * 1.15}
          fill={SELECT_COLOR}
          pointerEvents="none"
        >
          {glyph}
        </text>
      </g>
    )
  }

  let body: React.ReactNode
  let overlay: React.ReactNode = null
  let hit: React.ReactNode = null

  if (config.shape === 'smoke' || config.shape === 'zone') {
    const r =
      config.shape === 'smoke' && config.smokeIconRatio
        ? Math.max(
            minDim * AGENT_TOKEN_SCALE * config.smokeIconRatio * scale,
            minDim * 0.012,
          )
        : Math.max(meter(config.radiusMeters ?? 4.5), minDim * 0.012)
    const dashed = config.shape === 'zone'
    body = (
      <circle
        r={r}
        fill={color}
        fillOpacity={dashed ? 0.14 : 0.3}
        stroke={color}
        strokeWidth={Math.max(minDim * 0.0028, 1.6)}
        strokeDasharray={dashed ? `${r * 0.13} ${r * 0.1}` : undefined}
      />
    )
    hit = (
      <circle
        r={Math.max(r, minDim * 0.018)}
        fill="transparent"
        pointerEvents="all"
      />
    )
    overlay = selected && (
      <>
        <circle
          r={r * 1.08}
          fill="none"
          stroke={SELECT_COLOR}
          strokeWidth={outlineWidth}
          strokeDasharray={`${r * 0.12} ${r * 0.08}`}
          pointerEvents="none"
        />
        {handle(r * Math.SQRT1_2, r * Math.SQRT1_2, '⤢', (event) =>
          onStartScale(event, token),
        )}
      </>
    )
    body = (
      <g>
        {body}
        {iconNode(0, 0, iconR)}
      </g>
    )
  } else if (config.shape === 'wall') {
    const length = Math.max(
      meter(config.lengthMeters ?? 9),
      minDim * 0.025,
    )
    const thickness = Math.max(
      meter(config.widthMeters ?? 0.9) *
        clamp(token.widthMultiplier ?? 1, 0.2, 6),
      minDim * 0.012,
    )
    body = (
      <g transform={`rotate(${rotation})`}>
        <rect
          x={-length / 2}
          y={-thickness / 2}
          width={length}
          height={thickness}
          fill={color}
          fillOpacity={0.34}
          stroke={color}
          strokeWidth={Math.max(minDim * 0.0025, 1.5)}
        />
        {iconNode(0, 0, Math.min(iconR, thickness * 0.9))}
      </g>
    )
    hit = (
      <g transform={`rotate(${rotation})`}>
        <rect
          x={-length / 2}
          y={-thickness / 2 - handleR}
          width={length}
          height={thickness + handleR * 2}
          fill="transparent"
          pointerEvents="all"
        />
      </g>
    )
    overlay = selected && (
      <g transform={`rotate(${rotation})`}>
        <rect
          x={-length / 2}
          y={-thickness / 2}
          width={length}
          height={thickness}
          fill="none"
          stroke={SELECT_COLOR}
          strokeWidth={outlineWidth}
          strokeDasharray={`${length * 0.03} ${length * 0.02}`}
          pointerEvents="none"
        />
        {handle(-length / 2, 0, '⇔', (event) => onStartWallEnd(event, token, -1))}
        {handle(length / 2, 0, '⇔', (event) => onStartWallEnd(event, token, 1))}
        {handle(0, -thickness / 2 - handleR * 2.8, '⇕', (event) =>
          onStartWallWidth(event, token),
        )}
        {handle(0, thickness / 2 + handleR * 2.8, '↻', (event) =>
          onStartRotate(event, token),
        )}
      </g>
    )
  } else if (config.shape === 'cone') {
    const length = Math.max(
      meter(config.lengthMeters ?? 12),
      minDim * 0.03,
    )
    const angle = config.angleDeg ?? 56
    body = (
      <g transform={`rotate(${rotation})`}>
        <path
          d={sectorPath(length, angle)}
          fill={color}
          fillOpacity={0.22}
          stroke={color}
          strokeWidth={Math.max(minDim * 0.0025, 1.5)}
          strokeLinejoin="round"
        />
        {iconNode(length * 0.55, 0, iconR)}
      </g>
    )
    hit = (
      <g transform={`rotate(${rotation})`}>
        <path d={sectorPath(length, angle)} fill="transparent" pointerEvents="all" />
      </g>
    )
    overlay = selected && (
      <g transform={`rotate(${rotation})`}>
        <path
          d={sectorPath(length, angle)}
          fill="none"
          stroke={SELECT_COLOR}
          strokeWidth={outlineWidth}
          strokeDasharray={`${length * 0.04} ${length * 0.025}`}
          pointerEvents="none"
        />
        {handle(length * 0.78, 0, '⤢', (event) => onStartScale(event, token))}
        {handle(0, -length * 0.5, '↻', (event) => onStartRotate(event, token))}
      </g>
    )
  } else {
    const ring = meter(config.ringMeters ?? 0)
    const nodeR = Math.min(
      Math.max(minDim * ABILITY_NODE_SCALE, 6),
      minDim * AGENT_TOKEN_SCALE * 0.9,
    )
    body = (
      <g>
        {ring > 0 && (
          <circle
            r={ring}
            fill={color}
            fillOpacity={0.06}
            stroke={color}
            strokeWidth={Math.max(minDim * 0.0018, 1)}
            strokeDasharray={`${ring * 0.08} ${ring * 0.07}`}
            opacity={0.75}
          />
        )}
        {iconNode(0, 0, nodeR)}
      </g>
    )
    hit = (
      <circle
        r={Math.max(nodeR, ring, minDim * 0.02)}
        fill="transparent"
        pointerEvents="all"
      />
    )
    overlay = selected && (
      <>
        <circle
          r={nodeR * 1.35}
          fill="none"
          stroke={SELECT_COLOR}
          strokeWidth={outlineWidth}
          strokeDasharray={`${nodeR * 0.42} ${nodeR * 0.28}`}
          pointerEvents="none"
        />
        {ring > 0 &&
          handle(ring * Math.SQRT1_2, ring * Math.SQRT1_2, '⤢', (event) =>
            onStartScale(event, token),
          )}
      </>
    )
  }

  return (
    <g
      className="board__token board__projection"
      transform={`translate(${ax} ${ay})`}
      pointerEvents={interactive ? 'auto' : 'none'}
      onPointerDown={(event) => onPointerDown(event, token)}
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onDelete(token.id)
      }}
    >
      <g pointerEvents="none">{body}</g>
      {hit}
      {overlay}
    </g>
  )
}
