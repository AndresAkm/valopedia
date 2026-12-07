import type { MarkerType } from '../types/board'

export interface MarkerPreset {
  type: MarkerType
  label: string
  description: string
  color: string
}

export const MARKER_PRESETS: MarkerPreset[] = [
  {
    type: 'spike',
    label: 'Spike',
    description: 'Marcar la posición de la Spike',
    color: '#b23a36',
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
    color: '#3ddc84',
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
]
