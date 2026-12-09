import type { MarkerType } from '../types/board'

export interface MarkerPreset {
  type: MarkerType
  label: string
  description: string
  color: string
}

const REPEATABLE_MARKERS = new Set<MarkerType>([
  'watching',
  'caution',
  'support',
  'mark',
  'dead',
  'anchor',
])

export function isRepeatableMarker(type: MarkerType): boolean {
  return REPEATABLE_MARKERS.has(type)
}

export const MARKER_PRESETS: MarkerPreset[] = [
  {
    type: 'spike',
    label: 'Spike',
    description: 'Marcar la posición de la Spike',
    color: '#ffffff',
  },
  {
    type: 'caution',
    label: 'Precaución',
    description: 'Peligro o presencia enemiga en el punto marcado',
    color: '#ff4b3e',
  },
  {
    type: 'watching',
    label: 'Vigilando',
    description: 'Cubriendo o mirando esa zona',
    color: '#a678ff',
  },
  {
    type: 'support',
    label: 'Necesito apoyo',
    description: 'Pide ayuda o refuerzos en esa posición',
    color: '#ffc94d',
  },
  {
    type: 'mark',
    label: 'A mi señal',
    description: 'Coordina una entrada o avance hacia el lugar',
    color: '#ffc94d',
  },
  {
    type: 'dead',
    label: 'Muerto',
    description: 'Marca a un personaje eliminado',
    color: '#ff4b3e',
  },
  {
    type: 'anchor',
    label: 'Ancla',
    description: 'Punto de anclaje o referencia fija',
    color: '#4dd0e1',
  },
]
