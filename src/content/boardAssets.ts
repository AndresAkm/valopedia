import type { Role } from '../types/valorant'

export const ROLE_HEX: Record<Role, string> = {
  Duelista: '#b23a36',
  Controlador: '#4c7a8c',
  Iniciador: '#b98b4e',
  Centinela: '#5e8c6a',
}

export const TOKEN_SCALE = 0.024
export const AGENT_TOKEN_SCALE = 0.014

export const SPIKE_COLOR = '#b23a36'

export const DRAW_COLORS = ['#ede7db', '#b23a36', '#b98b4e', '#4c7a8c', '#5e8c6a', '#e0a24b'] as const

export const STROKE_WIDTHS = [0.004, 0.0075, 0.012] as const

export const MAX_AGENTS_PER_AGENT = 2
export const MAX_AGENTS_TOTAL = 10
export const MAX_SPIKES = 1
