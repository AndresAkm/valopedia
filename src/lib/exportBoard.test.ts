import { describe, expect, it } from 'vitest'
import {
  buildBoardJson,
  buildStepJson,
  exportFilename,
  parseBoardJson,
} from './exportBoard'
import { createEmptyContent } from './boardSequence'

describe('exportFilename', () => {
  it('genera un nombre con slug, fecha y extensión', () => {
    const name = exportFilename('Bind', 'png')
    expect(name).toMatch(/^valopedia-bind-\d{4}-\d{2}-\d{2}\.png$/)
  })

  it('normaliza acentos y caracteres especiales', () => {
    expect(exportFilename('Atlas / Ñandú', 'webm')).toMatch(
      /^valopedia-atlas-nandu-\d{4}-\d{2}-\d{2}\.webm$/,
    )
  })

  it('usa "tablero" cuando no queda slug', () => {
    expect(exportFilename('///', 'json')).toMatch(/^valopedia-tablero-/)
  })
})

describe('parseBoardJson', () => {
  it('devuelve null para texto inválido', () => {
    expect(parseBoardJson('no es json')).toBeNull()
  })

  it('devuelve null cuando no hay contenido de tablero', () => {
    expect(parseBoardJson(JSON.stringify({ foo: 'bar' }))).toBeNull()
  })

  it('acepta el formato con pasos y conserva el mapa', () => {
    const content = createEmptyContent()
    const parsed = parseBoardJson(JSON.stringify({ map: 'Haven', content }))
    expect(parsed?.mapName).toBe('Haven')
    expect(parsed?.content.steps).toHaveLength(1)
  })

  it('acepta el formato legacy tokens/strokes', () => {
    const parsed = parseBoardJson(
      JSON.stringify({ map: 'Split', tokens: [], strokes: [] }),
    )
    expect(parsed?.mapName).toBe('Split')
    expect(parsed?.content.steps).toHaveLength(1)
  })
})

describe('builders de JSON', () => {
  it('buildStepJson incluye mapa y contenido', () => {
    const json = JSON.parse(buildStepJson('Ascent', [], [], false)) as Record<
      string,
      unknown
    >
    expect(json.app).toBe('valopedia')
    expect(json.map).toBe('Ascent')
    expect(json.content).toMatchObject({
      tokens: [],
      strokes: [],
      rotated: false,
    })
  })

  it('buildBoardJson incluye todos los pasos', () => {
    const json = JSON.parse(
      buildBoardJson('Lotus', createEmptyContent()),
    ) as Record<string, unknown>
    expect(json.map).toBe('Lotus')
    expect((json.content as { steps: unknown[] }).steps).toHaveLength(1)
  })
})
