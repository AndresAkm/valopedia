import { describe, expect, it } from 'vitest'
import type { BoardContent, BoardToken } from '../types/board'
import { invertBoardContent } from './boardOrientation'

function token(overrides: Partial<BoardToken>): BoardToken {
  return {
    id: 't1',
    kind: 'agent',
    label: 'Jett',
    pos: { x: 0.25, y: 0.75 },
    rotation: 0,
    color: '#ffffff',
    ...overrides,
  }
}

function contentWith(tokens: BoardToken[], rotated = false): BoardContent {
  return {
    steps: [
      {
        id: 'p1',
        name: 'Paso 1',
        agents: tokens.filter((entry) => entry.kind === 'agent'),
        abilities: tokens.filter((entry) => entry.kind === 'ability'),
        markers: tokens.filter((entry) => entry.kind === 'marker'),
        drawings: [],
      },
    ],
    activeStepIndex: 0,
    rotated,
    mode: 'strict',
  }
}

describe('invertBoardContent', () => {
  it('rota 180° las posiciones y alterna el flag rotated', () => {
    const result = invertBoardContent(contentWith([token({})]))
    expect(result.rotated).toBe(true)
    expect(result.steps[0].agents[0].pos).toEqual({ x: 0.75, y: 0.25 })
    expect(result.steps[0].agents[0].rotation).toBe(180)
  })

  it('es idempotente al aplicarse dos veces', () => {
    const original = contentWith([token({ rotation: 30 })])
    const twice = invertBoardContent(invertBoardContent(original))
    expect(twice.rotated).toBe(original.rotated)
    expect(twice.steps[0].agents[0].pos).toEqual(
      original.steps[0].agents[0].pos,
    )
    expect(twice.steps[0].agents[0].rotation).toBe(30)
  })

  it('invierte también los trazos dibujados', () => {
    const content = contentWith([])
    content.steps[0].drawings = [
      {
        id: 's1',
        tool: 'pencil',
        color: '#fff',
        width: 0.004,
        points: [{ x: 0.1, y: 0.2 }],
      },
    ]
    const result = invertBoardContent(content)
    expect(result.steps[0].drawings[0].points[0]).toEqual({ x: 0.9, y: 0.8 })
  })
})
