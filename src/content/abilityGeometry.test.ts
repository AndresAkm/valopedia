import { describe, expect, it } from 'vitest'
import {
  ABILITY_CATEGORY_BASE,
  ABILITY_LENGTH_LIMITS,
  ABILITY_WIDTH_LIMITS,
  REFERENCE_MAP_SIZE,
  measureAbility,
  metersToPixels,
  pixelsPerMeter,
  referencePixelsPerMeter,
  resolveAbilityDimensions,
} from './abilityGeometry'
import { DEFAULT_MAP_SCALE } from '../lib/valorantMaps'

const referenceSize = REFERENCE_MAP_SIZE

describe('ABILITY_CATEGORY_BASE', () => {
  it('define una base por cada categoría', () => {
    expect(Object.keys(ABILITY_CATEGORY_BASE).sort()).toEqual([
      'cone',
      'marker',
      'smoke',
      'wall',
      'zone',
    ])
    expect(ABILITY_CATEGORY_BASE.wall).toEqual({
      lengthMeters: 9,
      widthMeters: 0.9,
    })
  })
})

describe('resolveAbilityDimensions', () => {
  it('aplica los ratios relativos sobre la base de la categoría', () => {
    const zone = resolveAbilityDimensions('zone', { radiusRatio: 0.8 })
    expect(zone.radiusMeters).toBeCloseTo(4)

    const wall = resolveAbilityDimensions('wall', {
      lengthRatio: 1.3333,
      widthRatio: 0.7778,
    })
    expect(wall.lengthMeters).toBeCloseTo(12)
    expect(wall.widthMeters).toBeCloseTo(0.7)
  })

  it('mantiene el ángulo base salvo override', () => {
    expect(resolveAbilityDimensions('cone').angleDeg).toBe(56)
    expect(resolveAbilityDimensions('cone', { angleDeg: 30 }).angleDeg).toBe(
      30,
    )
  })

  it('no inventa dimensiones para categorías sin ese eje', () => {
    const marker = resolveAbilityDimensions('marker')
    expect(marker.radiusMeters).toBeUndefined()
    expect(marker.lengthMeters).toBeUndefined()
    expect(marker.ringMeters).toBe(0)
  })
})

describe('referencePixelsPerMeter', () => {
  it('deriva los píxeles por metro del mapa de referencia', () => {
    expect(referencePixelsPerMeter()).toBeCloseTo(
      pixelsPerMeter(referenceSize, DEFAULT_MAP_SCALE),
    )
    expect(referencePixelsPerMeter()).toBeGreaterThan(0)
  })

  it('metersToPixels es proporcional a los metros', () => {
    const one = metersToPixels(1, referenceSize, DEFAULT_MAP_SCALE)
    const two = metersToPixels(2, referenceSize, DEFAULT_MAP_SCALE)
    expect(two).toBeCloseTo(one * 2)
  })
})

describe('measureAbility', () => {
  it('escala el humo con scaleMultiplier sobre la base', () => {
    const config = { shape: 'smoke' as const, radiusMeters: 4.5 }
    const base = measureAbility(config, referenceSize, DEFAULT_MAP_SCALE)
    const doubled = measureAbility(config, referenceSize, DEFAULT_MAP_SCALE, {
      scaleMultiplier: 2,
    })
    expect(doubled.baseRadius).toBeCloseTo(base.baseRadius)
    expect(doubled.radius).toBeCloseTo(base.radius * 2)
  })

  it('trata largo y ancho del muro como ejes independientes', () => {
    const config = {
      shape: 'wall' as const,
      lengthMeters: 9,
      widthMeters: 0.9,
    }
    const metrics = measureAbility(config, referenceSize, DEFAULT_MAP_SCALE, {
      scaleMultiplier: 2,
    })
    expect(metrics.lengthScale).toBe(2)
    expect(metrics.widthScale).toBe(1)
    expect(metrics.length).toBeCloseTo(metrics.baseLength * 2)
    expect(metrics.width).toBeGreaterThan(0)
  })

  it('respeta los límites por eje', () => {
    const wall = {
      shape: 'wall' as const,
      lengthMeters: 9,
      widthMeters: 0.9,
    }
    const metrics = measureAbility(wall, referenceSize, DEFAULT_MAP_SCALE, {
      scaleMultiplier: 999,
      widthMultiplier: 999,
    })
    expect(metrics.lengthScale).toBe(ABILITY_LENGTH_LIMITS.max)
    expect(metrics.widthScale).toBe(ABILITY_WIDTH_LIMITS.max)
  })

  it('acota el ángulo del cono', () => {
    const metrics = measureAbility(
      { shape: 'cone', lengthMeters: 12, angleDeg: 400 },
      referenceSize,
      DEFAULT_MAP_SCALE,
    )
    expect(metrics.angleDeg).toBe(120)
  })

  it('escala el anillo del marcador con scaleMultiplier', () => {
    const metrics = measureAbility(
      { shape: 'marker', ringMeters: 5 },
      referenceSize,
      DEFAULT_MAP_SCALE,
      { scaleMultiplier: 1.5 },
    )
    expect(metrics.ring).toBeCloseTo(metrics.baseRing * 1.5)
  })
})
