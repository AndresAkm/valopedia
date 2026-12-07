import type {
  BoardContent,
  BoardStroke,
  BoardToken,
  MarkerType,
} from '../types/board'
import { TOKEN_SCALE } from '../content/boardAssets'

type Size = { x: number; y: number }

const imageCache = new Map<string, Promise<HTMLImageElement>>()

function loadImage(src: string) {
  let pending = imageCache.get(src)
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const img = new window.Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('No se pudo cargar una imagen'))
      img.src = src
    })
    imageCache.set(src, pending)
  }
  return pending
}

const ABILITY_RADIUS = 0.035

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
    ctx.arc(points[0].x * size.x, points[0].y * size.y, width / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  ctx.beginPath()
  points.forEach((point, index) => {
    const x = point.x * size.x
    const y = point.y * size.y
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()

  if (stroke.tool === 'arrow') {
    const a = points[points.length - 2]
    const b = points[points.length - 1]
    const ax = a.x * size.x
    const ay = a.y * size.y
    const bx = b.x * size.x
    const by = b.y * size.y
    const angle = Math.atan2(by - ay, bx - ax)
    const len = Math.max(min * 0.022, width * 3.2)
    const spread = Math.PI / 7
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx - len * Math.cos(angle - spread), by - len * Math.sin(angle - spread))
    ctx.lineTo(bx - len * Math.cos(angle + spread), by - len * Math.sin(angle + spread))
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
) {
  if (token.kind === 'ability' && token.image) {
    await drawAbilityIcon(ctx, token, size)
    return
  }

  if (token.kind === 'ability' && token.shape) {
    drawAbilityShape(ctx, token, size, Math.min(size.x, size.y))
    return
  }

  const r = base * (token.kind === 'marker' ? 0.72 : 1)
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
  ctx.strokeStyle = token.color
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
    ctx.fillStyle = token.color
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
    ctx.bezierCurveTo(x - 19 * k, y - 13 * k, x + 19 * k, y - 13 * k, x + 19 * k, y)
    ctx.bezierCurveTo(x + 19 * k, y + 13 * k, x - 19 * k, y + 13 * k, x - 19 * k, y)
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
  content: BoardContent
}

export async function renderBoardPng({ imageUrl, content }: RenderArgs) {
  const map = await loadImage(imageUrl)
  const size: Size = { x: map.naturalWidth, y: map.naturalHeight }
  const scale = Math.min(1, 2600 / Math.max(size.x, size.y))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(size.x * scale))
  canvas.height = Math.max(1, Math.round(size.y * scale))

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas no disponible')

  ctx.scale(scale, scale)
  ctx.fillStyle = '#0c0e11'
  ctx.fillRect(0, 0, size.x, size.y)
  ctx.drawImage(map, 0, 0, size.x, size.y)

  const min = Math.min(size.x, size.y)
  for (const stroke of content.strokes) drawStroke(ctx, stroke, size, min)

  const base = min * TOKEN_SCALE
  for (const token of content.tokens) await drawToken(ctx, token, size, base)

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
    if (!Array.isArray(content.tokens) || !Array.isArray(content.strokes)) {
      return null
    }
    return {
      mapName: typeof record.map === 'string' ? record.map : null,
      content: {
        tokens: content.tokens as BoardToken[],
        strokes: content.strokes as BoardStroke[],
      },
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
