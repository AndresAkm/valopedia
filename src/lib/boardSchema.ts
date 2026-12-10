import { z } from 'zod'
import type {
  BoardContent,
  BoardStroke,
  BoardToken,
  StrategyStep,
} from '../types/board'

const SAFE_URL = /^(?:https:\/\/|\/|\.\/|data:image\/|blob:)/i

function safeUrl(value: string | undefined): string | undefined {
  if (!value) return undefined
  return SAFE_URL.test(value) ? value : undefined
}

function clamp01(value: number | undefined): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return value
  return Math.min(1, Math.max(0, value))
}

const vec2Schema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
})

const tokenShapeSchema = z.object({
  type: z.enum(['circle', 'line', 'cone', 'rect']),
  size: z.number().finite(),
  rotation: z.number().finite(),
})

const tokenSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(['agent', 'ability', 'marker']),
    label: z.string(),
    pos: vec2Schema,
    rotation: z.number().finite(),
    color: z.string(),
    image: z.string().optional(),
    displayIcon: z.string().optional(),
    shape: tokenShapeSchema.optional(),
    abilityShape: z
      .enum(['smoke', 'wall', 'zone', 'cone', 'marker'])
      .optional(),
    scaleMultiplier: z.number().finite().optional(),
    widthMultiplier: z.number().finite().optional(),
    xPercent: z.number().finite().optional(),
    yPercent: z.number().finite().optional(),
    rotationDeg: z.number().finite().optional(),
    fillOpacity: z.number().finite().optional(),
  })
  .passthrough()

const strokeSchema = z
  .object({
    id: z.string().min(1),
    tool: z.enum(['pencil', 'arrow', 'line']),
    color: z.string(),
    width: z.number().finite(),
    points: z.array(vec2Schema).min(1),
  })
  .passthrough()

function sanitizeToken(value: unknown): BoardToken | null {
  const parsed = tokenSchema.safeParse(value)
  if (!parsed.success) return null
  const token = { ...parsed.data } as unknown as BoardToken
  token.image = safeUrl(parsed.data.image)
  token.displayIcon = safeUrl(parsed.data.displayIcon)
  token.xPercent = clamp01(parsed.data.xPercent)
  token.yPercent = clamp01(parsed.data.yPercent)
  return token
}

function sanitizeStroke(value: unknown): BoardStroke | null {
  const parsed = strokeSchema.safeParse(value)
  if (!parsed.success) return null
  return { ...parsed.data } as unknown as BoardStroke
}

function mapTokens(values: unknown): BoardToken[] {
  if (!Array.isArray(values)) return []
  return values
    .map(sanitizeToken)
    .filter((token): token is BoardToken => token !== null)
}

function mapStrokes(values: unknown): BoardStroke[] {
  if (!Array.isArray(values)) return []
  return values
    .map(sanitizeStroke)
    .filter((stroke): stroke is BoardStroke => stroke !== null)
}

function sanitizeStep(step: StrategyStep): StrategyStep {
  return {
    id: step.id,
    name: step.name,
    tag: typeof step.tag === 'string' ? step.tag : undefined,
    agents: mapTokens(step.agents),
    abilities: mapTokens(step.abilities),
    markers: mapTokens(step.markers),
    drawings: mapStrokes(step.drawings),
  }
}

export function sanitizeContent(content: BoardContent): BoardContent {
  return {
    steps: content.steps.map(sanitizeStep),
    activeStepIndex: content.activeStepIndex,
    rotated: content.rotated,
    mode: content.mode === 'free' ? 'free' : 'strict',
  }
}
