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
