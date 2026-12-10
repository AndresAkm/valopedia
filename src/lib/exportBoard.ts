import type {
  BoardContent,
  BoardStroke,
  BoardToken,
  MarkerType,
} from '../types/board'
import { activeStep, normalizeContent, tokensOf } from './boardSequence'
import { sanitizeContent } from './boardSchema'
import { interpolateTokens } from '../components/board/stepTransition'
import {
  ABILITY_ICON_SCALE,
  ABILITY_NODE_SCALE,
  AGENT_TOKEN_SCALE,
  MARKER_TOKEN_SCALE,
  SIDE_HEX,
  TOKEN_SCALE,
} from '../content/boardAssets'
import {
  getAbilityShapeForToken,
  metersToPixels,
} from '../content/abilityShapes'
import { getMapScale, type MapScale } from './valorantMaps'
import { getArrowGeometry } from './arrowGeometry'
import { fetchIconBlob } from './iconCache'
import { getSiteLabels } from '../content/siteLabels'

type Size = { x: number; y: number }

const imageCache = new Map<string, Promise<HTMLImageElement>>()

function decodeImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('No se pudo cargar una imagen'))
    img.src = src
  })
}

async function loadRemoteImage(src: string) {
  const blob = await fetchIconBlob(src)
  const objectUrl = URL.createObjectURL(blob)
  try {
    return await decodeImage(objectUrl)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function loadImage(src: string) {
  let pending = imageCache.get(src)
  if (!pending) {
    const remote = /^https?:\/\//i.test(src)
    pending = (remote ? loadRemoteImage(src) : decodeImage(src)).catch(
      (error) => {
        imageCache.delete(src)
        throw error
      },
    )
    imageCache.set(src, pending)
  }
  return pending
}

const ABILITY_RADIUS = 0.012

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: BoardStroke,
  size: Size,
  min: number,
) {
  const width = stroke.width * min
  const points = stroke.points
  if (points.length === 0) return

  ctx.strokeStyle = stroke.color
  ctx.fillStyle = stroke.color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (points.length === 1) {
    ctx.beginPath()
    ctx.arc(
      points[0].x * size.x,
      points[0].y * size.y,
      width / 2,
      0,
      Math.PI * 2,
    )
    ctx.fill()
    return
  }

  const arrow =
    stroke.tool === 'arrow' ? getArrowGeometry(points, size, width) : null

  ctx.beginPath()
  points.forEach((point, index) => {
    if (index === points.length - 1 && arrow) {
      ctx.lineTo(arrow.shaftEnd.x, arrow.shaftEnd.y)
      return
    }
    const x = point.x * size.x
    const y = point.y * size.y
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()

  if (arrow) {
    const [tip, left, right] = arrow.head
    ctx.beginPath()
    ctx.moveTo(tip.x, tip.y)
    ctx.lineTo(left.x, left.y)
    ctx.lineTo(right.x, right.y)
    ctx.closePath()
    ctx.fill()
  }
}

function drawAbilityShape(
  ctx: CanvasRenderingContext2D,
  token: BoardToken,
  size: Size,
  min: number,
) {
  const shape = token.shape
  if (!shape) return
  const s = shape.size * min
  const color = token.color
  const strokeWidth = Math.max(min * 0.0025, s * 0.03)
  const alpha = token.fillOpacity ?? 0.3

  ctx.save()
  ctx.translate(token.pos.x * size.x, token.pos.y * size.y)
  ctx.rotate(((shape.rotation ?? 0) * Math.PI) / 180)
  ctx.fillStyle = color
  ctx.strokeStyle = color

  if (shape.type === 'circle') {
    ctx.globalAlpha = alpha
    ctx.lineWidth = strokeWidth
    ctx.beginPath()
    ctx.arc(0, 0, s, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
  } else if (shape.type === 'rect') {
    const thickness = Math.max(min * 0.02, s * 0.16)
    ctx.globalAlpha = alpha
    ctx.lineWidth = strokeWidth
    ctx.beginPath()
    ctx.rect(-s / 2, -thickness / 2, s, thickness)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
  } else if (shape.type === 'cone') {
    const half = Math.PI / 8
    ctx.globalAlpha = alpha
    ctx.lineWidth = strokeWidth
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(s * Math.cos(-half), s * Math.sin(-half))
    ctx.arc(0, 0, s, -half, half)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
  } else {
    const thickness = Math.max(min * 0.02, s * 0.16)
    ctx.globalAlpha = 1
    ctx.lineWidth = thickness
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-s / 2, 0)
    ctx.lineTo(s / 2, 0)
    ctx.stroke()
  }
  ctx.restore()

  const glyph = token.glyph || token.label.slice(0, 1).toUpperCase()
  ctx.fillStyle = color
  ctx.font = `600 ${Math.max(min * 0.02, s * 0.4)}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(glyph, token.pos.x * size.x, token.pos.y * size.y)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

async function drawProjectionIcon(
  ctx: CanvasRenderingContext2D,
  token: BoardToken,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = '#0c0e11'
  ctx.fill()
  ctx.lineWidth = Math.max(1.5, r * 0.16)
  ctx.strokeStyle = color
  ctx.stroke()

  const icon = token.displayIcon ?? token.image
  if (icon) {
    try {
      const img = await loadImage(icon)
      ctx.save()
      ctx.beginPath()
      ctx.arc(x, y, r * 0.84, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, x - r * 0.84, y - r * 0.84, r * 1.68, r * 1.68)
      ctx.restore()
    } catch {
      /* icon unavailable */
    }
  }

  const slot = token.abilitySlot ?? token.slot
  if (slot) {
    const bx = x + r * 0.62
    const by = y + r * 0.62
    ctx.beginPath()
    ctx.arc(bx, by, r * 0.46, 0, Math.PI * 2)
    ctx.fillStyle = '#0c0e11'
    ctx.fill()
    ctx.lineWidth = r * 0.09
    ctx.strokeStyle = color
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = `600 ${r * 0.56}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(slot, bx, by)
  }
}

async function drawTacticalProjection(
  ctx: CanvasRenderingContext2D,
  token: BoardToken,
  size: Size,
  mapScale: MapScale,
) {
  const config = getAbilityShapeForToken(token)
  const min = Math.min(size.x, size.y)
  const scale = clamp(token.scaleMultiplier ?? 1, 0.3, 6)
  const ax = (token.xPercent ?? token.pos.x) * size.x
  const ay = (token.yPercent ?? token.pos.y) * size.y
  const rotation = ((token.rotationDeg ?? token.rotation ?? 0) * Math.PI) / 180
  const color = token.color
  const meter = (value: number) => metersToPixels(value, size, mapScale) * scale
  const strokeWidth = Math.max(min * 0.0028, 1.5)
  const iconR = Math.min(
    clamp(min * ABILITY_ICON_SCALE, 6, 22),
    min * AGENT_TOKEN_SCALE * 0.9,
  )

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = strokeWidth

  if (config.shape === 'smoke' || config.shape === 'zone') {
    const r =
      config.shape === 'smoke' && config.smokeIconRatio
        ? Math.max(
            min * AGENT_TOKEN_SCALE * config.smokeIconRatio * scale,
            min * 0.012,
          )
        : Math.max(meter(config.radiusMeters ?? 4.5), min * 0.012)
    ctx.beginPath()
    ctx.arc(ax, ay, r, 0, Math.PI * 2)
    ctx.globalAlpha = config.shape === 'zone' ? 0.14 : 0.3
    ctx.fill()
    ctx.globalAlpha = 1
    if (config.shape === 'zone') {
      ctx.setLineDash([r * 0.13, r * 0.1])
    }
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
    await drawProjectionIcon(ctx, token, ax, ay, iconR, color)
    return
  }

  if (config.shape === 'wall') {
    const lengthScale = clamp(token.scaleMultiplier ?? 1, 0.3, 12)
    const widthScale = clamp(token.widthMultiplier ?? 1, 0.2, 15)
    const length = Math.max(
      metersToPixels(config.lengthMeters ?? 9, size, mapScale) * lengthScale,
      min * 0.025,
    )
    const thickness = Math.max(
      metersToPixels(config.widthMeters ?? 0.9, size, mapScale) * widthScale,
      min * 0.012,
    )
    ctx.save()
    ctx.translate(ax, ay)
    ctx.rotate(rotation)
    ctx.globalAlpha = 0.34
    ctx.beginPath()
    ctx.rect(-length / 2, -thickness / 2, length, thickness)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
    ctx.restore()
    ctx.restore()
    await drawProjectionIcon(
      ctx,
      token,
      ax,
      ay,
      Math.min(iconR, thickness * 0.9),
      color,
    )
    return
  }

  if (config.shape === 'cone') {
    const length = Math.max(meter(config.lengthMeters ?? 12), min * 0.03)
    const half = (clamp(config.angleDeg ?? 56, 6, 120) * Math.PI) / 360
    ctx.save()
    ctx.translate(ax, ay)
    ctx.rotate(rotation)
    ctx.globalAlpha = 0.22
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(length * Math.cos(-half), length * Math.sin(-half))
    ctx.arc(0, 0, length, -half, half)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
    ctx.restore()
    ctx.restore()
    await drawProjectionIcon(
      ctx,
      token,
      ax + Math.cos(rotation) * length * 0.55,
      ay + Math.sin(rotation) * length * 0.55,
      iconR,
      color,
    )
    return
  }

  const ring = meter(config.ringMeters ?? 0)
  const nodeR = Math.min(
    Math.max(min * ABILITY_NODE_SCALE, 6),
    min * AGENT_TOKEN_SCALE * 0.9,
  )
  if (ring > 0) {
    ctx.globalAlpha = 0.75
    ctx.beginPath()
    ctx.arc(ax, ay, ring, 0, Math.PI * 2)
    ctx.setLineDash([ring * 0.08, ring * 0.07])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }
  ctx.restore()
  await drawProjectionIcon(ctx, token, ax, ay, nodeR, color)
}

async function drawAbilityIcon(
  ctx: CanvasRenderingContext2D,
  token: BoardToken,
  size: Size,
) {
  const min = Math.min(size.x, size.y)
  const r = min * ABILITY_RADIUS
  const ax = token.pos.x * size.x
  const ay = token.pos.y * size.y

  ctx.beginPath()
  ctx.arc(ax, ay, r, 0, Math.PI * 2)
  ctx.fillStyle = '#0c0e11'
  ctx.fill()
  ctx.lineWidth = Math.max(2, r * 0.18)
  ctx.strokeStyle = token.color
  ctx.stroke()

  if (token.image) {
    try {
      const img = await loadImage(token.image)
      ctx.save()
      ctx.beginPath()
      ctx.arc(ax, ay, r * 0.82, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, ax - r * 0.82, ay - r * 0.82, r * 1.64, r * 1.64)
      ctx.restore()
    } catch {
      /* icon unavailable */
    }
  }

  if (token.slot) {
    const bx = ax + r * 0.55
    const by = ay + r * 0.55
    ctx.beginPath()
    ctx.arc(bx, by, r * 0.42, 0, Math.PI * 2)
    ctx.fillStyle = '#0c0e11'
    ctx.fill()
    ctx.lineWidth = r * 0.08
    ctx.strokeStyle = token.color
    ctx.stroke()
    ctx.fillStyle = token.color
    ctx.font = `600 ${r * 0.5}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(token.slot, bx, by)
  }
}

async function drawToken(
  ctx: CanvasRenderingContext2D,
  token: BoardToken,
  size: Size,
  base: number,
  mapScale: MapScale,
) {
  if (token.kind === 'ability') {
    if (token.abilityShape || token.abilityUuid) {
      await drawTacticalProjection(ctx, token, size, mapScale)
      return
    }
    if (token.image) {
      await drawAbilityIcon(ctx, token, size)
      return
    }
    if (token.shape) {
      drawAbilityShape(ctx, token, size, Math.min(size.x, size.y))
      return
    }
    return
  }

  const r =
    token.kind === 'agent'
      ? base * (AGENT_TOKEN_SCALE / TOKEN_SCALE)
      : token.kind === 'marker'
        ? base * (MARKER_TOKEN_SCALE / TOKEN_SCALE)
        : base
  const ax = token.pos.x * size.x
  const ay = token.pos.y * size.y

  if (token.kind === 'marker') {
    if (token.markerType) {
      drawMarkerGlyph(ctx, token.markerType, token.color, ax, ay, r)
    } else {
      ctx.beginPath()
      ctx.moveTo(ax, ay - r * 0.55)
      ctx.lineTo(ax + r * 0.55, ay)
      ctx.lineTo(ax, ay + r * 0.55)
      ctx.lineTo(ax - r * 0.55, ay)
      ctx.closePath()
      ctx.fillStyle = token.color
      ctx.fill()
    }
    return
  }

  ctx.beginPath()
  ctx.arc(ax, ay, r, 0, Math.PI * 2)
  ctx.fillStyle = '#0c0e11'
  ctx.fill()
  ctx.lineWidth = r * 0.14
  ctx.strokeStyle =
    token.kind === 'agent' ? SIDE_HEX[token.side ?? 'ataque'] : token.color
  ctx.stroke()

  if (token.kind === 'agent' && token.image) {
    try {
      const img = await loadImage(token.image)
      ctx.save()
      ctx.beginPath()
      ctx.arc(ax, ay, r * 0.84, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, ax - r * 1.5, ay - r * 0.9, r * 3, r * 4)
      ctx.restore()
    } catch {
      /* face unavailable */
    }
  } else {
    ctx.fillStyle =
      token.kind === 'agent' ? SIDE_HEX[token.side ?? 'ataque'] : token.color
    ctx.font = `600 ${r}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(token.label.slice(0, 2).toUpperCase(), ax, ay)
  }
}

function drawMarkerGlyph(
  ctx: CanvasRenderingContext2D,
  type: MarkerType,
  color: string,
  x: number,
  y: number,
  r: number,
) {
  const k = r / 24

  if (type === 'spike') {
    ctx.beginPath()
    ctx.moveTo(x, y - r * 0.55)
    ctx.lineTo(x + r * 0.55, y)
    ctx.lineTo(x, y + r * 0.55)
    ctx.lineTo(x - r * 0.55, y)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    return
  }

  if (type === 'caution') {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x, y - 21 * k)
    ctx.lineTo(x + 21 * k, y + 15 * k)
    ctx.lineTo(x - 21 * k, y + 15 * k)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.lineWidth = 2 * k
    ctx.strokeStyle = '#0c0e11'
    ctx.stroke()
    ctx.clip()
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x - 4 * k, y - 7 * k, 8 * k, 14 * k)
    ctx.beginPath()
    ctx.arc(x, y + 11 * k, 4 * k, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    return
  }

  if (type === 'watching') {
    ctx.lineWidth = 5 * k
    ctx.strokeStyle = color
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(x - 19 * k, y)
    ctx.bezierCurveTo(
      x - 19 * k,
      y - 13 * k,
      x + 19 * k,
      y - 13 * k,
      x + 19 * k,
      y,
    )
    ctx.bezierCurveTo(
      x + 19 * k,
      y + 13 * k,
      x - 19 * k,
      y + 13 * k,
      x - 19 * k,
      y,
    )
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, 7 * k, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    return
  }

  if (type === 'support') {
    ctx.lineWidth = 5 * k
    ctx.lineCap = 'round'
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(x - 10 * k, y - 20 * k)
    ctx.lineTo(x - 10 * k, y + 20 * k)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 10 * k, y - 18 * k)
    ctx.lineTo(x + 18 * k, y - 8 * k)
    ctx.lineTo(x - 10 * k, y + 2 * k)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    return
  }

  if (type === 'dead') {
    ctx.save()
    ctx.lineCap = 'round'
    const len = 13 * k
    ctx.strokeStyle = '#0c0e11'
    ctx.lineWidth = 10 * k
    ctx.beginPath()
    ctx.moveTo(x - len, y - len)
    ctx.lineTo(x + len, y + len)
    ctx.moveTo(x + len, y - len)
    ctx.lineTo(x - len, y + len)
    ctx.stroke()
    ctx.strokeStyle = color
    ctx.lineWidth = 5.5 * k
    ctx.beginPath()
    ctx.moveTo(x - len, y - len)
    ctx.lineTo(x + len, y + len)
    ctx.moveTo(x + len, y - len)
    ctx.lineTo(x - len, y + len)
    ctx.stroke()
    ctx.restore()
    return
  }

  if (type === 'anchor') {
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = 4.5 * k
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.arc(x, y - 15 * k, 4 * k, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y - 11 * k)
    ctx.lineTo(x, y + 16 * k)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 9 * k, y - 7 * k)
    ctx.lineTo(x + 9 * k, y - 7 * k)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 13 * k, y + 5 * k)
    ctx.bezierCurveTo(
      x - 13 * k,
      y + 14 * k,
      x - 7 * k,
      y + 18 * k,
      x,
      y + 18 * k,
    )
    ctx.bezierCurveTo(
      x + 7 * k,
      y + 18 * k,
      x + 13 * k,
      y + 14 * k,
      x + 13 * k,
      y + 5 * k,
    )
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 17 * k, y + 8 * k)
    ctx.lineTo(x - 13 * k, y + 5 * k)
    ctx.lineTo(x - 10 * k, y + 9 * k)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x + 17 * k, y + 8 * k)
    ctx.lineTo(x + 13 * k, y + 5 * k)
    ctx.lineTo(x + 10 * k, y + 9 * k)
    ctx.stroke()
    ctx.restore()
    return
  }

  ctx.lineWidth = 5 * k
  ctx.strokeStyle = color
  ctx.beginPath()
  ctx.arc(x, y, 18 * k, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 4.5 * k
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y - 11 * k)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + 9 * k, y)
  ctx.stroke()
}

