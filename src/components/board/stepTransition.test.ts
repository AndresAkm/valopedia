import { describe, expect, it } from 'vitest'
import type { BoardToken } from '../../types/board'
import { easeInOutCubic, interpolateTokens } from './stepTransition'

function token(overrides: Partial<BoardToken>): BoardToken {
  return {
    id: 't1',
    kind: 'agent',
    label: 'Jett',
    pos: { x: 0, y: 0 },
    rotation: 0,
    color: '#ffffff',
    ...overrides,
  }
}

describe('easeInOutCubic', () => {
  it('acota los extremos', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5)
  })
})

describe('interpolateTokens', () => {
  it('en t=1 toma la posición destino', () => {
    const from = [token({ id: 'a', pos: { x: 0, y: 0 } })]
    const to = [token({ id: 'a', pos: { x: 1, y: 1 } })]
    const result = interpolateTokens(from, to, 1)
    expect(result[0].pos).toEqual({ x: 1, y: 1 })
  })

  it('en t=0 conserva la posición origen', () => {
    const from = [token({ id: 'a', pos: { x: 0.2, y: 0.3 } })]
    const to = [token({ id: 'a', pos: { x: 1, y: 1 } })]
    const result = interpolateTokens(from, to, 0)
    expect(result[0].pos).toEqual({ x: 0.2, y: 0.3 })
  })

  it('interpola la rotación por el camino angular corto', () => {
    const from = [token({ id: 'a', kind: 'ability', rotation: 350 })]
    const to = [token({ id: 'a', kind: 'ability', rotation: 10 })]
    const result = interpolateTokens(from, to, 0.5)
    expect(result[0].rotation).toBeCloseTo(360)
  })

  it('los tokens que aparecen arrancan con opacidad creciente', () => {
    const result = interpolateTokens([], [token({ id: 'new' })], 0.4)
    expect(result).toHaveLength(1)
    expect(result[0].opacity).toBeCloseTo(0.4)
  })

  it('los tokens que desaparecen conservan sus datos y bajan opacidad', () => {
    const result = interpolateTokens([token({ id: 'old' })], [], 0.7)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('old')
    expect(result[0].opacity).toBeCloseTo(0.3)
    expect(result[0].pos).toEqual({ x: 0, y: 0 })
  })
})
