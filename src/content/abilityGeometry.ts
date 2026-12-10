import type { MapScale } from '../lib/valorantMaps'
import { DEFAULT_MAP_SCALE } from '../lib/valorantMaps'
import type { TacticalShapeType } from '../types/board'
import { AGENT_TOKEN_SCALE } from './boardAssets'

export interface MapSize {
  x: number
  y: number
}

export const REFERENCE_MAP_SIZE: MapSize = { x: 2261, y: 1644 }

export const ABILITY_SCALE_LIMITS = { min: 0.3, max: 6 } as const
export const ABILITY_LENGTH_LIMITS = { min: 0.3, max: 12 } as const
export const ABILITY_WIDTH_LIMITS = { min: 0.2, max: 15 } as const
export const CONE_ANGLE_LIMITS = { min: 6, max: 120 } as const

export interface AbilityDimensions {
  radiusMeters?: number
  lengthMeters?: number
  widthMeters?: number
  angleDeg?: number
  ringMeters?: number
}

/**
 * Tamaño base de cada categoría táctica, en metros. Calibra aquí el tamaño
 * general de un tipo de habilidad y ajusta casos puntuales con overrides.
 */
export const ABILITY_CATEGORY_BASE: Record<
  TacticalShapeType,
  AbilityDimensions
> = {
  smoke: { radiusMeters: 4.5 },
  wall: { lengthMeters: 9, widthMeters: 0.9 },
  zone: { radiusMeters: 5 },
  cone: { lengthMeters: 12, angleDeg: 56 },
  marker: { ringMeters: 0 },
}

/** Overrides relativos que una habilidad aplica sobre su base de categoría. */
export interface AbilitySizeOverrides {
  radiusRatio?: number
  lengthRatio?: number
  widthRatio?: number
  angleDeg?: number
  ringMeters?: number
}

export function resolveAbilityDimensions(
  shape: TacticalShapeType,
  overrides: AbilitySizeOverrides = {},
): AbilityDimensions {
  const base = ABILITY_CATEGORY_BASE[shape]
  return {
    radiusMeters:
      base.radiusMeters !== undefined
        ? base.radiusMeters * (overrides.radiusRatio ?? 1)
        : undefined,
    lengthMeters:
      base.lengthMeters !== undefined
        ? base.lengthMeters * (overrides.lengthRatio ?? 1)
        : undefined,
    widthMeters:
      base.widthMeters !== undefined
        ? base.widthMeters * (overrides.widthRatio ?? 1)
        : undefined,
    angleDeg:
      base.angleDeg !== undefined
        ? overrides.angleDeg ?? base.angleDeg
        : undefined,
    ringMeters: overrides.ringMeters ?? base.ringMeters,
  }
}

export function metersToPixels(
  meters: number,
  size: MapSize,
  scale: MapScale,
) {
  const perMeterX = 100 * Math.abs(scale.xMultiplier) * size.x
  const perMeterY = 100 * Math.abs(scale.yMultiplier) * size.y
  return meters * ((perMeterX + perMeterY) / 2)
}

export function pixelsPerMeter(size: MapSize, scale: MapScale) {
  return metersToPixels(1, size, scale)
}

/** Píxeles por metro sobre el mapa de referencia (2261x1644). */
export function referencePixelsPerMeter(scale: MapScale = DEFAULT_MAP_SCALE) {
  return pixelsPerMeter(REFERENCE_MAP_SIZE, scale)
}

export interface AbilityMeasurement extends AbilityDimensions {
  shape: TacticalShapeType
  smokeIconRatio?: number
}

export interface AbilityMultipliers {
  scaleMultiplier?: number
  widthMultiplier?: number
}

export interface AbilityMetrics {
  scale: number
  lengthScale: number
  widthScale: number
  angleDeg: number
  baseRadius: number
  baseLength: number
  baseWidth: number
  baseRing: number
  radius: number
  length: number
  width: number
  ring: number
}

const MIN_RADIUS_RATIO = 0.012
const MIN_WALL_LENGTH_RATIO = 0.025
const MIN_WALL_WIDTH_RATIO = 0.012
const MIN_CONE_LENGTH_RATIO = 0.03

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Calcula todas las dimensiones en píxeles de una habilidad a partir de su base
 * de categoría, las dimensiones del mapa y los multiplicadores por instancia.
 */
export function measureAbility(
  config: AbilityMeasurement,
  size: MapSize,
  mapScale: MapScale,
  multipliers: AbilityMultipliers = {},
): AbilityMetrics {
  const minDim = Math.min(size.x, size.y)
  const perMeter = pixelsPerMeter(size, mapScale)
  const scale = clamp(
    multipliers.scaleMultiplier ?? 1,
    ABILITY_SCALE_LIMITS.min,
    ABILITY_SCALE_LIMITS.max,
  )
  const lengthScale = clamp(
    multipliers.scaleMultiplier ?? 1,
    ABILITY_LENGTH_LIMITS.min,
    ABILITY_LENGTH_LIMITS.max,
  )
  const widthScale = clamp(
    multipliers.widthMultiplier ?? 1,
    ABILITY_WIDTH_LIMITS.min,
    ABILITY_WIDTH_LIMITS.max,
  )

  let baseRadius = 0
  let radius = 0
  if (config.shape === 'smoke' && config.smokeIconRatio) {
    baseRadius = minDim * AGENT_TOKEN_SCALE * config.smokeIconRatio
    radius = Math.max(baseRadius * scale, minDim * MIN_RADIUS_RATIO)
  } else if (config.radiusMeters !== undefined) {
    baseRadius = perMeter * config.radiusMeters
    radius = Math.max(baseRadius * scale, minDim * MIN_RADIUS_RATIO)
  }

  let baseLength = 0
  let length = 0
  let baseWidth = 0
  let width = 0
  if (config.shape === 'wall') {
    baseLength = perMeter * (config.lengthMeters ?? 0)
    length = Math.max(baseLength * lengthScale, minDim * MIN_WALL_LENGTH_RATIO)
    baseWidth = perMeter * (config.widthMeters ?? 0)
    width = Math.max(baseWidth * widthScale, minDim * MIN_WALL_WIDTH_RATIO)
  } else if (config.shape === 'cone' && config.lengthMeters !== undefined) {
    baseLength = perMeter * config.lengthMeters
    length = Math.max(baseLength * scale, minDim * MIN_CONE_LENGTH_RATIO)
  }

  const baseRing = perMeter * (config.ringMeters ?? 0)
  const ring = baseRing * scale

  return {
    scale,
    lengthScale,
    widthScale,
    angleDeg: clamp(
      config.angleDeg ?? 56,
      CONE_ANGLE_LIMITS.min,
      CONE_ANGLE_LIMITS.max,
    ),
    baseRadius,
    baseLength,
    baseWidth,
    baseRing,
    radius,
    length,
    width,
    ring,
  }
}
