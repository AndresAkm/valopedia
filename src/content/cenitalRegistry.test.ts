import { describe, expect, it } from 'vitest'
import { buildCenitalRegistry } from './cenitalRegistry'

describe('buildCenitalRegistry', () => {
  it('empareja bind.svg y bind_cenital.png en la misma clave', () => {
    const registry = buildCenitalRegistry([
      ['../assets/maps_cenitals/bind_cenital.png', 'png-url'],
      ['../assets/maps_cenitals/bind.svg', 'svg-url'],
    ])
    expect(registry).toEqual({ bind: 'svg-url' })
  })

  it('da precedencia al SVG sin importar el orden de entrada', () => {
    const registry = buildCenitalRegistry([
      ['../assets/maps_cenitals/bind.svg', 'svg-url'],
      ['../assets/maps_cenitals/bind_cenital.png', 'png-url'],
    ])
    expect(registry.bind).toBe('svg-url')
  })

  it('mantiene el PNG como fallback cuando no hay SVG', () => {
    const registry = buildCenitalRegistry([
      ['../assets/maps_cenitals/haven_cenital.png', 'haven-png'],
    ])
    expect(registry.haven).toBe('haven-png')
  })

  it('normaliza nombres con acentos y separadores', () => {
    const registry = buildCenitalRegistry([
      ['../assets/maps_cenitals/Split_cenital.png', 'split-png'],
    ])
    expect(registry.split).toBe('split-png')
  })
})
