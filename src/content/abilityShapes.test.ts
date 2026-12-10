import { describe, expect, it } from 'vitest'
import {
  abilityUuidFor,
  getAbilityShapeConfig,
  getAbilityShapeForToken,
  metersToPixels,
} from './abilityShapes'
import { DEFAULT_MAP_SCALE } from '../lib/valorantMaps'

describe('abilityUuidFor', () => {
  it('compone slug del agente y slot', () => {
    expect(abilityUuidFor('Killjoy', 'C')).toBe('killjoy:C')
  })

  it('quita acentos y espacios', () => {
    expect(abilityUuidFor('Bréach', 'Q')).toBe('breach:Q')
  })
})

describe('getAbilityShapeConfig', () => {
  it('usa la forma conocida para un agente y slot', () => {
    expect(getAbilityShapeConfig('Jett', 'E').shape).toBe('smoke')
    expect(getAbilityShapeConfig('Jett', 'C').shape).toBe('marker')
  })

  it('cae a marcador para combinaciones desconocidas', () => {
    expect(getAbilityShapeConfig('AgenteInexistente', 'X').shape).toBe('marker')
  })

  it('resuelve ratios relativos sobre la base de la categoría', () => {
    const neonWall = getAbilityShapeConfig('Neon', 'E')
    expect(neonWall.lengthMeters).toBeCloseTo(12)
    expect(neonWall.widthMeters).toBeCloseTo(0.7)
  })
})

describe('getAbilityShapeForToken', () => {
  it('prioriza abilityUuid', () => {
    expect(getAbilityShapeForToken({ abilityUuid: 'jett:E' }).shape).toBe(
      'smoke',
    )
  })

  it('respeta abilityShape si no hay uuid conocido', () => {
    expect(getAbilityShapeForToken({ abilityShape: 'cone' }).shape).toBe('cone')
  })

  it('usa la base de la categoría para tokens sin overrides', () => {
    const cone = getAbilityShapeForToken({ abilityShape: 'cone' })
    expect(cone.lengthMeters).toBe(12)
    expect(cone.angleDeg).toBe(56)
  })

  it('aplica los ratios de la habilidad conocida', () => {
    const viperSmoke = getAbilityShapeForToken({ abilityUuid: 'viper:X' })
    expect(viperSmoke.radiusMeters).toBeCloseTo(7)
  })
})

describe('metersToPixels', () => {
  it('crece con el tamaño del mapa', () => {
    const size = { x: 1000, y: 1000 }
    const small = metersToPixels(1, size, DEFAULT_MAP_SCALE)
    const big = metersToPixels(2, size, DEFAULT_MAP_SCALE)
    expect(small).toBeGreaterThan(0)
    expect(big).toBeCloseTo(small * 2)
  })
})
