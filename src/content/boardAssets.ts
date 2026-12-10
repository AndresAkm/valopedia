import type { BoardSide } from '../types/board'
import type { Role } from '../types/valorant'

export const ROLE_HEX: Record<Role, string> = {
  Duelista: '#b23a36',
  Controlador: '#4c7a8c',
  Iniciador: '#b98b4e',
  Centinela: '#5e8c6a',
}

export const SIDE_HEX: Record<BoardSide, string> = {
  ataque: '#ff4655',
  defensa: '#4c9aff',
}

export const TOKEN_SCALE = 0.024
export const AGENT_TOKEN_SCALE = 0.014
export const MARKER_TOKEN_SCALE = 0.0125
export const ABILITY_ICON_SCALE = 0.012
export const ABILITY_NODE_SCALE = 0.012

export const SPIKE_COLOR = '#b23a36'

export const DRAW_COLORS = [
  '#ede7db',
  '#ffffff',
  '#b23a36',
  '#ff6b6b',
  '#b98b4e',
  '#e0a24b',
  '#f2c94c',
  '#4c7a8c',
  '#3f8efc',
  '#5e8c6a',
  '#4cd97b',
  '#a678ff',
  '#ff8a5c',
] as const

export const STROKE_WIDTHS = [0.004, 0.0075, 0.012] as const

export const MAX_AGENTS_PER_AGENT = 2
export const MAX_AGENTS_PER_SIDE = 5
export const MAX_AGENTS_TOTAL = 10
export const MAX_SPIKES = 1
