import { describe, expect, it } from 'vitest'
import type {
  BoardContent,
  BoardStroke,
  BoardToken,
  StrategyStep,
} from '../types/board'
import { createHistoryOp } from './boardHistory'

function token(overrides: Partial<BoardToken> = {}): BoardToken {
  return {
    id: 't1',
    kind: 'agent',
    label: 'Jett',
    pos: { x: 0.5, y: 0.5 },
    xPercent: 0.5,
    yPercent: 0.5,
    rotation: 0,
    rotationDeg: 0,
    color: '#ffffff',
    ...overrides,
  }
}

function step(
  id: string,
  tokens: BoardToken[] = [],
  drawings: BoardStroke[] = [],
  name = id,
): StrategyStep {
  return {
    id,
    name,
    agents: tokens.filter((item) => item.kind === 'agent'),
    abilities: tokens.filter((item) => item.kind === 'ability'),
    markers: tokens.filter((item) => item.kind === 'marker'),
    drawings,
  }
}

function content(
  steps: StrategyStep[],
  overrides: Partial<BoardContent> = {},
): BoardContent {
  return {
    steps,
    activeStepIndex: 0,
    rotated: false,
    mode: 'strict',
    ...overrides,
  }
}

function tokenIds(item: BoardContent, stepId = 'p1') {
  const target = item.steps.find((entry) => entry.id === stepId)
  if (!target) return []
  return [...target.agents, ...target.abilities, ...target.markers].map(
    (entry) => entry.id,
  )
}

function findToken(item: BoardContent, id: string) {
  for (const entry of item.steps) {
    const found = [...entry.agents, ...entry.abilities, ...entry.markers].find(
      (candidate) => candidate.id === id,
    )
    if (found) return found
  }
  return null
}

describe('createHistoryOp', () => {
  it('devuelve null cuando no hay cambios', () => {
    const before = content([step('p1', [token({ id: 'a' })])])
    const after = content([step('p1', [token({ id: 'a' })])])
    expect(createHistoryOp(before, after)).toBeNull()
  })

  it('al deshacer un alta solo elimina el token propio y conserva los ajenos', () => {
    const before = content([step('p1')])
    const after = content([step('p1', [token({ id: 'a' })])])
    const op = createHistoryOp(before, after)
    expect(op).not.toBeNull()

    const current = content([
      step('p1', [token({ id: 'a' }), token({ id: 'b' })]),
    ])
    const undone = op!.undo(current)
    expect(tokenIds(undone)).toEqual(['b'])

    const redone = op!.redo(undone)
    expect([...tokenIds(redone)].sort()).toEqual(['a', 'b'])
  })

  it('al deshacer un borrado repone el token sin tocar cambios ajenos', () => {
    const before = content([
      step('p1', [token({ id: 'a' }), token({ id: 'b' })]),
    ])
    const after = content([step('p1', [token({ id: 'b' })])])
    const op = createHistoryOp(before, after)

    const current = content([
      step('p1', [token({ id: 'b' }), token({ id: 'c' })]),
    ])
    const undone = op!.undo(current)
    expect([...tokenIds(undone)].sort()).toEqual(['a', 'b', 'c'])
  })

  it('deshacer un movimiento restaura solo ese token', () => {
    const before = content([
      step('p1', [
        token({
          id: 'a',
          pos: { x: 0.2, y: 0.2 },
          xPercent: 0.2,
          yPercent: 0.2,
        }),
        token({
          id: 'b',
          pos: { x: 0.4, y: 0.4 },
          xPercent: 0.4,
          yPercent: 0.4,
        }),
      ]),
    ])
    const after = content([
      step('p1', [
        token({
          id: 'a',
          pos: { x: 0.8, y: 0.8 },
          xPercent: 0.8,
          yPercent: 0.8,
        }),
        token({
          id: 'b',
          pos: { x: 0.4, y: 0.4 },
          xPercent: 0.4,
          yPercent: 0.4,
        }),
      ]),
    ])
    const op = createHistoryOp(before, after)

    const current = content([
      step('p1', [
        token({
          id: 'a',
          pos: { x: 0.8, y: 0.8 },
          xPercent: 0.8,
          yPercent: 0.8,
        }),
        token({
          id: 'b',
          pos: { x: 0.9, y: 0.9 },
          xPercent: 0.9,
          yPercent: 0.9,
        }),
      ]),
    ])
    const undone = op!.undo(current)
    expect(findToken(undone, 'a')?.pos).toEqual({ x: 0.2, y: 0.2 })
    expect(findToken(undone, 'b')?.pos).toEqual({ x: 0.9, y: 0.9 })

    const redone = op!.redo(undone)
    expect(findToken(redone, 'a')?.pos).toEqual({ x: 0.8, y: 0.8 })
    expect(findToken(redone, 'b')?.pos).toEqual({ x: 0.9, y: 0.9 })
  })

  it('deshacer un paso agregado no elimina otros pasos', () => {
    const before = content([step('p1')])
    const after = content([step('p1'), step('p2')], { activeStepIndex: 1 })
    const op = createHistoryOp(before, after)

    const current = content([step('p1'), step('p2'), step('p3')])
    const undone = op!.undo(current)
    expect(undone.steps.map((entry) => entry.id)).toEqual(['p1', 'p3'])

    const redone = op!.redo(undone)
    expect(redone.steps.map((entry) => entry.id)).toEqual(['p1', 'p2', 'p3'])
    expect(redone.activeStepIndex).toBe(1)
  })

  it('deshacer un paso eliminado lo reinserta en su posición', () => {
    const before = content([step('p1'), step('p2'), step('p3')])
    const after = content([step('p1'), step('p3')])
    const op = createHistoryOp(before, after)

    const current = content([step('p1'), step('p3'), step('p4')])
    const undone = op!.undo(current)
    expect(undone.steps.map((entry) => entry.id)).toEqual([
      'p1',
      'p2',
      'p3',
      'p4',
    ])
  })

  it('deshacer un cambio de color de un token no revierte otros tokens', () => {
    const before = content([step('p1', [token({ id: 'a', color: '#111111' })])])
    const after = content([step('p1', [token({ id: 'a', color: '#ff4655' })])])
    const op = createHistoryOp(before, after)

    const current = content([
      step('p1', [
        token({ id: 'a', color: '#ff4655' }),
        token({ id: 'b', color: '#4c9aff' }),
      ]),
    ])
    const undone = op!.undo(current)
    expect(findToken(undone, 'a')?.color).toBe('#111111')
    expect(findToken(undone, 'b')?.color).toBe('#4c9aff')
  })
})
