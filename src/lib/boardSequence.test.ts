import { describe, expect, it } from 'vitest'
import type { BoardToken } from '../types/board'
import {
  createEmptyContent,
  normalizeContent,
  stepFromTokens,
  tokensOf,
} from './boardSequence'

function token(overrides: Partial<BoardToken>): BoardToken {
  return {
    id: 't1',
    kind: 'agent',
    label: 'Jett',
    pos: { x: 0.5, y: 0.5 },
    rotation: 0,
    color: '#ffffff',
    ...overrides,
  }
}

describe('boardSequence', () => {
  it('tokensOf concatena agentes, habilidades y marcadores', () => {
    const step = {
      id: 'p1',
      name: 'Paso 1',
      agents: [token({ id: 'a', kind: 'agent' })],
      abilities: [token({ id: 'b', kind: 'ability' })],
      markers: [token({ id: 'c', kind: 'marker' })],
      drawings: [],
    }
    expect(tokensOf(step).map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
  })

  it('stepFromTokens reparte por tipo', () => {
    const step = {
      id: 'p1',
      name: 'Paso 1',
      agents: [],
      abilities: [],
      markers: [],
      drawings: [],
    }
    const result = stepFromTokens(step, [
      token({ id: 'a', kind: 'agent' }),
      token({ id: 'b', kind: 'ability' }),
      token({ id: 'c', kind: 'marker' }),
      token({ id: 'd', kind: 'marker' }),
    ])
    expect(result.agents).toHaveLength(1)
    expect(result.abilities).toHaveLength(1)
    expect(result.markers.map((entry) => entry.id)).toEqual(['c', 'd'])
  })

  it('createEmptyContent devuelve un paso vacío sin rotar', () => {
    const content = createEmptyContent()
    expect(content.steps).toHaveLength(1)
    expect(content.activeStepIndex).toBe(0)
    expect(content.rotated).toBe(false)
    expect(tokensOf(content.steps[0])).toEqual([])
  })

  it('normalizeContent devuelve vacío ante datos inválidos', () => {
    expect(normalizeContent(null).steps).toHaveLength(1)
    expect(normalizeContent('basura').activeStepIndex).toBe(0)
  })

  it('normalizeContent migra el formato legacy (tokens/strokes)', () => {
    const content = normalizeContent({
      tokens: [token({ id: 'a', kind: 'agent' })],
      strokes: [],
      rotated: true,
    })
    expect(content.rotated).toBe(true)
    expect(content.steps).toHaveLength(1)
    expect(content.steps[0].agents).toHaveLength(1)
  })

  it('normalizeContent acota activeStepIndex al rango válido', () => {
    const content = normalizeContent({
      steps: [{ name: 'A' }, { name: 'B' }],
      activeStepIndex: 99,
    })
    expect(content.steps).toHaveLength(2)
    expect(content.activeStepIndex).toBe(1)
  })
})
