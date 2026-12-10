import type { Role } from './valorant'

export type BoardSide = 'ataque' | 'defensa'

export type BoardTool = 'select' | 'pencil' | 'arrow' | 'line' | 'eraser'

export type Vec2 = { x: number; y: number }

export type TokenShapeType = 'circle' | 'line' | 'cone' | 'rect'

export type TacticalShapeType = 'smoke' | 'wall' | 'zone' | 'cone' | 'marker'

export type AbilitySlot = 'C' | 'Q' | 'E' | 'X'

export type BoardMode = 'strict' | 'free'

export type MarkerType =
  'spike' | 'caution' | 'watching' | 'support' | 'mark' | 'dead' | 'anchor'

export interface TokenShape {
  type: TokenShapeType
  size: number
  rotation: number
}

export interface BoardToken {
  id: string
  kind: 'agent' | 'ability' | 'marker'
  label: string
  image?: string
  role?: Role
  side?: BoardSide
  shape?: TokenShape
  glyph?: string
  fillOpacity?: number
  agentId?: string
  agentInstanceId?: string
  slot?: AbilitySlot
  abilitySlot?: AbilitySlot
  abilityUuid?: string
  abilityShape?: TacticalShapeType
  displayIcon?: string
  scaleMultiplier?: number
  widthMultiplier?: number
  xPercent?: number
  yPercent?: number
  rotationDeg?: number
  markerType?: MarkerType
  pos: Vec2
  rotation: number
  color: string
}

export interface BoardStroke {
  id: string
  tool: 'pencil' | 'arrow' | 'line'
  color: string
  width: number
  points: Vec2[]
}

export interface StrategyStep {
  id: string
  name: string
  tag?: string
  agents: BoardToken[]
  abilities: BoardToken[]
  markers: BoardToken[]
  drawings: BoardStroke[]
}

export interface BoardContent {
  steps: StrategyStep[]
  activeStepIndex: number
  rotated: boolean
  mode: BoardMode
}

export interface Board extends BoardContent {
  id: string
  mapName: string
  side: BoardSide
  updatedAt: number
}
