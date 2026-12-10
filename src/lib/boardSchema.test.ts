import { describe, expect, it } from 'vitest'
import type { BoardContent, BoardToken } from '../types/board'
import { sanitizeContent } from './boardSchema'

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

function contentWith(tokens: unknown[]): BoardContent {
  return {
    steps: [
      {
        id: 's1',
        name: 'Paso',
        agents: tokens as BoardToken[],
        abilities: [],
        markers: [],
        drawings: [],
      },
    ],
    activeStepIndex: 0,
    rotated: false,
    mode: 'strict',
  }
}

describe('sanitizeContent', () => {
  it('descarta tokens con la posición mal formada', () => {
    const result = sanitizeContent(
      contentWith([
        token({ pos: 'bad' as unknown as { x: number; y: number } }),
      ]),
    )
    expect(result.steps[0].agents).toHaveLength(0)
  })

  it('elimina URLs de imagen no seguras', () => {
    const result = sanitizeContent(
      contentWith([
        token({
          image: 'javascript:alert(1)',
          displayIcon: 'http://x.test/a.png',
        }),
      ]),
    )
    const saved = result.steps[0].agents[0]
    expect(saved.image).toBeUndefined()
    expect(saved.displayIcon).toBeUndefined()
  })

  it('conserva imágenes https y rutas locales', () => {
    const result = sanitizeContent(
      contentWith([
        token({ image: 'https://cdn.test/a.png', displayIcon: '/icons/a.png' }),
      ]),
    )
    const saved = result.steps[0].agents[0]
    expect(saved.image).toBe('https://cdn.test/a.png')
    expect(saved.displayIcon).toBe('/icons/a.png')
  })

  it('recorta porcentajes fuera de rango', () => {
    const result = sanitizeContent(
      contentWith([token({ xPercent: 4, yPercent: -2 })]),
    )
    const saved = result.steps[0].agents[0]
    expect(saved.xPercent).toBe(1)
    expect(saved.yPercent).toBe(0)
  })
})
