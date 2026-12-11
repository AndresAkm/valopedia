import { describe, expect, it } from 'vitest'
import type { BoardToken } from '../types/board'
import {
  defaultAgentSide,
  hasStrictPlacementViolations,
  resolvePlacedAgentSide,
  resolveStrictAgentSide,
} from './agentPlacement'

function agent(label: string, side?: 'ataque' | 'defensa'): BoardToken {
  return {
    id: `${label}-${side ?? 'x'}`,
    kind: 'agent',
    label,
    side,
    pos: { x: 0, y: 0 },
    rotation: 0,
    color: '#fff',
  }
}

describe('defaultAgentSide', () => {
  it('usa ataque cuando el mapa no está invertido', () => {
    expect(defaultAgentSide(false)).toBe('ataque')
  })

  it('usa defensa cuando el mapa está invertido', () => {
    expect(defaultAgentSide(true)).toBe('defensa')
  })
})

describe('resolvePlacedAgentSide', () => {
  it('usa el lado por defecto cuando no hay copia previa', () => {
    expect(resolvePlacedAgentSide([], 'Iso', false)).toBe('ataque')
    expect(resolvePlacedAgentSide([], 'Iso', true)).toBe('defensa')
  })

  it('coloca al segundo agente en el lado contrario al existente', () => {
    expect(resolvePlacedAgentSide([agent('Iso', 'defensa')], 'Iso', true)).toBe(
      'ataque',
    )
    expect(resolvePlacedAgentSide([agent('Iso', 'ataque')], 'Iso', false)).toBe(
      'defensa',
    )
  })

  it('ignora agentes con otro nombre', () => {
    expect(
      resolvePlacedAgentSide([agent('Jett', 'defensa')], 'Iso', true),
    ).toBe('defensa')
  })

  it('trata un lado sin definir como ataque al invertir', () => {
    expect(resolvePlacedAgentSide([agent('Iso')], 'Iso', false)).toBe('defensa')
  })
})

describe('resolveStrictAgentSide', () => {
  it('usa el lado por defecto si hay cupo', () => {
    expect(resolveStrictAgentSide([], 'Iso', false, 0, 0, 5)).toBe('ataque')
  })

  it('si el lado preferido está lleno, usa el otro', () => {
    expect(resolveStrictAgentSide([], 'Iso', false, 5, 0, 5)).toBe('defensa')
  })

  it('si ya hay uno del mismo agente en un lado, coloca el otro en el lado contrario', () => {
    const tokens = [agent('Iso', 'defensa')]
    expect(resolveStrictAgentSide(tokens, 'Iso', true, 1, 1, 5)).toBe('ataque')
  })

  it('devuelve null si no hay cupo en ningún lado', () => {
    expect(resolveStrictAgentSide([], 'Iso', false, 5, 5, 5)).toBeNull()
  })
})

describe('hasStrictPlacementViolations', () => {
  it('detecta más de 5 por lado', () => {
    const tokens = Array.from({ length: 6 }, (_, i) => agent(`A${i}`, 'ataque'))
    expect(hasStrictPlacementViolations(tokens, 2, 5, 10, 1)).toBe(true)
  })

  it('detecta dos copias del mismo agente en el mismo lado', () => {
    const tokens = [
      agent('Iso', 'defensa'),
      { ...agent('Iso', 'defensa'), id: 'x' },
    ]
    expect(hasStrictPlacementViolations(tokens, 2, 5, 10, 1)).toBe(true)
  })

  it('acepta una alineación válida', () => {
    const tokens = [agent('Iso', 'defensa'), agent('Iso', 'ataque')]
    expect(hasStrictPlacementViolations(tokens, 2, 5, 10, 1)).toBe(false)
  })
})