type RenderArgs = {
  imageUrl: string
  mapName: string
  content: BoardContent
}

type FrameArgs = {
  imageUrl: string
  mapName: string
  tokens: BoardToken[]
  strokes: BoardStroke[]
  rotated: boolean
  maxDim: number
}

async function renderFrame({
  imageUrl,
  mapName,
  tokens,
  strokes,
  rotated,
  maxDim,
}: FrameArgs): Promise<HTMLCanvasElement> {
  const map = await loadImage(imageUrl)
  const mapScale = await getMapScale(mapName)
  const size: Size = { x: map.naturalWidth, y: map.naturalHeight }
  const scale = Math.min(1, maxDim / Math.max(size.x, size.y))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(size.x * scale))
  canvas.height = Math.max(1, Math.round(size.y * scale))

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas no disponible')

  ctx.scale(scale, scale)
  ctx.fillStyle = '#0c0e11'
  ctx.fillRect(0, 0, size.x, size.y)
  ctx.save()
  if (rotated) {
    ctx.translate(size.x, size.y)
    ctx.rotate(Math.PI)
  }
  ctx.drawImage(map, 0, 0, size.x, size.y)
  ctx.restore()

  const min = Math.min(size.x, size.y)
  const siteLabels = getSiteLabels(mapName)
  if (siteLabels.length > 0) {
    const fontSize = min * 0.026
    ctx.font = `800 ${fontSize}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = fontSize * 0.18
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)'
    ctx.fillStyle = '#ffffff'
    for (const site of siteLabels) {
      const px = (rotated ? 1 - site.x : site.x) * size.x
      const py = (rotated ? 1 - site.y : site.y) * size.y
      ctx.strokeText(site.label, px, py)
      ctx.fillText(site.label, px, py)
    }
  }

  for (const stroke of strokes) drawStroke(ctx, stroke, size, min)

  const base = min * TOKEN_SCALE
  for (const token of tokens) {
    await drawToken(ctx, token, size, base, mapScale)
  }

  return canvas
}

export async function renderBoardPng({
  imageUrl,
  mapName,
  content,
}: RenderArgs) {
  const step = activeStep(content)
  const canvas = await renderFrame({
    imageUrl,
    mapName,
    tokens: tokensOf(step),
    strokes: step.drawings,
    rotated: content.rotated,
    maxDim: 2600,
  })

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('No se pudo exportar el PNG'))
    }, 'image/png')
  })
}

export function buildBoardJson(mapName: string, content: BoardContent) {
  return JSON.stringify(
    {
      app: 'valopedia',
      version: 1,
      map: mapName,
      exportedAt: new Date().toISOString(),
      content,
    },
    null,
    2,
  )
}

export function buildStepJson(
  mapName: string,
  tokens: BoardToken[],
  strokes: BoardStroke[],
  rotated: boolean,
) {
  return JSON.stringify(
    {
      app: 'valopedia',
      version: 1,
      map: mapName,
      exportedAt: new Date().toISOString(),
      content: { tokens, strokes, rotated },
    },
    null,
    2,
  )
}

export type VideoProgress = {
  phase: 'preparing' | 'recording'
  stepIndex: number
  stepCount: number
}

export type VideoSettings = {
  fps: number
  maxDim: number
  bitrate: number
}

export type SequenceVideoOptions = {
  imageUrl: string
  mapName: string
  content: BoardContent
  fps?: number
  maxDim?: number
  bitrate?: number
  pauseMs?: number
  transitionMs?: number
  onProgress?: (info: VideoProgress) => void
  shouldCancel?: () => boolean
}

const VIDEO_FPS = 30
const VIDEO_MAX_DIM = 1280
const VIDEO_PAUSE_MS = 1300
const VIDEO_TRANSITION_MS = 850
const VIDEO_BITRATE = 5_000_000

function pickVideoMimeType(): string {
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ]
  for (const candidate of candidates) {
    if (MediaRecorder.isTypeSupported(candidate)) return candidate
  }
  return ''
}

export async function renderSequenceVideo(
  options: SequenceVideoOptions,
): Promise<{ blob: Blob; extension: string } | null> {
  const {
    imageUrl,
    mapName,
    content,
    fps = VIDEO_FPS,
    maxDim = VIDEO_MAX_DIM,
    bitrate = VIDEO_BITRATE,
    pauseMs = VIDEO_PAUSE_MS,
    transitionMs = VIDEO_TRANSITION_MS,
    onProgress,
    shouldCancel,
  } = options

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('La grabación de video no está soportada en este navegador')
  }
  const mimeType = pickVideoMimeType()
  if (!mimeType) {
    throw new Error('La grabación de video no está soportada en este navegador')
  }

  const steps = content.steps
  const stepCount = steps.length
  if (stepCount === 0) throw new Error('Sin pasos para exportar')

  onProgress?.({ phase: 'preparing', stepIndex: 0, stepCount })

  const stepCanvases: HTMLCanvasElement[] = []
  for (const step of steps) {
    if (shouldCancel?.()) return null
    stepCanvases.push(
      await renderFrame({
        imageUrl,
        mapName,
        tokens: tokensOf(step),
        strokes: step.drawings,
        rotated: content.rotated,
        maxDim,
      }),
    )
  }

  type Frame = {
    canvas: HTMLCanvasElement
    durationMs: number
    stepIndex: number
  }
  const frames: Frame[] = []
  for (let i = 0; i < stepCount; i++) {
    frames.push({ canvas: stepCanvases[i], durationMs: pauseMs, stepIndex: i })
    if (i < stepCount - 1) {
      const fromTokens = tokensOf(steps[i])
      const toTokens = tokensOf(steps[i + 1])
      const frameCount = Math.max(2, Math.round(transitionMs / (1000 / fps)))
      const perFrame = transitionMs / frameCount
      const targetDrawings = steps[i + 1].drawings
      for (let j = 1; j <= frameCount; j++) {
        if (shouldCancel?.()) return null
        const t = j / frameCount
        const tokens = interpolateTokens(fromTokens, toTokens, t)
        const canvas = await renderFrame({
          imageUrl,
          mapName,
          tokens,
          strokes: targetDrawings,
          rotated: content.rotated,
          maxDim,
        })
        frames.push({ canvas, durationMs: perFrame, stepIndex: i + 1 })
      }
    }
  }

  if (shouldCancel?.()) return null

  const width = frames[0].canvas.width
  const height = frames[0].canvas.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas no disponible')
  const canvasCtx: CanvasRenderingContext2D = ctx

  const stream = canvas.captureStream(fps)
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: bitrate,
  })
  const chunks: Blob[] = []

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data)
  }

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve()
  })

  const totalMs = frames.reduce((sum, frame) => sum + frame.durationMs, 0)
  const cumulative: number[] = []
  let acc = 0
  for (const frame of frames) {
    acc += frame.durationMs
    cumulative.push(acc)
  }

  function frameIndexAt(elapsed: number) {
    for (let i = 0; i < cumulative.length; i++) {
      if (elapsed < cumulative[i]) return i
    }
    return frames.length - 1
  }

  let currentIndex = -1

  canvasCtx.drawImage(frames[0].canvas, 0, 0)
  recorder.start(250)

  await new Promise<void>((resolve) => {
    const startTime = performance.now()

    function tick(now: number) {
      if (shouldCancel?.()) {
        recorder.stop()
        resolve()
        return
      }
      const elapsed = now - startTime
      const index = frameIndexAt(elapsed)
      if (index !== currentIndex) {
        currentIndex = index
        const frame = frames[Math.min(index, frames.length - 1)]
        canvasCtx.drawImage(frame.canvas, 0, 0)
        onProgress?.({
          phase: 'recording',
          stepIndex: frame.stepIndex,
          stepCount,
        })
      }
      if (elapsed >= totalMs) {
        recorder.stop()
        resolve()
        return
      }
      requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  })

  await stopped
  stream.getTracks().forEach((track) => track.stop())

  if (shouldCancel?.()) return null

  const extension = mimeType.includes('mp4') ? 'mp4' : 'webm'
  const blob = new Blob(chunks, { type: mimeType.split(';')[0] })
  return { blob, extension }
}

export function parseBoardJson(
  text: string,
): { mapName: string | null; content: BoardContent } | null {
  try {
    const parsed: unknown = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object') return null
    const record = parsed as Record<string, unknown>
    const raw = record.content ?? parsed
    if (!raw || typeof raw !== 'object') return null
    const content = raw as Record<string, unknown>
    const hasSteps = Array.isArray(content.steps)
    const hasLegacy =
      Array.isArray(content.tokens) && Array.isArray(content.strokes)
    if (!hasSteps && !hasLegacy) {
      return null
    }
    return {
      mapName: typeof record.map === 'string' ? record.map : null,
      content: sanitizeContent(normalizeContent(content)),
    }
  } catch {
    return null
  }
}

export function exportFilename(mapName: string, extension: string) {
  const slug =
    mapName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tablero'
  const stamp = new Date().toISOString().slice(0, 10)
  return `valopedia-${slug}-${stamp}.${extension}`
}
